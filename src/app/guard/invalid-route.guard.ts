import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const invalidRouteGuard: CanActivateFn = () => {
  return inject(Router).createUrlTree(['/offer']);
};
