import { Routes } from '@angular/router';

export const NOT_FOUND_PAGE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./not-found-page.component').then((component) => component.NotFoundPageComponent),
  },
];
