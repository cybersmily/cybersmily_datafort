import {
  CrCzCharacter,
  iCrCzCharacterCardData,
  iCrCzCharacterCard,
} from '../../models/cr-cz-character-card';
import { Injectable } from '@angular/core';
import { iCrCzSquad } from '../../models/cr-cz-squad';
import { BehaviorSubject, Observable, take, map, of } from 'rxjs';
import { iCrCzGearItemCard } from '../../models/cr-cz-gear-item-card';
import { iCrCzNrProgramCard } from '../../models/cr-cz-nr-program-card';
import { iCrCzLootCard } from '../../models/cr-cz-loot-card';
import { LocalStorageManagerService } from '../../../../shared/services/local-storage-manager/local-storage-manager.service';
import { CRCZ_LOCAL_STORAGE_KEY } from '../../models/cr-cz-types';
import { iCrCzObjectiveCard } from '../../models/cr-cz-objective-card';
import { CreateCombatZoneCharacterFromObject } from '../../functions/create-combat-zone-character-from-object';
import { CreateCombatZoneTeam } from '../../functions/create-combat-zone-team';
import { iCrCzVehicleCard } from '../../models/cr-cz-vehicle-card';

@Injectable({
  providedIn: 'root',
})
export class CrCzArmyBuilderService {
  private _army: BehaviorSubject<Array<iCrCzSquad>> = new BehaviorSubject<
    Array<iCrCzSquad>
  >([]);
  army: Observable<Array<iCrCzSquad>> = this._army.asObservable();

  /**
   * Load saved army from local storage when service initializes.
   * If stored squad data exists, normalize it into team objects and emit it.
   */
  constructor(private localStorage: LocalStorageManagerService) {
    if (this.localStorage.hasKey(CRCZ_LOCAL_STORAGE_KEY)) {
      let army = this.localStorage.retrive<Array<iCrCzSquad>>(
        CRCZ_LOCAL_STORAGE_KEY,
      );
      this._army.next(army.map((squad) => CreateCombatZoneTeam(squad)));
    }
  }

  /**
   * Persist the current army state and broadcast it to subscribers.
   * Normalizes each squad to a combat zone team object before saving.
   */
  private saveArmy(army: Array<iCrCzSquad>): void {
    this._army.next(army.map((squad) => CreateCombatZoneTeam(squad)));
    this.localStorage.store<Array<iCrCzSquad>>(CRCZ_LOCAL_STORAGE_KEY, army);
  }

  /**
   * Replace the current army with imported data and report success.
   */
  importArmy(army: Array<iCrCzSquad>): Observable<boolean> {
    this.saveArmy(army);
    return of(army.length === this._army.getValue().length);
  }

  /**
   * Return a single squad by index as an observable.
   */
  getSquad(squadIndex: number): Observable<iCrCzSquad> {
    return this.army.pipe(
      take(1),
      map((army) => army[squadIndex]),
    );
  }

  /**
   * Add a new squad to the army and persist the updated army.
   */
  addSquad(squad: iCrCzSquad): void {
    let army = [...this._army.getValue()];
    army.push(CreateCombatZoneTeam(squad));
    this.saveArmy(army);
  }

  /**
   * Remove a squad by index and persist the updated army.
   */
  removeSquad(squadIndex: number): void {
    let army = [...this._army.getValue()];
    army.splice(squadIndex, 1);
    this.saveArmy(army);
  }

  /**
   * Add a scenario objective to the squad and remove it from available objectives.
   */
  addScenarioObjective(
    squadIndex: number,
    objective: iCrCzObjectiveCard,
  ): void {
    let army = [...this._army.getValue()];
    army[squadIndex].objectives.push(objective);
    const index = army[squadIndex].scenarioObjectives.findIndex(
      (obj) => obj.name === objective.name,
    );
    army[squadIndex].scenarioObjectives.splice(index, 1);
    this.saveArmy(army);
  }

