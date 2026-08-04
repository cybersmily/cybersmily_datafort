import { faPlus, faUndo } from '@fortawesome/free-solid-svg-icons';
import { Cp2020Drug } from '../../../shared/models/drug/cp2020-drug';
import { Observable } from 'rxjs';
import { CpSelectedDrugEffect } from '../../../shared/models/drug/cp-drug';
import { RxLabDataService } from '../../../shared/services/rxlab/rx-lab-data.service';
import { Component, OnInit, input, output, inject } from '@angular/core';

@Component({
    selector: 'cs-drug-lab-generator',
    templateUrl: './drug-lab-generator.component.html',
    styleUrls: ['./drug-lab-generator.component.css'],
    standalone: false
})
export class DrugLabGeneratorComponent implements OnInit {
  faPlus = faPlus;
  faUndo = faUndo;

  effectList$: Observable<Array<CpSelectedDrugEffect>>;
  sideEffectList$: Observable<Array<CpSelectedDrugEffect>>;

  selectedDrug = input<Cp2020Drug>(new Cp2020Drug());
  addDrug = output<Cp2020Drug>();
  resetDrug = output<void>();
  private rxLabDataService = inject(RxLabDataService);

  constructor() { }

  ngOnInit() {
    this.effectList$ = this.rxLabDataService.effects;
    this.sideEffectList$ = this.rxLabDataService.sideEffects;
  }

  enableEffect(event: Event, effect: CpSelectedDrugEffect) {
    const checkbox = (event.target as HTMLInputElement).checked;
    if (checkbox) {
      this.selectedDrug().effects.push(effect);
    } else {
      const i = this.selectedDrug().effects.findIndex( e => e.effect === effect.effect);
      this.selectedDrug().effects.splice(i, 1);
    }
  }

  enableSideEffect(event: Event, effect: CpSelectedDrugEffect) {
    const checkbox = (event.target as HTMLInputElement).checked;
    if (checkbox) {
      this.selectedDrug().sideEffects.push(effect);
    } else {
      const i = this.selectedDrug().sideEffects.findIndex( e => e.effect === effect.effect);
      this.selectedDrug().sideEffects.splice(i, 1);
    }
  }

  hasSideEffect(effect: CpSelectedDrugEffect): boolean {
    return this.selectedDrug().sideEffects.some( e => e.effect === effect.effect);  
  }

  hasEffect(effect: CpSelectedDrugEffect): boolean {
    return this.selectedDrug().effects.some( e => e.effect === effect.effect);
  }

  add() {
    this.addDrug.emit(this.selectedDrug());
    this.reset();
  }

  reset() {
    this.resetDrug.emit();
  }

}
