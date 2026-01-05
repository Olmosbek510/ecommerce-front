import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { Catalog } from '../models/catalog.model';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);


  
  private readonly baseUrl = `http://localhost:8080/api/catalogs`;


  private readonly catalogs$ = this.http
    .get<Catalog[]>(this.baseUrl)
    .pipe(shareReplay({ bufferSize: 1, refCount: true }));

  getCatalogs(): Observable<Catalog[]> {
    return this.catalogs$;
  }
}