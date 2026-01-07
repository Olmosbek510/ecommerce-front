import { Component, inject } from '@angular/core';
import { AsyncPipe, CurrencyPipe, NgFor, NgIf } from '@angular/common';
import {CartService} from '../../services/cart.service';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [NgIf, NgFor, AsyncPipe, CurrencyPipe],
  templateUrl: './cart.page.html',
  styleUrl: './cart.page.scss',
})
export class CartPage {
  cart = inject(CartService);

  cart$ = this.cart.cart$;

  clear() {
    this.cart.clear().subscribe();
  }
}
