import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.scss',
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;

  addToCart(e: MouseEvent) {
    e.preventDefault(); // prevent opening product link
    e.stopPropagation();

    // for now: just test
    console.log('Add to cart:', this.product.id);

    // later: inject CartService and call cartService.add(product)
  }
}