  /**
   * Remove a previously selected objective from the squad by matching name.
   */
  removeObjective(squadIndex: number, objective: iCrCzObjectiveCard): void {
    let army = [...this._army.getValue()];
    let objectiveIndex = army[squadIndex].objectives.findIndex(
      (obj) => obj.name === objective.name,
    );
    army[squadIndex].objectives.splice(objectiveIndex, 1);
    this.saveArmy(army);
  }

  /**
   * Overwrite the squad's list of scenario objectives and persist the change.
   */
  updateScenarioObjectives(
    squadIndex: number,
    objectives: Array<iCrCzObjectiveCard>,
  ): void {
    let army = [...this._army.getValue()];
    army[squadIndex].scenarioObjectives = [...objectives];
    this.saveArmy(army);
  }

  /**
   * Reset action token usage for every unit in the squad.
   */
  inspireTeam(squadIndex: number): void {
    let army = [...this._army.getValue()];
    army[squadIndex].units = army[squadIndex].units.map((unit) => {
      unit.actionTokens = unit.actionTokens.map((token) => {
        token.isUsed = false;
        return token;
      });
      return unit;
    });
    this.saveArmy(army);
  }

  /**
   * Change the squad's luck total by the supplied amount.
   */
  updateSquadLuck(squadIndex: number, amount: number): void {
    let army = [...this._army.getValue()];
    army[squadIndex].luck += amount;
    this.saveArmy(army);
  }

  /**
   * Toggle whether the squad is paying veteran costs and save the result.
   */
  updateSquadVeteranCost(squadIndex: number): void {
    let army = [...this._army.getValue()];
    army[squadIndex].payVeterans = !army[squadIndex].payVeterans;
    this.saveArmy(army);
  }

  /**
   * Return a single unit from the squad by index as an observable.
   */
  getUnit(
    squadIndex: number,
    unitIndex: number,
  ): Observable<iCrCzCharacterCard> {
    return this.army.pipe(
      take(1),
      map((army) => army[squadIndex].units[unitIndex]),
    );
  }

  /**
   * Create and add a new unit to a squad based on selected unit data and rank.
   */
  addUnit(
    armyIndex: number,
    unit: iCrCzCharacterCardData,
    streetCred: number,
  ): void {
    let army = [...this._army.getValue()];
    let newUnit: CrCzCharacter = new CrCzCharacter();
    newUnit.name = unit.name;
    newUnit.eb = unit.eb;
    newUnit.cred = streetCred;
    const chosenRank = unit.ranks.filter((rank) => rank.cred === streetCred)[0];
    if (chosenRank) {
      newUnit.keywords = [...unit.keywords];
      if (chosenRank?.keywords) {
        newUnit.keywords.push(...chosenRank.keywords);
      }

      newUnit.armor = chosenRank.armor;
      newUnit.melee = chosenRank.melee;
      newUnit.ranged = chosenRank.ranged;
      newUnit.reflex = chosenRank.reflex;
      newUnit.tech = chosenRank.tech;
      newUnit.med = chosenRank.med;
      newUnit.influence = chosenRank.influence;
      newUnit.actions = chosenRank.actions;
      newUnit.unitGear = chosenRank.unitGear;
      newUnit.specialRules = chosenRank.specialRules;
      newUnit.actionTokens = chosenRank.actions.map((action) => {
        return { type: action, isUsed: false, isRed: false };
      });
      newUnit.gearCards = new Array<iCrCzGearItemCard>();
      newUnit.programs = new Array<iCrCzNrProgramCard>();
      newUnit.loot = new Array<iCrCzLootCard>();

      army[armyIndex].units.push(newUnit);
      this.saveArmy(army);
    }
  }

  /**
   * Check whether a squad has a unit with the given name and street cred.
   */
  hasUnit(
    squadIndex: number,
    unitName: string,
    unitStreetcred: number,
  ): boolean {
    let army = this._army.getValue();
    return army[squadIndex]?.units.some(
      (unit: iCrCzCharacterCard) =>
        unit?.name === unitName && unit?.cred == unitStreetcred,
    );
  }

