import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AsyncPipe, CurrencyPipe, NgIf } from '@angular/common';
import { catchError, map, of, startWith, switchMap, tap } from 'rxjs';

import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';
import {CartService} from '../../../cart/services/cart.service';

type Vm =
  | { state: 'loading' }
  | { state: 'loaded'; product: Product }
  | { state: 'notFound' }
  | { state: 'error'; message: string };

@Component({
  selector: 'app-product-detail-page',
  standalone: true,
  imports: [NgIf, AsyncPipe, CurrencyPipe, RouterLink],
  templateUrl: './product-detail.page.html',
  styleUrl: './product-detail.scss',
})
export class ProductDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  protected readonly cart = inject(CartService);

  constructor() {
    console.log('✅ ProductDetailPage created');
  }

  vm$ = this.route.paramMap.pipe(
    map((pm) => pm.get('id')),
    tap((raw) => console.log('➡️ route id raw =', raw)),
    map((raw) => Number(raw)),
    tap((id) => console.log('➡️ route id number =', id)),
    switchMap((id) => {
      if (!Number.isFinite(id)) return of<Vm>({ state: 'notFound' });

      console.log('🌐 calling backend /api/products/' + id);

      return this.productService.getProductById(id).pipe(
        tap((p) => console.log('✅ product received:', p)),
        map((product) => ({ state: 'loaded', product } as Vm)),
        catchError((err) => {
          console.error('❌ product request error:', err);
          if (err?.status === 404) return of<Vm>({ state: 'notFound' });
          return of<Vm>({ state: 'error', message: 'Failed to load product.' });
        }),
        startWith<Vm>({ state: 'loading' })
      );
    }),
    startWith<Vm>({ state: 'loading' })
  );

  addToCart(product: Product) {
    console.log('Add to cart:', product.id);
    this.cart.add(product.id).subscribe();
  }
}
