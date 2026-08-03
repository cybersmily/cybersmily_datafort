import { CPRedLifepathJumpStart } from '../../../shared/cpred/c-p-red-lifepath/models';
import { Component, OnInit, input, OnChanges } from '@angular/core';

@Component({
    selector: 'cs-temp-generator-lifepath',
    templateUrl: './temp-generator-lifepath.component.html',
    styleUrls: ['./temp-generator-lifepath.component.css'],
    standalone: false
})
export class TempGeneratorLifepathComponent implements OnInit {

  lifepath = input<CPRedLifepathJumpStart>();

  background: Array<string>;
  motivation: Array<string>;
  goals: Array<string>;
  friends: Array<string>;
  enemies: Array<string>;
  romance: Array<string>;
  personality: Array<string>;

  constructor() { }

  ngOnInit() {
  }

  /**
   * separates the text lines of the lifepath property so that
   * it can fit in the text  element of the svg.
   * @param {string} value - text to parse
   * @returns {string[]} - lines of text to display.
   * @memberof TempGeneratorLifepathComponent
   */
  getTextLine(value: string): string[] {
    const text = new Array<string>();
    const words = value.split(' ');
    let line = '';
    words.forEach( (word, i) => {
      const newline =  line + word;
      if (newline.length > 43  ) {
        text.push(line.toString());
        if (i === (words.length - 1)) {
          text.push(word);
        }
        line = '';
      } else {
        line = newline + ' ';
        if (i === (words.length - 1)) {
          text.push(newline);
        }
      }
    });
    return text;
  }
}
