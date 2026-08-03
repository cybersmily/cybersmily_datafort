import { DataService } from './../../../services/file-services';
import { Component, inject, OnInit } from '@angular/core';
import { Npc } from '../../../models/character';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NpcSkill, Skill, SkillBlock } from '../../../cp2020/cp2020-skills/models';
import { Observable } from 'rxjs';
import { AsyncPipe } from '@angular/common';

@Component({
    selector: 'cs-npcprofile-modal',
    templateUrl: './npcprofilemodal.component.html',
    styleUrls: ['./npcprofilemodal.component.css'],
    imports: [AsyncPipe],
    standalone: true
})
export class NpcProfileModalComponent implements OnInit {
  bsModalRef = inject(BsModalRef);
  private dataService = inject(DataService);

  npcFile?:string;
  npcProfile$: Observable<Npc>;
  skillStatsList: string[] = ['attr', 'cool', 'emp', 'int', 'ref', 'tech'];

  constructor() {}

  ngOnInit(): void {
    this.npcProfile$ = this.dataService.GetJson<Npc>(this.npcFile);
  }

  loadSkills(skills: SkillBlock | string[] | Skill[] | NpcSkill[], statValues: any): NpcSkill[] {
    // recreate the skill list with the stat bonuses
    if (skills instanceof Array) {
      if (typeof skills === 'string') {
        return skills as NpcSkill[];
      } else {
        const npcSkills: NpcSkill[] = [];
        let newSkills: Skill[];
        newSkills = skills as Skill[];
        newSkills.forEach((element) => {
          npcSkills.push({
            name: element.name,
            value: element.value,
            total: 0,
          });
        });
        return npcSkills;
      }
    } else {
      const npcSkills: NpcSkill[] = [];
      this.skillStatsList.forEach((stat) => {
        npcSkills.push(...this.fillSkillArray(stat, statValues[stat], skills));
      });
      return npcSkills;
    }
  }

  /**
   * fillSkillArray will fill the npcSkills with the calculated stat and skill
   * This will verify that the npcProfile skills are a SkillBlock interface.
   * @param {string} stat - Name of the stat to create skills for.
   * @memberof NpcProfileComponent
   */
  fillSkillArray(stat: string, statValue: number, npcSkills: SkillBlock | string[] | Skill[] | NpcSkill[]): NpcSkill[] {
    if (stat in npcSkills) {
      const result: NpcSkill[] = [];
      npcSkills[stat].forEach((element) => {
        const total = element.value + statValue;
        result.push({
          name: element.name,
          value: element.value,
          total: total,
        });
      });
      return result;
    }
    return [];
  }

  adjustedEmp(emp: number, hc: number): number {
    return Math.ceil(emp - hc / 10);
  }
}
