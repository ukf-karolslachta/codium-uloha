import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'offer',
  },
  {
    path: 'offer',
    loadChildren: () =>
      import('./modules/main-page/main-page.routes').then((route) => route.MAIN_PAGE_ROUTES),
  },
  {
    path: 'not-found',
    loadChildren: () =>
      import('./modules/not-found-page/not-found-page.routes').then(
        (route) => route.NOT_FOUND_PAGE_ROUTES,
      ),
  },
  {
    path: '**',
    redirectTo: 'not-found',
  },
];
