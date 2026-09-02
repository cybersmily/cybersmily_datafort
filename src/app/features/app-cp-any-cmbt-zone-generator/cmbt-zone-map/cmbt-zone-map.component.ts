import { CMBT_ZONE_EVENT_TIME } from '../../../shared/models/cmbtzone/cmb-zone-event-time';
import { CmbtZoneEventService } from '../../../shared/services/cmbt-zone/cmbt-zone-event.service';
import { CmbtZoneBlockService } from '../../../shared/services/cmbt-zone/cmbt-zone-block.service';
import { CmbtZoneBuildingService } from '../../../shared/services/cmbt-zone/cmbt-zone-building.service';
import { CmbtZoneStreetObjectService } from '../../../shared/services/cmbt-zone/cmbt-zone-street-object.service';
import { faDice, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import { DiceService } from '../../../shared/services/dice/dice.service';
import { Component, OnInit, ViewChild, ElementRef, inject } from '@angular/core';
import { CmbtZonePdfGeneratorService } from '../../../shared/services/cmbt-zone/cmbt-zone-pdf-generator/cmbt-zone-pdf-generator.service';
import { CmbtZoneBlock, CmbtZoneBuilding } from '../../../shared/models/cmbtzone/cmbt-zone-block';
import { Coord } from './../../app-cp2020-netrun-navigator/models';
import { CmbtZoneEvent } from '../../../shared/models/cmbtzone/cmbt-zone-event';
import { map, Observable, tap } from 'rxjs';

@Component({
    selector: 'cs-cmbt-zone-map',
    templateUrl: './cmbt-zone-map.component.html',
    styleUrls: ['./cmbt-zone-map.component.css'],
    standalone: false
})
export class CmbtZoneMapComponent implements OnInit {
  faDice = faDice;
  faFilePdf = faFilePdf;

  private diceService = inject( DiceService);
  private objectService = inject( CmbtZoneStreetObjectService);
  private buildingService = inject( CmbtZoneBuildingService);
  private blockService = inject( CmbtZoneBlockService);
  private eventService = inject( CmbtZoneEventService);
  private pdfGeneratorService = inject(CmbtZonePdfGeneratorService);

  labels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  streetObjects$: Observable<Array<string>>;
  streetEvents$: Observable<Array<CmbtZoneEvent>>;
  blockLayouts$: Observable<Array<CmbtZoneBlock>>;
  buildings$: Observable<Array<Array<string>>>;

  blocks: Array<Coord> = new Array<Coord>();
  buildings: Array<Array<string>> = new Array<Array<string>>();
  streetEventTime: CMBT_ZONE_EVENT_TIME = CMBT_ZONE_EVENT_TIME.daytime;
  streetEventCount = 1;

  
  @ViewChild('cmbtZoneMapSVG')
  cmbtZoneMapSVG: ElementRef;

  get reversedBlocks(): Array<CmbtZoneBlock> {
    return [];
  }

  constructor(
  ) { }

  ngOnInit(): void {
    this.blocks = [
      { x: 0  , y: 0   },
      { x: 200, y: 0   },
      { x: 400, y: 0   },
      { x: 0  , y: 200 },
      { x: 200, y: 200 },
      { x: 400, y: 200 },
      { x: 0  , y: 400 },
      { x: 200, y: 400 },
      { x: 400, y: 400 },
      { x: 0  , y: 600 },
      { x: 200, y: 600 },
      { x: 400, y: 600 }
    ].reverse();
  }

  getPath(path: CmbtZoneBuilding): string {
    const pointOrigin = `${path.x} ${path.y}`;
    const pointBottomLeft = `${path.x} ${path.y + path.ht}`;
    const pointBottomRight = `${path.x + path.wd} ${path.y + path.ht}`;
    const pointBottomRightOffset = `${path.x + path.wd + path.stories} ${path.y + path.ht - path.stories}`;
    const pointTopRightOffset = `${path.x + path.wd + path.stories} ${path.y - path.stories}`;
    const pointTopLeftOffset = `${path.x + path.stories} ${path.y - path.stories}`;
    const outline = `${path.x + path.stories} ${path.y + path.ht - path.stories}`;
    const result = `M${pointOrigin} L${pointBottomLeft} L${pointBottomRight} L${pointBottomRightOffset} L${pointTopRightOffset} L${pointTopLeftOffset} Z
                    M${pointTopLeftOffset} L${outline} L${pointBottomRightOffset}
                    M${outline} L${pointBottomLeft} Z`;
    return result;
  }

  getTextX(path: CmbtZoneBuilding): number {
    let x = path.x + path.wd + path.stories - 6;
    return x;
  }
  getTextY(path: CmbtZoneBuilding): number {
    let y = path.y - path.stories + 10;
    return y;
  }

  rollBuildings() {
    this.blockLayouts$ = this.blockService.createBlocks(this.diceService, 12)
    .pipe(tap( data => {
      const numOfBuildings = data.reduce((a, b) => a + b.numOfBuildings, 0);
      this.buildings$ = this.buildingService.createBuildings(numOfBuildings, this.diceService)
      .pipe( map(list => {
        const buildings = new Array<Array<string>>();
        data.forEach(block => { buildings.push(list.splice(0,block.numOfBuildings))});
        this.buildings = buildings.reverse()
        return this.buildings;
      }));
    }));
  }

  rollStreetObjects() {
    const numOfObjects = this.diceService.rollMoreDice('2d10').total;
    this.streetObjects$ = this.objectService
      .createTrash(numOfObjects, this.diceService);
  }

  rollStreetEvents() {
    this.streetEvents$ = this.eventService.createEvents(this.streetEventCount, this.diceService, this.streetEventTime);
  } 

  printPDF() {
      this.pdfGeneratorService.generatePdf( this.buildings, this.cmbtZoneMapSVG.nativeElement);
  }


}
