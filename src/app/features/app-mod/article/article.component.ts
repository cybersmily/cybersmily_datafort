import { SeoService } from '../../../shared/services/seo/seo.service';
import {
  DataService,
  JsonDataFiles,
} from '../../../shared/services/file-services';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CSArticle } from '../../../shared/models/articles/article';
import { DomSanitizer } from '@angular/platform-browser';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';

@Component({
    selector: 'cs-article',
    templateUrl: './article.component.html',
    styleUrls: ['./article.component.css'],
    standalone: false
})
export class ArticleComponent implements OnInit {
  private sanitizer = inject(DomSanitizer); 
  private activatedRoute = inject(ActivatedRoute);
  private seo = inject(SeoService);
  private dataService = inject(DataService);
  faSpinner = faSpinner;

  articleList: any;
  updated: string;
  title: string;
  curArticle: CSArticle;
  articleHTML$: Observable<string>;

  constructor() {}

  ngOnInit() {
    this.seo.updateMeta(
      'Cyberpunk 2020 Mod',
      "2020-07, Cybersmily's Datafort Cyberpunk 2020 Mod is houserules and homebrew rules to extend/modify Cyberpunk 2020 rules."
    );
    this.LoadArticleHTML();
  }

  /**
   * Gets the base json file for all the articles in this section.
   * Then loads the current article based on path.
   * @memberof ArticleComponent
   */
  LoadArticleHTML(): void {
    // load the json file with the artilces
    this.articleHTML$ = this.dataService
      .GetJson<{ articles: any }>(JsonDataFiles.MOD_ARTICLES_JSON).pipe(
        switchMap((resultObj) => {
          this.articleList = resultObj.articles; 
          return this.activatedRoute.url.pipe(switchMap(
            (url) => this.LoadHTMLFile(url[0].path)));
        }));
  }

  /**
   * Sets the current article and loads the html of the article to the component based on path parameter.
   * @param {string} path
   * @memberof ArticleComponent
   */
  LoadHTMLFile(path: string): Observable<string> {
    // get the article from the list
    this.curArticle = this.articleList[path];
    this.updated = this.curArticle.updated;
    this.title = this.curArticle.title;
    return this.dataService
      .GetHTML(`/html/mods/${this.curArticle.html}.html`).pipe(
      map((resultObj) => {
        return this.sanitizer.bypassSecurityTrustHtml(resultObj) as string;
      }));
  }
}
