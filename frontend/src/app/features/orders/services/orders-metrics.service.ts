import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, delay } from 'rxjs';
import type {
  OrdersStatusDistributionApiResponse,
  OrdersTrendApiResponse,
} from '../../../types/order';
import type { OrdersTableFiltersChange } from '../orders-table/orders-table.config';

@Injectable({
  providedIn: 'root',
})
export class OrdersMetricsService {
  private readonly http = inject(HttpClient);

  getTrend(filters: OrdersTableFiltersChange): Observable<OrdersTrendApiResponse> {
    const params = this.buildMetricParams(filters);
    return this.http
      .get<OrdersTrendApiResponse>('/api/orders/metrics/trend', {
        params,
      })
      .pipe(delay(3000));
  }

  getStatusDistribution(
    filters: OrdersTableFiltersChange,
  ): Observable<OrdersStatusDistributionApiResponse> {
    const params = this.buildMetricParams(filters);
    return this.http
      .get<OrdersStatusDistributionApiResponse>(
        '/api/orders/metrics/status-distribution',
        { params },
      )
      .pipe(delay(3000));
  }

  private buildMetricParams(filters: OrdersTableFiltersChange): HttpParams {
    let params = new HttpParams();

    const resolved = this.resolveDateRange(filters);
    params = params.set('startDate', resolved.startDate);
    params = params.set('endDate', resolved.endDate);

    if (filters.orderId) {
      params = params.set('orderId', filters.orderId);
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

    return params;
  }

  private resolveDateRange(filters: OrdersTableFiltersChange): {
    startDate: string;
    endDate: string;
  } {
    if (filters.startDate && filters.endDate) {
      return {
        startDate: filters.startDate,
        endDate: filters.endDate,
      };
    }

    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - 29);

    return {
      startDate: this.toIsoDate(start),
      endDate: this.toIsoDate(end),
    };
  }

  private toIsoDate(value: Date): string {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
