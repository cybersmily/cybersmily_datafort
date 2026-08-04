import { ClubPdfGeneratorService } from './../../services/clubb-pdf-generator/club-pdf-generator.service';
import { ClubNameGeneratorService } from './../../services/clubb-name-generator/club-name-generator.service';
import { first, forkJoin } from 'rxjs';
import { Club } from './../../models/club';
import { ClubGeneratorService } from './../../services';
import { faDice, faTrash, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import { Component, inject, OnInit } from '@angular/core';

@Component({
    selector: 'cs-club-display',
    templateUrl: './club-display.component.html',
    styleUrls: ['./club-display.component.css'],
    standalone: false
})
export class ClubDisplayComponent implements OnInit {
  faDice = faDice;
  faTrash = faTrash;
  faFilePdf = faFilePdf;

  clubs: Array<Club>;

  count: number = 1;

  get isDisabled(): boolean {
    return !this.clubs || this.clubs?.length < 1;
  }
  private clubGenerator = inject(ClubGeneratorService);
  private clubNameGenerator = inject(ClubNameGeneratorService);
  private pdfGenerator = inject(ClubPdfGeneratorService);

  constructor(
  ) {}

  ngOnInit(): void {}

  rollClubs(): void {
    const clubGenerator = this.clubGenerator
      .generateClub(this.count)
      .pipe(first());
    const nameGenerator = this.clubNameGenerator
      .generateNames(this.count)
      .pipe(first());
    forkJoin([clubGenerator, nameGenerator]).subscribe((data) => {
      this.clubs = data[0].map((club, index) => {
        club.name = data[1][index];
        return club;
      });
    });
  }

  deleteClub(index: number): void {
    this.clubs.splice(index, 1);
  }

  savePDF(): void {
    this.pdfGenerator.generate(this.clubs);
  }
}
