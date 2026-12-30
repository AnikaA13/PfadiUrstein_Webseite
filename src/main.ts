import { retireThemeWorker } from './app/shared/ui/retire-worker';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .then(() => retireThemeWorker().catch(() => undefined))
  .catch((err) => console.error(err));