  /**
   * Check whether a squad contains a specialist unit by name.
   */
  hasSpecialist(squadIndex: number, unitName: string): boolean {
    let army = this._army.getValue();
    return army[squadIndex]?.units.some(
      (unit: iCrCzCharacterCard) =>
        unit?.name === unitName && unit?.keywords.includes('specialist'),
    );
  }

  /**
   * Check whether any unit in the squad has the leader keyword.
   */
  hasLeader(squadIndex: number): boolean {
    let army = this._army.getValue();
    return army[squadIndex]?.units.some((unit: iCrCzCharacterCard) =>
      unit?.keywords.includes('leader'),
    );
  }

  /**
   * Count how many leader units are present in the squad.
   */
  leaderCount(squadIndex: number): number {
    let army = this._army.getValue();
    return army[squadIndex]?.units.filter((unit: iCrCzCharacterCard) =>
      unit?.keywords.includes('leader'),
    ).length;
  }

  /**
   * Count units that match the specified name and street cred.
   */
  countOfUnit(
    squadIndex: number,
    unitName: string,
    unitStreetcred: number,
  ): number {
    let army = this._army.getValue();
    return army[squadIndex]?.units.filter(
      (unit: CrCzCharacter) =>
        unit?.name === unitName && unit?.cred == unitStreetcred,
    ).length;
  }

  /**
   * Build a list of all gear item names for the squad's units.
   */
  getSquadGearList(squadIndex: number): Observable<Array<string>> {
    return this.army.pipe(
      map((army) => {
        let list = new Array<string>();
        army[squadIndex].units.forEach((unit) => {
          const unitGear = unit.gearCards.map((gear) => gear.name);
          if (unitGear.length > 0) {
            list.push(...unitGear);
          }
        });
        return list;
      }),
    );
  }

  /**
   * Remove a unit from the squad by index and persist the updated army.
   */
  removeUnit(armyIndex: number, unitIndex: number): void {
    let army = this._army.getValue();
    army[armyIndex].units.splice(unitIndex, 1);
    this.saveArmy(army);
  }

  /**
   * Replace a squad unit with a normalized character object and save.
   */
  updateUnit(
    squadIndex: number,
    unitIndex: number,
    unit: iCrCzCharacterCard,
  ): void {
    let army = this._army.getValue();
    army[squadIndex].units[unitIndex] =
      CreateCombatZoneCharacterFromObject(unit);
    this.saveArmy(army);
  }

  /**
   * Update the squad notes text and persist it.
   */
  updateSquadNotes(squadIndex: number, notes: string): void {
    let army = this._army.getValue();
    army[squadIndex].notes = notes;
    this.saveArmy(army);
  }

  getVehicle(squadIndex: number, vehicleIndex: number): Observable<iCrCzVehicleCard> {
    return this.army.pipe(
      take(1),
      map((army) => army[squadIndex].vehicles?.[vehicleIndex]),
    );
  }

  /**
   * Add a vehicle to the squad. This method mutates a shallow copy but does not persist.
   */
  addVehicle(squadIndex: number, vehicle: iCrCzVehicleCard) {
    let army = [...this._army.getValue()];
    army[squadIndex].vehicles?.push(vehicle);
    this.saveArmy(army);
  }

  updateVehicle(squadIndex: number, vehicleIndex: number, vehicle: iCrCzVehicleCard): void {
    let army = this._army.getValue();
    if (army[squadIndex].vehicles && army[squadIndex].vehicles?.[vehicleIndex]) {
      army[squadIndex].vehicles[vehicleIndex] = vehicle;
      this.saveArmy(army);
    } else {
      console.error('Vehicle index out of bounds for squad', squadIndex, vehicleIndex);
    }
  }

  /**
   * Remove a vehicle from the squad by index. This method mutates a shallow copy but does not persist.
   */
  removeVehicle(squadIndex: number, vehicleIndex: number) {
    let army = [...this._army.getValue()];
    army[squadIndex].vehicles?.splice(vehicleIndex, 1);
    this.saveArmy(army);
  }
}
