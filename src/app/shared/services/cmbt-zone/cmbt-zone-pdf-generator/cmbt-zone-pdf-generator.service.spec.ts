import { TestBed } from '@angular/core/testing';

import { CmbtZonePdfGeneratorService } from './cmbt-zone-pdf-generator.service';

describe('CmbtZonePdfGeneratorService', () => {
  let service: CmbtZonePdfGeneratorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CmbtZonePdfGeneratorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
