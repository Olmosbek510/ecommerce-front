import { Routes } from '@angular/router';
import { ProductListPage } from './pages/product-list/product-list.page'; 
import { ProductDetailPage } from './pages/product-detail/product-detail.page'; 

export const PRODUCTS_ROUTES: Routes = [
  { path: '', component: ProductListPage },
  { path: ':id', component: ProductDetailPage },
];
