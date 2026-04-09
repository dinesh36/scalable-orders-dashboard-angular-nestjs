import { isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Subscription, delay } from 'rxjs';
import { LayoutErrorComponent } from '../../layout/error/layout-error.component';
import { LayoutLoadingComponent } from '../../layout/loading/layout-loading.component';
import { OrdersStatusChartComponent } from '../charts/orders-status-chart/orders-status-chart.component';
import { OrdersTrendChartComponent } from '../charts/orders-trend-chart/orders-trend-chart.component';
import { OrderDetailsSlideoutComponent } from '../order-details-slideout/order-details-slideout.component';
import { OrdersTableComponent } from '../orders-table/orders-table.component';
import type {
    Order,
    OrdersStatusDistributionApiResponse,
    OrdersTrendApiResponse,
} from '../../../types/order';
import type {
    OrdersTableFiltersChange,
    OrdersTableSortChange,
} from '../orders-table/orders-table.config';

@Component({
    selector: 'app-orders-page',
    standalone: true,
    imports: [
        LayoutErrorComponent,
        LayoutLoadingComponent,
        OrdersStatusChartComponent,
        OrdersTrendChartComponent,
        OrderDetailsSlideoutComponent,
        OrdersTableComponent,
    ],
    templateUrl: './orders-page.component.html',
    styleUrl: './orders-page.component.scss',
})
export class OrdersPageComponent implements OnInit {
    private readonly platformId = inject(PLATFORM_ID);
    private readonly http = inject(HttpClient);
    private requestSub?: Subscription;

    readonly isBrowser = isPlatformBrowser(this.platformId);

    rowData: Order[] = [];
    isInitialLoading = true;
    isLoading = false;
    error: string | null = null;
    currentPage = 1;
    pageSize = 20;
    totalItems = 0;
    selectedOrder: Order | null = null;
    readonly mockTrendData: OrdersTrendApiResponse = {
        success: true,
        meta: {
            total: 148,
            startDate: '2026-03-01',
            endDate: '2026-04-11',
            granularity: 'weekly',
        },
        data: [
            { bucket: '2026-03-02', startDate: '2026-03-02', endDate: '2026-03-08', count: 19 },
            { bucket: '2026-03-09', startDate: '2026-03-09', endDate: '2026-03-15', count: 17 },
            { bucket: '2026-03-16', startDate: '2026-03-16', endDate: '2026-03-22', count: 26 },
            { bucket: '2026-03-23', startDate: '2026-03-23', endDate: '2026-03-29', count: 22 },
            { bucket: '2026-03-30', startDate: '2026-03-30', endDate: '2026-04-05', count: 28 },
            { bucket: '2026-04-06', startDate: '2026-04-06', endDate: '2026-04-11', count: 36 },
        ],
    };
    readonly mockStatusData: OrdersStatusDistributionApiResponse = {
        success: true,
        meta: {
            total: 148,
            startDate: '2026-03-01',
            endDate: '2026-04-11',
        },
        data: {
            pending: { count: 39, percentage: 26.35 },
            completed: { count: 82, percentage: 55.41 },
            cancelled: { count: 27, percentage: 18.24 },
        },
    };
    private currentSort: OrdersTableSortChange = {};
    private currentFilters: OrdersTableFiltersChange = {};

    ngOnInit(): void {
        if (!this.isBrowser) return;
        this.fetchOrders(this.buildQueryParams());
    }

    onSortChange(sortChange: OrdersTableSortChange): void {
        this.currentSort = sortChange;
        this.currentPage = 1;
        const params = this.buildQueryParams();
        this.fetchOrders(params);
    }

    onFiltersChange(filters: OrdersTableFiltersChange): void {
        this.currentFilters = {
            ...this.currentFilters,
            ...filters,
        };
        this.currentPage = 1;

        const params = this.buildQueryParams();
        this.fetchOrders(params);
    }

    onPageChange(page: number): void {
        this.currentPage = page;
        const params = this.buildQueryParams();
        this.fetchOrders(params);
    }

    onPageSizeChange(pageSize: number): void {
        this.pageSize = pageSize;
        this.currentPage = 1;
        const params = this.buildQueryParams();
        this.fetchOrders(params);
    }

    onOrderIdClick(order: Order): void {
        this.selectedOrder = order;
    }

    closeSlideout(): void {
        this.selectedOrder = null;
    }

    ngOnDestroy(): void {
        this.requestSub?.unsubscribe();
    }

    private fetchOrders(params: HttpParams): void {
        if (!this.isInitialLoading) {
            this.isLoading = true;
        }

        this.error = null;
        this.requestSub?.unsubscribe();

        const request$ = this.http.get<any>('/api/orders', { params }).pipe(delay(3000));

        this.requestSub = request$
            .subscribe({
                next: (resp) => {
                    this.rowData = Array.isArray(resp?.data) ? resp.data : [];
                    this.totalItems = Number(resp?.meta?.total) || 0;
                    this.currentPage = Number(resp?.meta?.page) || this.currentPage;
                    this.pageSize = Number(resp?.meta?.limit) || this.pageSize;
                    this.isInitialLoading = false;
                    this.isLoading = false;
                },
                error: () => {
                    this.error = 'Failed to load orders.';
                    this.isInitialLoading = false;
                    this.isLoading = false;
                },
            });
    }

    private buildQueryParams(): HttpParams {
        let params = new HttpParams();

        params = params.set('page', String(this.currentPage));
        params = params.set('limit', String(this.pageSize));

        if (this.currentSort.sortBy) {
            params = params.set('sortBy', this.currentSort.sortBy);
        }

        if (this.currentSort.sortDir) {
            params = params.set('sortDir', this.currentSort.sortDir);
        }

        if (this.currentFilters.orderId) {
            params = params.set('orderId', this.currentFilters.orderId);
        }

        if (this.currentFilters.startDate) {
            params = params.set('startDate', this.currentFilters.startDate);
        }

        if (this.currentFilters.endDate) {
            params = params.set('endDate', this.currentFilters.endDate);
        }

        if (typeof this.currentFilters.minAmount === 'number') {
            params = params.set('minAmount', String(this.currentFilters.minAmount));
        }

        if (typeof this.currentFilters.maxAmount === 'number') {
            params = params.set('maxAmount', String(this.currentFilters.maxAmount));
        }

        if (this.currentFilters.statuses && this.currentFilters.statuses.length > 0) {
            params = params.set('statuses', this.currentFilters.statuses.join(','));
        }

        return params;
    }
}

