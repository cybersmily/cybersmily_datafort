import { faUndo, faTrash, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import { DruglabToPDF } from '../../../shared/models/pdf/druglab-to-pdf';
import { Cp2020DrugList } from '../../../shared/models/drug/cp2020-drug-list';
import { Component, OnInit, input, output, ViewChild, ElementRef } from '@angular/core';

@Component({
    selector: 'cs-drug-lab-list',
    templateUrl: './drug-lab-list.component.html',
    styleUrls: ['./drug-lab-list.component.css'],
    standalone: false
})
export class DrugLabListComponent implements OnInit {
  faUndo = faUndo;
  faTrash = faTrash;
  faFilePdf = faFilePdf;

  drugList = input<Cp2020DrugList>(new Cp2020DrugList());

  selectItem = output<number>();
  deleteItem = output<number>();
  resetList = output<boolean>();

  @ViewChild('pdfContent', {static: false})
  pdfContent: ElementRef;

  pdf: DruglabToPDF = new DruglabToPDF();

  constructor() { }

  ngOnInit() {
  }

  select(index: number) {
    this.selectItem.emit(index);
  }

  delete(index: number) {
    this.deleteItem.emit(index);
  }

  saveToPDF() {
    this.pdf.generatePdf(this.drugList());
  }

  reset() {
    this.resetList.emit(true);
  }

}
