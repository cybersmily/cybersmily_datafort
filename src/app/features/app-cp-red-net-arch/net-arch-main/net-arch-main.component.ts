import { CacheKeys } from './../../../shared/cache-keys';
import { LocalStorageManagerService } from './../../../shared/services/local-storage-manager/local-storage-manager.service';
import { Observable, take } from 'rxjs';
import { SeoService } from './../../../shared/services/seo/seo.service';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { FileLoaderService, SaveFileService } from './../../../shared/services/file-services';
import { CPRedNetArchNode, CPRedIconTypeSettings } from './../models';
import { faFilePdf, faSave, faDice, faUpload, faQuestionCircle, faImage, faCog, faFileImage } from '@fortawesome/free-solid-svg-icons';
import { DiceService } from './../../../shared/services/dice/dice.service';
import { CPRedNetArchService } from './../service/c-p-red-net-arch.service';
import { Component, OnInit, TemplateRef, ViewChild, ElementRef, inject } from '@angular/core';

const SVG_ELEMENT_ID = '#cs-cpred-archdiagram';
@Component({
    selector: 'cs-net-arch-main',
    templateUrl: './net-arch-main.component.html',
    styleUrls: ['./net-arch-main.component.css'],
    standalone: false
})
export class NetArchMainComponent implements OnInit {

  faFilePdf = faFilePdf;
  faSave = faSave;
  faDice = faDice;
  faUpload = faUpload;
  faQuestionCircle = faQuestionCircle;
  faImage = faImage;
  faCog = faCog;
  faFileImage = faFileImage;

  @ViewChild('diagramSVG')
  private svgRef: ElementRef<HTMLElement>;

  modalRef: BsModalRef;
  config = {
    keyboard: true,
    class: 'modal-dialog-centered modal-lg'
  };

  architecture$: Observable<CPRedNetArchNode>;
  architectArray$: Observable<Array<Array<CPRedNetArchNode>>>;
  archSettings: CPRedIconTypeSettings = new CPRedIconTypeSettings();

  svg: string;
  randomFloors = true;
  randomFloorNumber = 10;
  randomDifficulty = true;
  difficulty: number = 0;

  getDifficulty(id: number): string {
    switch(id){
      case 1:
        return 'Standard';
      case 2:
        return 'Uncommon';
      case 3:
        return 'Advanced';
      default:
        return 'Basic';
    }
  }
  netArchService = inject(CPRedNetArchService);
  private saveFile = inject(SaveFileService);
  private fileLoader = inject(FileLoaderService);
  private modalService = inject(BsModalService);
  private localStoreService = inject(LocalStorageManagerService);
  private seo = inject(SeoService);

  constructor(
    ) { }


  get defaultDV(): number {
    switch(this.netArchService.difficulty) {
      case 0:
        return 6;
      case 1:
        return 8;
      case 2:
        return 10;
      default:
        return 12;
    }
  }

  ngOnInit(): void {
    this.seo.updateMeta(
      'NET Architect Generator for Cyberpunk RED',
      "2021-11-21 Cybersmily's Datafort NET Architect for Cyberpunk RED. This app can print PDFs, SVG, PNG, and save/load the NET Architect"
    );
    const settings = this.localStoreService.retrive<CPRedIconTypeSettings>(CacheKeys.CPRED_NET_ARCHITECT_SETTINGS) ?? new CPRedIconTypeSettings();
    this.archSettings.import(settings);
    this.architecture$ = this.netArchService.architect;
    this.architectArray$ = this.netArchService.architectAsArray;
  }

  generate(): void {
    this.updateSettings(this.archSettings);
    this.netArchService.difficulty = this.difficulty;
    this.netArchService.generateArch( this.archSettings.randomFloors, this.archSettings.randomDifficulty, this.randomFloorNumber);
  }

  getString(n: any): string {
    return JSON.stringify(n);
  }

  save() : void {
    this.saveFile.SaveAsFile('Net Architect', this.netArchService.getJSON(),'json');
  }

  saveSVG() : void {
    const output = this.svgRef.nativeElement.querySelector(SVG_ELEMENT_ID);
    this.saveFile.SaveAsFile('NetarchSVGDiagram', output.outerHTML,'svg');
  }

  savePNG() : void {
    const output = this.svgRef.nativeElement.querySelector(SVG_ELEMENT_ID);
    this.saveFile.SaveSvgAsPng('NetarchPNGDiagram.png', output);
  }

  load($event) : void {
    this.fileLoader
    .importJSON($event.target.files[0])
    .pipe(take(1))
    .subscribe((data) => {
      this.netArchService.update(new CPRedNetArchNode(data));
    });
  }

  updateArch($event: CPRedNetArchNode) : void {
    this.netArchService.update($event);
  }

  updateSVG($event: string) : void {
    // set a fix width to the svg
    this.svg = $event;
  }

  openModal(template: TemplateRef<any>) : void {
    this.modalRef = this.modalService.show(template, this.config);
  }

  updateSettings(settings: CPRedIconTypeSettings) : void {
    this.archSettings = settings;
    this.localStoreService.store(CacheKeys.CPRED_NET_ARCHITECT_SETTINGS, this.archSettings.export());
  }
}
