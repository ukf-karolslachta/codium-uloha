import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'offer',
  },
  {
    path: 'offer',
    loadComponent: () =>
      import('./modules/main-page/main-page.component').then((component) => component.MainPageComponent),
  },
  {
    path: 'not-found',
    loadComponent: () =>
      import('./modules/not-found-page/not-found-page.component').then((component) => component.NotFoundPageComponent),
  },
  {
    path: '**',
    redirectTo: 'not-found',
  },
];
