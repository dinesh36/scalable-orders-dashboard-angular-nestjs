import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getLastYearRange(): { startDate: string; endDate: string } {
  const today = new Date();
  const start = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
  return { startDate: toIsoDate(start), endDate: toIsoDate(today) };
}
import type { Order } from '../../../types/order';
import type {
  OrdersTableFiltersChange,
  OrdersTableSortChange,
} from '../orders-table/orders-table.config';

@Injectable({
  providedIn: 'root',
})
export class OrdersUiStateService {
  private readonly filtersSubject = new BehaviorSubject<OrdersTableFiltersChange>(getLastYearRange());
  private readonly sortSubject = new BehaviorSubject<OrdersTableSortChange>({});
  private readonly pageSubject = new BehaviorSubject<number>(1);
  private readonly pageSizeSubject = new BehaviorSubject<number>(20);
  private readonly totalItemsSubject = new BehaviorSubject<number>(0);
  private readonly selectedOrderSubject = new BehaviorSubject<Order | null>(null);

  readonly filters$ = this.filtersSubject.asObservable();
  readonly sort$ = this.sortSubject.asObservable();
  readonly page$ = this.pageSubject.asObservable();
  readonly pageSize$ = this.pageSizeSubject.asObservable();
  readonly totalItems$ = this.totalItemsSubject.asObservable();
  readonly selectedOrder$ = this.selectedOrderSubject.asObservable();

  get filters(): OrdersTableFiltersChange {
    return this.filtersSubject.value;
  }

  get sort(): OrdersTableSortChange {
    return this.sortSubject.value;
  }

  get page(): number {
    return this.pageSubject.value;
  }

  get pageSize(): number {
    return this.pageSizeSubject.value;
  }

  get totalItems(): number {
    return this.totalItemsSubject.value;
  }

  get selectedOrder(): Order | null {
    return this.selectedOrderSubject.value;
  }

  setFilters(filters: OrdersTableFiltersChange): void {
    this.filtersSubject.next({ ...filters });
    this.pageSubject.next(1);
  }

  setSort(sort: OrdersTableSortChange): void {
    this.sortSubject.next({ ...sort });
    this.pageSubject.next(1);
  }

  setPage(page: number): void {
    this.pageSubject.next(page);
  }

  setPageSize(pageSize: number): void {
    this.pageSizeSubject.next(pageSize);
    this.pageSubject.next(1);
  }

  setTotalItems(totalItems: number): void {
    this.totalItemsSubject.next(totalItems);
  }

  setSelectedOrder(order: Order): void {
    this.selectedOrderSubject.next(order);
  }

  clearSelectedOrder(): void {
    this.selectedOrderSubject.next(null);
  }
}
