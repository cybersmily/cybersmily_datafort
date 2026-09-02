import { Injectable, inject } from '@angular/core';
import { saveAs } from 'file-saver-es';
import { svgAsPngUri } from 'save-svg-as-png';
import { CsSvgConverterService } from './../../cs-svg-converter/cs-svg-converter.service';

@Injectable({
  providedIn: 'root',
})
export class SaveFileService {
  private svgConverterService = inject(CsSvgConverterService);

  constructor() {}

  SaveAsFile(fileName: string, data: any, extension?: string) {
    const fileData = typeof data == 'string' ? data : JSON.stringify(data);
    const ext = extension ? extension.replace(/\./g, '') : 'txt';
    const contentType = ext === 'json' ? 'application/json' : 'text/plain';
    const blob = new Blob([fileData], { type: `${contentType};charset=utf-8` });
    saveAs(blob, `${fileName}.${ext}`);
  }

  SaveSvgAsPng(fileName: string, svgData: any) { 
    if(!fileName.includes('.png')) {
      fileName = `${fileName}.png`;
    }
    this.svgConverterService.convertSvgToPng(svgData).then((uri) => {
      saveAs(uri, fileName);
    });
    return;
  }

  SaveSvgAsJpg(fileName: string, svgData: any) { 
    if(!fileName.includes('.jpg')) {
      fileName = `${fileName}.jpg`;
    }
    this.svgConverterService.convertSvgToJpeg(svgData).then((uri) => {
      saveAs(uri, fileName);
    });
    return;
  }
}
