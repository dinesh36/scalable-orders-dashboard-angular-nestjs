import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, delay } from 'rxjs';
import type { OrdersApiResponse } from '../../../types/order';
import type {
  OrdersTableFiltersChange,
  OrdersTableSortChange,
} from '../orders-table/orders-table.config';

@Injectable({
  providedIn: 'root',
})
export class OrdersDataService {
  private readonly http = inject(HttpClient);

  getOrders(
    filters: OrdersTableFiltersChange,
    sort: OrdersTableSortChange,
    page: number,
    pageSize: number,
  ): Observable<OrdersApiResponse> {
    const params = this.buildQueryParams(filters, sort, page, pageSize);

    return this.http
      .get<OrdersApiResponse>('/api/orders', { params })
      .pipe(delay(3000));
  }

  private buildQueryParams(
    filters: OrdersTableFiltersChange,
    sort: OrdersTableSortChange,
    page: number,
    pageSize: number,
  ): HttpParams {
    let params = new HttpParams();

    params = params.set('page', String(page));
    params = params.set('limit', String(pageSize));

    if (sort.sortBy) {
      params = params.set('sortBy', sort.sortBy);
    }

    if (sort.sortDir) {
      params = params.set('sortDir', sort.sortDir);
    }

    if (filters.orderId) {
      params = params.set('orderId', filters.orderId);
    }

    if (filters.startDate) {
      params = params.set('startDate', filters.startDate);
    }

    if (filters.endDate) {
      params = params.set('endDate', filters.endDate);
    }

    if (typeof filters.minAmount === 'number') {
      params = params.set('minAmount', String(filters.minAmount));
    }

    if (typeof filters.maxAmount === 'number') {
      params = params.set('maxAmount', String(filters.maxAmount));
    }

    if (filters.statuses && filters.statuses.length > 0) {
      params = params.set('statuses', filters.statuses.join(','));
    }

    if (filters.customerName) {
      params = params.set('customerName', filters.customerName);
    }

    if (filters.customerEmail) {
      params = params.set('customerEmail', filters.customerEmail);
    }

    if (filters.shippingCity) {
      params = params.set('shippingCity', filters.shippingCity);
    }

    if (filters.shippingCountry) {
      params = params.set('shippingCountry', filters.shippingCountry);
    }

    return params;
  }
}
