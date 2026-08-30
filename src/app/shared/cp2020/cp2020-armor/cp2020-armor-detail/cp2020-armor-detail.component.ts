import { ArmorRandomGenSettingsService } from './../services/armor-random-gen-settings/armor-random-gen-settings.service';
import { ArmorDataListService } from './../services/armor-data-list/armor-data-list.service';
import { ArmorGeneratorService } from './../services/armor-generator/armor-generator.service';
import {
  ArmorCalculatorService,
  ArmorDataAttributesService,
} from './../services';

import { DiceService } from './../../../services/dice/dice.service';
import { faDice, faRedo, faSearch, faSave } from '@fortawesome/free-solid-svg-icons';

import {
  Component,
  OnInit,
  input,
  output,
  inject,
  TemplateRef,
  ViewChild,
  ElementRef,
  AfterViewInit,
  signal,
  computed,
} from '@angular/core';
import {
  Cp2020ArmorPiece,
  ArmorSpChartEntry,
  Cp2020ArmorAttributeLists,
  PieceOfClothing,
  ArmorOption,
  CP2020ArmorRandomSettings,
} from './../models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

@Component({
  selector: 'cs-cp2020-armor-detail',
  standalone: false,
  templateUrl: './cp2020-armor-detail.component.html',
  styleUrls: ['./cp2020-armor-detail.component.css'],
})
export class Cp2020ArmorDetailComponent implements OnInit, AfterViewInit {
  // Fontawesome icons
  faDice = faDice;
  faRedo = faRedo;
  faSearch = faSearch;
  faSave = faSave;
  
  // Private / protected state & injections
  private dice = inject(DiceService);
  private armorDataAttributesService = inject(ArmorDataAttributesService);
  private armorDataListService = inject(ArmorDataListService);
  private armorCalculatorService = inject(ArmorCalculatorService);
  private armorGeneratorService = inject(ArmorGeneratorService);
  private randomSettings = inject(ArmorRandomGenSettingsService);
  private modalService = inject(BsModalService);

  // Public properties / signals
  settings$ = this.randomSettings.settings;
  armorDataList$ = this.armorDataListService.getData();

  // Inputs & Outputs
  armor = input<Cp2020ArmorPiece>();
  updateArmor = output<Cp2020ArmorPiece>();

  // View queries
  @ViewChild('armorNameElem', { static: false })
  armorNameInput: ElementRef;

  modalRef: BsModalRef;
  config = {
    keyboard: true,
    class: 'modal-dialog-centered modal-xl',
  };

  // Public properties / signals
  currArmor = signal(new Cp2020ArmorPiece());
  armorAttributes = new Cp2020ArmorAttributeLists();
  spValues: ArmorSpChartEntry[] = [];
  selectedClothing: PieceOfClothing;
  selectedQuality: ArmorOption;
  selectedStyle: ArmorOption;
  selectedWeight: string;
  isOverrideSP = false;

  // Computed signals for getters
  selectedSP = computed(() => {
    return this.spValues.filter((sp) => sp.sp === this.currArmor().baseSP)[0];
  });

  currWeight = computed(() => {
    switch (this.currArmor().clothes.wt) {
      case 'lt':
        return 'Light';
      case 'med':
        return 'Medium';
      case 'hvy':
        return 'Heavy';
      default:
        return '';
    }
  });

  overriddenSP = computed(() => {
    return this.currArmor().baseSP;
  });

  constructor() {}

  ngOnInit() {
    this.currArmor.set(new Cp2020ArmorPiece(this.armor()));
    this.selectedWeight = this.currArmor().clothes?.wt ?? '';
    this.armorDataAttributesService.getData().subscribe((data) => {
      this.armorAttributes = new Cp2020ArmorAttributeLists(data);
      this.setSelected();
    });
  }

  ngAfterViewInit(): void {
    this.armorNameInput.nativeElement.focus();
  }

  getOptionValue(optionName: string) {
    return this.currArmor().options.some((opt) => opt.name === optionName);
  }

  calculateCostWtEV(): void {
    // calculate Cost
    this.calcultateCost();
    this.calculateEV(this.selectedSP());
    this.calculateWeight();
    this.update();
  }

  calcultateCost(): void {
    const armor = this.currArmor();
    if (armor?.isCalculatedCost) {
      armor.cost = this.armorCalculatorService.calculateCost(
        armor,
        this.armorAttributes.armorChart
      );
    }
  }

  calculateEV(value: ArmorSpChartEntry): void {
    const armor = this.currArmor();
    if (armor.isCalculatedCost) {
      armor.ev = value?.ev[armor.clothes.wt] ?? 0;
    }
  }

  calculateWeight(): void {
    const armor = this.currArmor();
    if (armor.isCalculatedCost) {
      this.selectedWeight = armor.clothes?.wt ?? '';
    }
  }

  changeClothing() {
    const armor = this.currArmor();
    armor.clothes = this.selectedClothing;
    this.spValues = this.armorAttributes.armorChart.filter(
      (sp) => sp.mod[armor.clothes.wt] !== undefined
    );
    if (armor.name === '') {
      armor.name = armor.clothes.name;
    }
    armor.locations = this.armorCalculatorService.setLocationSP(
      armor.baseSP,
      armor.clothes.loc
    );
    this.calculateCostWtEV();
  }

