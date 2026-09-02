import { TestBed } from '@angular/core/testing';

import { CsSvgConverterService } from './cs-svg-converter.service';

describe('CsSvgConverterService', () => {
  let service: CsSvgConverterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CsSvgConverterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
