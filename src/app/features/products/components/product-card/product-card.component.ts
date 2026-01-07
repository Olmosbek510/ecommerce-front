import { Component, Input, inject } from '@angular/core';
import { AsyncPipe, CurrencyPipe, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Product } from '../../models/product.model';
import { CartService } from '../../../cart/services/cart.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, NgIf, AsyncPipe, CurrencyPipe],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.scss',
})
export class ProductCardComponent {
  cart = inject(CartService);

  @Input({ required: true }) product!: Product;

  add(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    this.cart.add(this.product.id).subscribe();
  }
  inc(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    this.cart.increase(this.product.id).subscribe();
  }
  dec(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    this.cart.decrease(this.product.id).subscribe();
  }
}
