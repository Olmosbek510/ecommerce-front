import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { combineLatest, debounceTime, distinctUntilChanged, map, shareReplay, startWith, switchMap, tap } from 'rxjs';

import { CatalogsBarComponent } from '../../components/catalogs-bar/catalogs-bar.component';
import { ProductCardComponent } from '../../components/product-card/product-card.component';

import { CatalogService } from '../../services/catalog.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-list-page',
  standalone: true,
  imports: [ReactiveFormsModule, AsyncPipe, NgIf, NgFor, CatalogsBarComponent, ProductCardComponent],
  templateUrl: './product-list.page.html',
  styleUrl: './product-list.page.scss',
})
export class ProductListPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly catalogService = inject(CatalogService);
  private readonly productService = inject(ProductService);

  search = new FormControl<string>('', { nonNullable: true });

  // Catalogs cached
  catalogs$ = this.catalogService.getCatalogs().pipe(shareReplay(1));

  // Read catalog from query params safely (format validation)
  rawCatalogId$ = this.route.queryParamMap.pipe(
    map((qp) => {
      const raw = qp.get('catalog');
      if (raw == null || raw === '') return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null; // invalid format -> null
    })
  );

  // Validate catalog id against catalogs list (existence validation)
  selectedCatalogId$ = combineLatest([this.rawCatalogId$, this.catalogs$]).pipe(
    map(([catalogId, catalogs]) => {
      if (catalogId == null) return null;
      const exists = catalogs.some((c) => c.id === catalogId);
      return exists ? catalogId : null;
    }),
    tap((validatedId) => {
      // If URL had an invalid catalog id, clean it up (remove query param)
      const current = this.route.snapshot.queryParamMap.get('catalog');
      if (current && validatedId === null) {
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { catalog: null },
          queryParamsHandling: 'merge',
          replaceUrl: true, // don't pollute history
        });
      }
    })
  );

  search$ = this.search.valueChanges.pipe(
    startWith(this.search.value),
    debounceTime(300),
    distinctUntilChanged(),
    map((v) => v.trim())
  );

  // Fetch products based on validated catalog id + search
  products$ = combineLatest([this.selectedCatalogId$, this.search$]).pipe(
    switchMap(([catalogId, q]) => this.productService.getProducts({ catalogId, q }))
  );

  onSelectCatalog(id: number | null) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { catalog: id ?? null },
      queryParamsHandling: 'merge',
    });
  }
}
