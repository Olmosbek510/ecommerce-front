import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgFor, NgClass } from '@angular/common';
import { Catalog } from '../../models/catalog.model';

@Component({
  selector: 'app-catalogs-bar',
  standalone: true,
  imports: [NgFor, NgClass],
  templateUrl: './catalogs-bar.component.html',
  styleUrl: './catalogs-bar.component.scss',
})
export class CatalogsBarComponent {
  @Input() catalogs: Catalog[] = [];
  @Input() selectedCatalogId: number | null = null;

  @Output() selectCatalog = new EventEmitter<number | null>();

  onSelect(id: number | null) {
    this.selectCatalog.emit(id);
  }
}
