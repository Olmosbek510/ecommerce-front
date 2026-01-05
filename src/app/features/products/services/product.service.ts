import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models/product.model';


@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = 'http://localhost:8080/api/products'; // adjust if needed

  getProducts(params: { catalogId?: number | null; q?: string | null }): Observable<Product[]> {
    let httpParams = new HttpParams();

    if (params.catalogId != null) {
      httpParams = httpParams.set('catalogId', String(params.catalogId));
    }

    if (params.q && params.q.trim()) {
      httpParams = httpParams.set('q', params.q.trim());
    }

    return this.http.get<Product[]>(this.baseUrl, { params: httpParams });
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }



}
