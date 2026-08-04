import { faDice, faTrash } from '@fortawesome/free-solid-svg-icons';
import { Component, input, OnInit, output } from '@angular/core';
import { Clubber } from '../../models';

@Component({
    selector: 'cs-clubber-display',
    templateUrl: './clubber-display.component.html',
    styleUrls: ['./clubber-display.component.css'],
    standalone: false
})
export class ClubberDisplayComponent implements OnInit {
  faDice = faDice;
  faTrash = faTrash;

  clubbers = input<Array<Clubber>>(new Array<Clubber>());
  updateClubbers =output<Array<Clubber>>();

  constructor() {}

  ngOnInit(): void {}

  rollClubber(num: number): void {
    const clubber: Clubber = {
      ages: 20,
      styles: '',
      stats: {
        int: 0,
        attr: 0,
        emp: 0,
        ref: 0,
        cool: 0,
        body: 0,
        ma: 0,
        tech: 0,
        luck: 0,
      },
      skills: [],
      haircolor: '',
      hairstyle: '',
      cyberware: [],
    };
  }

  deleteClubber(index: number): void {}
}
