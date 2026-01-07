import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './app/core/interceptors/auth.interceptor';
import { apiEnvelopeInterceptor } from './app/core/interceptors/api-envelope.interceptor';


import { AppComponent } from './app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
   providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([
      authInterceptor,
      apiEnvelopeInterceptor,
    ])),
  ],
});
