import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <h1>404</h1>
    <p>Page not found.</p>
    <a routerLink="/products">Go to products</a>
  `,
})
export class NotFoundPage {}
