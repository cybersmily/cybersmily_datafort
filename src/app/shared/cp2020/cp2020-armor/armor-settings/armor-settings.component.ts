import { ArmorRandomGenSettingsService } from './../services/armor-random-gen-settings/armor-random-gen-settings.service';
import { CP2020ArmorRandomSettings, Cp2020ArmorAttributeLists } from './../models';
import { Component, inject, OnInit, output } from '@angular/core';
import { ArmorDataAttributesService } from '../services';
import { tap } from 'rxjs';

@Component({
    selector: 'cs-armor-settings',
    templateUrl: './armor-settings.component.html',
    styleUrls: ['./armor-settings.component.css'],
    standalone: false
})
export class ArmorSettingsComponent implements OnInit {
  private armorDataAttributesService = inject(ArmorDataAttributesService);
  private randomSettingsService = inject(ArmorRandomGenSettingsService);
  updateSettings = output<CP2020ArmorRandomSettings>();

  currSettings = new CP2020ArmorRandomSettings();
  armorAttributes = new Cp2020ArmorAttributeLists();

  constructor() { }

  ngOnInit(): void {
    this.randomSettingsService.settings
    .pipe(tap( settings => {
        this.currSettings = settings;
    }));
    
    this.armorDataAttributesService.getData()
    .subscribe(data => {
      this.armorAttributes = data;
    });
  }

  update() {
    this.currSettings.maxCost = this.currSettings.maxCost < 100 ? 100 : this.currSettings.maxCost;
    this.randomSettingsService.update(this.currSettings);
    this.updateSettings.emit(this.currSettings);
  }

}
