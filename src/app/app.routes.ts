import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { AuthService } from './core/services/auth.service';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'products' },

      {
        path: 'products',
        loadChildren: () =>
          import('./features/products/products.routes').then((m) => m.PRODUCTS_ROUTES),
      },

      {
        path: 'cart',
        canActivate: [AuthService],
        loadChildren: () =>
          import('./features/cart/cart.routes').then((m) => m.CART_ROUTES),
      },
    ],
  },

  {
  path: 'register',
  loadComponent: () => import('./features/auth/pages/register/register.page').then(m => m.RegisterPage),
},
{
  path: 'login',
  loadComponent: () => import('./features/auth/pages/login/login.page').then(m => m.LoginPage),
},
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
];
