import { JsonDataFiles } from '../../../shared/services/file-services';
import { SeoService } from '../../../shared/services/seo/seo.service';
import { Component, OnInit, inject } from '@angular/core';
import { DataService } from '../../../shared/services/file-services';
import { map } from 'rxjs';

@Component({
    selector: 'app-inmedia',
    templateUrl: './inmedia.component.html',
    styleUrls: ['./inmedia.component.css'],
    standalone: false
})
export class InmediaComponent implements OnInit {
  private dataService = inject(DataService);
  private seo = inject(SeoService);

  books$ =  this.dataService
      .GetJson<mediaSections>(JsonDataFiles.CP2020_INMEDIA_JSON).pipe(map(results => results.books));
  movies$ =  this.dataService
      .GetJson<mediaSections>(JsonDataFiles.CP2020_INMEDIA_JSON).pipe(map(results => results.movies));
  anime$ =  this.dataService
      .GetJson<mediaSections>(JsonDataFiles.CP2020_INMEDIA_JSON).pipe(map(results => results.anime));
  series$ =  this.dataService
      .GetJson<mediaSections>(JsonDataFiles.CP2020_INMEDIA_JSON).pipe(map(results => results.series));

  ngOnInit() {
    this.seo.updateMeta(
      'Cyberpunk in the Media',
      "2020-07, Cybersmily's Datafort Cyberpunk In the Media. Lists movies, tv series, books, anime and web series for inspiration."
    );
  }
  
}

export interface mediaItem {
  title: string;
  description: string;
}

export interface mediaSections {
  books: Array<mediaItem>;
  movies: Array<mediaItem>;
  anime: Array<mediaItem>;
  series: Array<mediaItem>;
}
