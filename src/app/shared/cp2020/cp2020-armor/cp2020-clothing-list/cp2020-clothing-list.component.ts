import { ClothingListPdfService } from './../services/clothing-list-pdf/clothing-list-pdf.service';
import { ArmorRandomGenSettingsService } from './../services/armor-random-gen-settings/armor-random-gen-settings.service';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ArmorDataAttributesService } from './../services/armor-data-attributes/armor-data-attributes.service';
import { DiceService } from './../../../services/dice/dice.service';
import { ArmorGeneratorService } from './../services/armor-generator/armor-generator.service';
import { faFilePdf, faRedo, faTrash, faDice } from '@fortawesome/free-solid-svg-icons';
import { ArmorListService } from './../services/armor-list/armor-list.service';
import { Component, OnInit, TemplateRef, inject } from '@angular/core';
import { Cp2020ArmorPiece, Cp2020ArmorAttributeLists, CP2020ArmorRandomSettings } from '../models';
import { Observable, map } from 'rxjs';

@Component({
    selector: 'cs-cp2020-clothing-list',
    templateUrl: './cp2020-clothing-list.component.html',
    styleUrls: ['./cp2020-clothing-list.component.css'],
    standalone: false
})
export class Cp2020ClothingListComponent implements OnInit {
  faFilePdf = faFilePdf;
  faRedo = faRedo;
  faTrash = faTrash;
  faDice = faDice;
  
  private armorListService = inject(ArmorListService);
  private armorGeneratorService = inject(ArmorGeneratorService);
  private dice = inject(DiceService);
  private armorDataAttributesService = inject(ArmorDataAttributesService);
  private modalService = inject(BsModalService);
  private randomSettingService = inject(ArmorRandomGenSettingsService);
  private clothingListPdfService = inject(ClothingListPdfService);

  currList$ = new Observable<Array<Cp2020ArmorPiece>>();
  armorAttributes$ = new Observable<Cp2020ArmorAttributeLists>();
  settings$ = new Observable<CP2020ArmorRandomSettings>();
  
  numberOfPieces = 1;
  
  modalRef: BsModalRef;
  config = {class: 'modal-sm modal-dialog-centered',  keyboard: true};

  getTotalCost(currList: Array<Cp2020ArmorPiece>): number {
    return currList?.reduce( (a, b) => a + b.cost, 0);
  }

  constructor() {}

  ngOnInit() {
    this.currList$ = this.armorListService.armorList;
    this.armorAttributes$ = this.armorDataAttributesService.getData().pipe(map( data => new Cp2020ArmorAttributeLists(data)));
    this.settings$ = this.randomSettingService.settings;
  }

  delete(index: number) {
    this.armorListService.remove(index);
  }

  clearArmorList() {
    this.armorListService.refresh();
  }

  showModal(template: TemplateRef<any>) {
    this.modalRef = this.modalService.show(template, this.config);
  }

  generate(settings: CP2020ArmorRandomSettings, armorAttributes: Cp2020ArmorAttributeLists) {
    this.numberOfPieces = this.numberOfPieces < 1 ? 1 : this.numberOfPieces;
    this.armorListService
    .append(this.armorGeneratorService
      .generateArray(settings, this.dice, armorAttributes, this.numberOfPieces)
    );
    this.modalRef?.hide();
  }

  getOptionsString(armor: Cp2020ArmorPiece): string {
    const options = armor.options.map(opt => `${opt.name} (${opt?.effect})`).join(', ');
    return `${options}`;
  }

  savePdf(currList: Array<Cp2020ArmorPiece>) {
    this.clothingListPdfService.saveToPDF(currList, 'CP2020_ClothingList');
  }

}
