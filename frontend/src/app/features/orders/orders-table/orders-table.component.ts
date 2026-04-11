import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { AgGridAngular } from 'ag-grid-angular';
import {
    AllCommunityModule,
    ModuleRegistry,
    type ColDef,
    type FilterChangedEvent,
    type SortChangedEvent,
    type GridApi,
    type GridReadyEvent,
} from 'ag-grid-community';
import { Subscription, combineLatest } from 'rxjs';
import type { Order } from '../../../types/order';
import { LayoutErrorComponent } from '../../layout/error/layout-error.component';
import { LayoutLoadingComponent } from '../../layout/loading/layout-loading.component';
import { OrdersDataService } from '../services/orders-data.service';
import {
    ORDERS_COLUMN_DEFS,
    SORT_BY_COL_ID_MAP,
    type OrdersTableFiltersChange,
    type OrdersTableSortChange,
} from './orders-table.config';
import { AmountRangeFilterComponent } from './filters/amount-range-filter/amount-range-filter.component';
import { StatusCheckboxFilterComponent } from './filters/status-checkbox-filter/status-checkbox-filter.component';
import { OrderIdLinkRendererComponent } from './renderers/order-id-link/order-id-link-renderer.component';
import { OrdersStatusChipRendererComponent } from './status-chip/orders-status-chip-renderer.component';
import { OrdersUiStateService } from '../services/orders-ui-state.service';
import { OrdersTablePaginationComponent } from './orders-table-pagination/orders-table-pagination.component';
import { OrdersTableToolbarComponent } from './orders-table-toolbar/orders-table-toolbar.component';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
    selector: 'app-orders-table',
    standalone: true,
    imports: [
        AgGridAngular,
        AmountRangeFilterComponent,
        LayoutErrorComponent,
        LayoutLoadingComponent,
        OrderIdLinkRendererComponent,
        OrdersTablePaginationComponent,
        OrdersTableToolbarComponent,
        StatusCheckboxFilterComponent,
        OrdersStatusChipRendererComponent,
    ],
    templateUrl: './orders-table.component.html',
    styleUrl: './orders-table.component.scss',
})
export class OrdersTableComponent implements OnInit, OnDestroy {
    private readonly ordersDataService = inject(OrdersDataService);
    readonly uiState = inject(OrdersUiStateService);

    private gridApi!: GridApi<Order>;
    private requestSub?: Subscription;
    private stateSub?: Subscription;
    private currentFilters: OrdersTableFiltersChange = {};
    rowData: Order[] = [];
    isLoading = true;
    error: string | null = null;

    readonly rowHeight = 40;
    readonly headerHeight = 40;
    readonly gridContext = {
        onOrderIdClick: (order: Order) => this.uiState.setSelectedOrder(order),
    };
    readonly components = {
        amountRangeFilter: AmountRangeFilterComponent,
        orderIdLinkRenderer: OrderIdLinkRendererComponent,
        statusChipRenderer: OrdersStatusChipRendererComponent,
        statusCheckboxFilter: StatusCheckboxFilterComponent,
    };

    readonly columnDefs: ColDef<Order>[] = ORDERS_COLUMN_DEFS;

    readonly defaultColDef: ColDef<Order> = {
        resizable: true,
        flex: 1,
        minWidth: 130,
    };

    ngOnInit(): void {
        this.currentFilters = { ...this.uiState.filters };

        this.stateSub = combineLatest([
            this.uiState.filters$,
            this.uiState.sort$,
            this.uiState.page$,
            this.uiState.pageSize$,
        ]).subscribe(([filters, sort, page, pageSize]) => {
            this.currentFilters = { ...filters };
            this.fetchOrders(filters, sort, page, pageSize);
        });
    }

    onGridReady(params: GridReadyEvent<Order>): void {
        this.gridApi = params.api;
    }

    onSortChanged(event: SortChangedEvent<Order>): void {
        const sortedColumn = event.columns?.find((column) => column.getSort());

        if (!sortedColumn) {
            this.uiState.setSort({});
            return;
        }

        const colId = sortedColumn.getColId();
        const sortDir = sortedColumn.getSort();
        const sortBy = this.mapColumnToSortBy(colId);

        if (!sortBy || (sortDir !== 'asc' && sortDir !== 'desc')) {
            return;
        }

        this.uiState.setSort({
            sortBy,
            sortDir,
        });
    }

    onFilterChanged(event: FilterChangedEvent<Order>): void {
        const filters = this.extractFiltersFromModel(event.api.getFilterModel());

        this.emitMergedFilters(filters);
    }

    private mapColumnToSortBy(colId: string) {
        return SORT_BY_COL_ID_MAP[colId];
    }

    private extractFiltersFromModel(
        filterModel: Record<string, unknown>,
    ): OrdersTableFiltersChange {
        const filterParsers: Record<string, (model: unknown) => Partial<OrdersTableFiltersChange>> = {
            id: (model) => ({
                orderId: (model as { filter?: string } | undefined)?.filter?.trim() || undefined,
            }),
            customerName: (model) => ({
                customerName:
                    (model as { filter?: string } | undefined)?.filter?.trim() || undefined,
            }),
            customerEmail: (model) => ({
                customerEmail:
                    (model as { filter?: string } | undefined)?.filter?.trim() || undefined,
            }),
            shippingCity: (model) => ({
                shippingCity:
                    (model as { filter?: string } | undefined)?.filter?.trim() || undefined,
            }),
            shippingCountry: (model) => ({
                shippingCountry:
                    (model as { filter?: string } | undefined)?.filter?.trim() || undefined,
            }),
            amount: (model) => {
                const amountModel = model as
                    | {
                          minAmount?: number;
                          maxAmount?: number;
                      }
                    | undefined;

                return {
                    minAmount:
                        typeof amountModel?.minAmount === 'number'
                            ? amountModel.minAmount
                            : undefined,
                    maxAmount:
                        typeof amountModel?.maxAmount === 'number'
                            ? amountModel.maxAmount
                            : undefined,
                };
            },
            status: (model) => {
                const statuses = (model as { statuses?: Array<'pending' | 'completed' | 'cancelled'> } | undefined)?.statuses;
                return {
                    statuses: statuses && statuses.length > 0 ? statuses : undefined,
                };
            },
        };

        const filters: OrdersTableFiltersChange = {};

        for (const [gridField, parser] of Object.entries(filterParsers)) {
            const model = filterModel[gridField] as { filter?: string } | undefined;
            Object.assign(filters, parser(model));
        }

        return filters;
    }

    private emitMergedFilters(partial: OrdersTableFiltersChange): void {
        this.currentFilters = {
            ...this.currentFilters,
            ...partial,
        };

        this.uiState.setFilters(this.currentFilters);
    }

    ngOnDestroy(): void {
        this.requestSub?.unsubscribe();
        this.stateSub?.unsubscribe();
    }

    private fetchOrders(
        filters: OrdersTableFiltersChange,
        sort: OrdersTableSortChange,
        page: number,
        pageSize: number,
    ): void {
        this.error = null;
        this.isLoading = true;
        this.requestSub?.unsubscribe();

        this.requestSub = this.ordersDataService.getOrders(filters, sort, page, pageSize).subscribe({
            next: (resp) => {
                this.rowData = Array.isArray(resp?.data) ? resp.data : [];
                this.uiState.setTotalItems(Number(resp?.meta?.total) || 0);
                this.isLoading = false;
            },
            error: () => {
                this.error = 'Failed to load orders.';
                this.rowData = [];
                this.uiState.setTotalItems(0);
                this.isLoading = false;
            },
        });
    }
}
