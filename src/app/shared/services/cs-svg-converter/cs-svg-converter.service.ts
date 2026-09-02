import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CsSvgConverterService {
  convertSvgToPng(svgElement: SVGElement): Promise<string> {
    return this.convertSvgToImage(svgElement, 'png');
  }

  convertSvgToJpeg(svgElement: SVGElement): Promise<string> {
    return this.convertSvgToImage(svgElement, 'jpeg');
  }

  private convertSvgToImage(svgElement: SVGElement, format: 'png' | 'jpeg' = 'png'): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!svgElement) {
        console.error('SVG element not found');
        reject(new Error('SVG element not found'));
        return;
      }
      const rect = svgElement.getBoundingClientRect();
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svgElement);
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.src = url;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const width = img.width || rect.width || svgElement.clientWidth ||  500;
        const height = img.height || rect.height || svgElement.clientHeight ||  700;
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Unable to create canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const pngDataUrl = canvas.toDataURL(`image/${format}`);
        const downloadLink = document.createElement('a');
        downloadLink.href = pngDataUrl;
        downloadLink.download = `converted-image.${format}`;
        document.body.appendChild(downloadLink);
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(url);
        resolve(pngDataUrl);
      };
      img.onerror = (error) => {
        console.error('Error loading SVG into Image element:', error);
        URL.revokeObjectURL(url);
        reject(error);
      };
    });
  }
}
