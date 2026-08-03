import {
  ApplicationConfig,
  importProvidersFrom,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { cybersmilyPrimeNGPreset } from './shared/models/csPrimeNGPresets';
import { SaveFileService } from './shared/services/file-services';
import {
  provideHttpClient,
} from '@angular/common/http';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

import { mainRoutes } from './datafort-routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    importProvidersFrom(
      FontAwesomeModule,
    ),
    SaveFileService,
    provideRouter(mainRoutes),
    provideHttpClient(),
    providePrimeNG({
      theme: {
        preset: cybersmilyPrimeNGPreset,
        options: {
          darkModeSelector: false || 'none',
        },
      },
    }),
  ],
};