  changeOption(event, option: ArmorOption) {
    const armor = this.currArmor();
    const index = armor.options.findIndex(
      (opt) => opt.name === option.name
    );
    if (index > -1 && !event.target.checked) {
      armor.options.splice(index, 1);
    } else if (event.target.checked) {
      armor.options.push(option);
    }
    this.update();
  }

  refresh() {
    this.currArmor.set(new Cp2020ArmorPiece());
    this.setSelected();
    //this.update();
  }

  generate(settings: CP2020ArmorRandomSettings) {
    const armor = this.armorGeneratorService.generate(
      settings,
      this.dice,
      this.armorAttributes
    );
    this.currArmor.set(armor);
    this.setSelected();
    this.spValues = this.armorAttributes.armorChart.filter(
      (sp) => sp.mod[armor.clothes.wt] !== undefined
    );
    this.update();
  }

  update() {
    const armor = this.currArmor();
    armor.style = this.selectedStyle ?? { name: '', mod: 1 };
    armor.quality = this.selectedQuality ?? { name: '', mod: 1 };
    armor.clothes.wt =
      this.selectedWeight || armor.clothes.wt;
    this.calcultateCost();
    this.updateArmor.emit(armor);
  }

  getLocation(location: string): boolean {
    const armor = this.currArmor();
    if (location.includes('arm')) {
      return (
        armor.clothes.loc.includes(location) ||
        armor.clothes.loc.includes('arms')
      );
    }
    if (location.includes('leg')) {
      return (
        armor.clothes.loc.includes(location) ||
        armor.clothes.loc.includes('legs')
      );
    }
    return armor.clothes.loc.includes(location);
  }

  changeSkinweave() {
    const armor = this.currArmor();
    if (armor.isSkinWeave) {
      this.checkLocation('head');
      this.checkLocation('torso');
      this.checkLocation('rarm');
      this.checkLocation('larm');
      this.checkLocation('rleg');
      this.checkLocation('lleg');
      this.update();
    }
  }

  checkLocation(location: string) {
    const armor = this.currArmor();
    const locations = armor.clothes.loc.split('|');
    if (locations.includes(location)) {
      locations.splice(
        locations.findIndex((loc) => loc === location),
        1
      );
    } else {
      locations.push(location);
    }
    armor.clothes.loc = locations.join('|');
    armor.locations = this.armorCalculatorService.setLocationSP(
      armor.baseSP,
      armor.clothes.loc
    );
    this.update();
  }

  addSourceArmor(armor: Cp2020ArmorPiece) {
    this.currArmor.set(new Cp2020ArmorPiece(armor));
    this.closeModal();
    this.setSelected();
    //this.updateArmor.emit(this.currArmor());
  }

  showModal(template: TemplateRef<any>, returnFocus?: string) {
    this.modalRef = this.modalService.show(template, this.config);
    if (returnFocus) {
      this.modalRef.onHidden.subscribe(() => { });
    }
  }

  closeModal() {
    if (this.modalRef) {
      this.modalRef.hide();
    }
  }

  setDetails(armorDataList: Cp2020ArmorPiece[]): void {
    const currentArmor = this.currArmor();
    const index = armorDataList.findIndex(
      (armor) => armor.name === currentArmor.name
    );
    if (index > -1) {
      this.currArmor.set(new Cp2020ArmorPiece(armorDataList[index]));
      this.update();
    }
  }

  private setSelected() {
    const armor = this.currArmor();
    this.selectedClothing = this.armorAttributes.clothes.find(
      (cloth) => cloth.name === armor.clothes.name
    );
    this.selectedQuality = this.armorAttributes.qualities.find(
      (quality) => quality.name === armor.quality.name
    );
    this.selectedStyle = this.armorAttributes.styles.find(
      (style) => style.name === armor.style.name
    );
    this.spValues = this.armorAttributes.armorChart.filter(
      (sp) =>
        armor.clothes.wt === '' ||
        sp.mod[armor.clothes.wt] !== undefined
    );
    const index = this.spValues.findIndex(
      (sp) => sp.sp === armor.baseSP
    );
    if (index < 0) {
      this.setSelectedSP(this.spValues[this.spValues.length - 1]);
    }
  }

  private setSelectedSP(value: ArmorSpChartEntry): void {
    const armor = this.currArmor();
    if (!armor?.isSPOverride) {
      armor.baseSP = value?.sp ?? armor.baseSP;
      armor.locations = this.armorCalculatorService.setLocationSP(
        value?.sp,
        armor.clothes.loc
      );
      this.calculateEV(value);
      this.update();
    }
  }

  setOverriddenSP(value: number): void {
    const armor = this.currArmor();
    armor.baseSP = value ?? armor.baseSP;
    armor.locations = this.armorCalculatorService.setLocationSP(
      value,
      armor.clothes.loc
    );
    this.update();
  }
}
