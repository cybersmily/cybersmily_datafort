import {
  ArmorGeneratorService,
  ArmorDataAttributesService,
  ArmorRandomGenSettingsService,
} from './../services';
import { DiceService } from './../../../services/dice/dice.service';
import {
  Cp2020ArmorBlock,
  Cp2020ArmorPiece,
  Cp2020ArmorAttributeLists,
  CP2020ArmorRandomSettings,
} from './../models';
import {
  Component,
  input,
  output,
  inject,
  OnInit,
  TemplateRef,
  ViewChild,
  ElementRef,
  ViewChildren,
  QueryList,
} from '@angular/core';
import {
  faDice,
  faPlus,
  faTrash,
  faChevronRight,
  faChevronDown,
  faCog,
  faSave,
  faWrench,
} from '@fortawesome/free-solid-svg-icons';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

@Component({
  selector: 'cs-cp2020-armor-section',
  templateUrl: './cp2020-armor-section.component.html',
  styleUrls: ['./cp2020-armor-section.component.css'],
  standalone: false
})
export class Cp2020ArmorSectionComponent implements OnInit {
  faDice = faDice;
  faCog = faCog;
  faPlus = faPlus;
  faTrash = faTrash;
  faSave = faSave;
  faWrench = faWrench;

  private randomSettingsService = inject(ArmorRandomGenSettingsService);
  private modalService = inject(BsModalService);
  private dice = inject(DiceService);
  private armorAttributeService = inject(ArmorDataAttributesService);
  private armorGeneratorService = inject(ArmorGeneratorService);
  
  isCollapsed = input<boolean>(false);
  armorBlock = input<Cp2020ArmorBlock>(new Cp2020ArmorBlock());
  changeArmor = output<Cp2020ArmorBlock>();

  @ViewChild('armorTitleElem', { static: false })
  armorTitleHeader: ElementRef;

  @ViewChildren('armorNameElem')
  armorNameElemList: QueryList<ElementRef>;

  faChevronRight = faChevronRight;
  faChevronDown = faChevronDown;

  modalRef: BsModalRef;
  config = {
    keyboard: true,
    class: 'modal-right modal-lg',
  };

  numberOfPieces = 1;

  settings = new CP2020ArmorRandomSettings();
  armorAttributes = new Cp2020ArmorAttributeLists();
  selectedArmor = new Cp2020ArmorPiece();
  selectedIndex = -1;

  get collapseChevron(): any {
    return this.isCollapsed ? this.faChevronRight : this.faChevronDown;
  }

  get columnOne(): Array<Cp2020ArmorPiece> {
    const len = Math.ceil(this.armorBlock().armorPieces.length / 2);
    return this.armorBlock().armorPieces.slice(0, len);
  }

  get columnTwo(): Array<Cp2020ArmorPiece> {
    const len = Math.ceil(this.armorBlock().armorPieces.length / 2);
    return this.armorBlock().armorPieces.slice(len);
  }

  get totalCost(): number {
    return this.armorBlock()?.armorPieces?.reduce((total, armor) => total + armor.cost, 0);
  }


  constructor(
  ) { }

  ngOnInit(): void {
    this.randomSettingsService.settings.subscribe((settings) => {
      this.settings = settings;
    });

    this.armorAttributeService.getData().subscribe((list) => {
      this.armorAttributes = list;
    });
  }

  generate() {
    this.numberOfPieces = this.numberOfPieces < 1 ? 1 : this.numberOfPieces;
    this.armorBlock().armorPieces.push(
      ...this.armorGeneratorService.generateArray(
        this.settings,
        this.dice,
        this.armorAttributes,
        this.numberOfPieces
      )
    );
    this.update();
    this.modalRef?.hide();
  }

  activePiece(event, index: number) {
    if (event.target.checked) {
      this.armorBlock().activatePiece(index);
    } else {
      this.armorBlock().deactivatePiece(index);
    }
    this.update();
  }

  saveArmor() {
    if (this.selectedIndex > -1) {
      // is an edit
      this.armorBlock().updatePiece(this.selectedArmor, this.selectedIndex);
    } else {
      // is a new item
      this.selectedArmor.name = this.selectedArmor.name || `armor piece`;
      this.armorBlock().addPiece(this.selectedArmor);
    }
    this.update();
  }

  deleteArmor(index: number) {
    this.armorBlock().removePiece(index);
    this.update();
    this.armorTitleHeader.nativeElement.focus();
  }

  repair(armor: Cp2020ArmorPiece) {
    armor.locations = this.armorBlock().repairArmorAllLocations(
      armor.baseSP,
      armor.locations
    );
    this.update();
  }

  selectIndex(index: number, template: TemplateRef<any>) {
    this.selectedIndex = index;
    this.selectedArmor = new Cp2020ArmorPiece(
      this.armorBlock().armorPieces[this.selectedIndex]
    );
    this.showModal(template, 'edit', index);
  }

  updateSelectedArmor(armor: Cp2020ArmorPiece) {
    // test the param to make sure it is armor and not a change event
    if (armor.clothes && armor.quality) {
      this.selectedArmor = new Cp2020ArmorPiece(armor);
      this.saveArmor();
    }
  }

  update() {
    this.changeArmor.emit(this.armorBlock());
  }

  updateSettings(settings: CP2020ArmorRandomSettings) {
    this.armorBlock().isLayerEVCalcEnabled = settings.isLayerCalculationEnabled;
    this.update();
  }

  showModal(template: TemplateRef<any>, returnFocus?: string, index?: number) {
    this.modalRef = this.modalService.show(template, this.config);
    if (returnFocus) {
      this.modalRef.onHidden.subscribe(() => {
        switch (returnFocus) {
          case 'new':
            this.armorNameElemList.last?.nativeElement.focus();
            break;
          case 'edit':
            this.armorNameElemList?.toArray()[index]?.nativeElement.focus();
            break;
        }
      });
    }
  }

  closeArmorDetailModal() {
    this.selectedArmor = new Cp2020ArmorPiece();
    this.selectedIndex = -1;
    this.modalRef.hide();
  }
}
