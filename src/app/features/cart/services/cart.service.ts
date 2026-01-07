import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, switchMap, tap, map, throwError } from 'rxjs';
import { Router } from '@angular/router';

import { CartResponse } from '../models/cart.model';
import { AuthService } from '../../../core/services/auth.service';

const EMPTY_CART: CartResponse = {
  items: [],
  totals: { totalItems: 0, distinctItems: 0, totalPrice: 0 }
};

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private readonly baseUrl = 'http://localhost:8080/api/cart';

  private readonly cartSubject = new BehaviorSubject<CartResponse>(EMPTY_CART);

  readonly cart$ = this.cartSubject.asObservable();

  readonly items$ = this.cart$.pipe(map((c) => c.items));
  readonly totals$ = this.cart$.pipe(map((c) => c.totals));

  // badge number for header
  readonly totalItems$ = this.totals$.pipe(map((t) => t.totalItems));

  // quick lookup for quantity by productId
  readonly quantityMap$ = this.items$.pipe(
    map((items) => {
      const m = new Map<number, number>();
      for (const it of items) m.set(it.productId, it.quantity);
      return m;
    }),
  );

  quantity$(productId: number): Observable<number> {
    return this.quantityMap$.pipe(map((m) => m.get(productId) ?? 0));
  }

  loadCart(): Observable<CartResponse> {
    if (!this.auth.tokenSnapshot) {
      this.cartSubject.next(EMPTY_CART);
      return of(EMPTY_CART);
    }
    return this.http
      .get<CartResponse>(this.baseUrl)
      .pipe(tap((cart) => this.cartSubject.next(cart)));
  }

  add(productId: number) {
    return this.ensureAuthOrRedirect().pipe(switchMap(() => this.adjust(productId, 1)));
  }
  increase(productId: number) {
    return this.ensureAuthOrRedirect().pipe(switchMap(() => this.adjust(productId, 1)));
  }
  decrease(productId: number) {
    return this.ensureAuthOrRedirect().pipe(switchMap(() => this.adjust(productId, -1)));
  }
  clear() {
    return this.ensureAuthOrRedirect().pipe(
      switchMap(() => this.http.delete<CartResponse>(this.baseUrl)),
      tap((cart) => this.cartSubject.next(cart)),
    );
  }

  private adjust(productId: number, delta: -1 | 1) {
    return this.http
      .patch<CartResponse>(`${this.baseUrl}/items/${productId}`, { delta })
      .pipe(tap((cart) => this.cartSubject.next(cart)));
  }

  private ensureAuthOrRedirect(): Observable<void> {
    if (this.auth.tokenSnapshot) return of(void 0);
    this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
    return throwError(() => ({ code: 'UNAUTHORIZED', message: 'Login required', status: 401 }));
  }
}
