import { Routes } from '@angular/router';
import { invalidRouteGuard } from './guard/invalid-route.guard';
import { offerDataGuard } from './guard/offer-data.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'offer',
  },
  {
    path: 'offer',
    canActivate: [offerDataGuard],
    loadComponent: () =>
      import('./modules/main-page/main-page.component').then((component) => component.MainPageComponent),
  },
  {
    path: '**',
    canActivate: [invalidRouteGuard],
    loadComponent: () =>
      import('./modules/not-found-page/not-found-page.component').then((component) => component.NotFoundPageComponent),
  },
];
