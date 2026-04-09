import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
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
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import type { Order } from '../../../types/order';
import {
    ORDERS_COLUMN_DEFS,
    SORT_BY_COL_ID_MAP,
    type OrdersTableFiltersChange,
    type OrdersTableSortChange,
} from './orders-table.config';
import { AmountRangeFilterComponent } from './filters/amount-range-filter/amount-range-filter.component';
import {
    DateRangeSelectorComponent,
    type DateRangeSelection,
} from './date-range-selector/date-range-selector.component';
import { StatusCheckboxFilterComponent } from './filters/status-checkbox-filter/status-checkbox-filter.component';
import { OrderIdLinkRendererComponent } from './renderers/order-id-link/order-id-link-renderer.component';
import { OrdersStatusChipRendererComponent } from './status-chip/orders-status-chip-renderer.component';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
    selector: 'app-orders-table',
    standalone: true,
    imports: [
        AgGridAngular,
        AmountRangeFilterComponent,
        DateRangeSelectorComponent,
        OrderIdLinkRendererComponent,
        StatusCheckboxFilterComponent,
        OrdersStatusChipRendererComponent,
    ],
    templateUrl: './orders-table.component.html',
    styleUrl: './orders-table.component.scss',
})
export class OrdersTableComponent implements OnDestroy {
    @Input() rowData: Order[] = [];
    @Input() showOverlayLoader = false;
    @Input() currentPage = 1;
    @Input() pageSize = 20;
    @Input() totalItems = 0;
    @Output() sortChange = new EventEmitter<OrdersTableSortChange>();
    @Output() filtersChange = new EventEmitter<OrdersTableFiltersChange>();
    @Output() pageChange = new EventEmitter<number>();
    @Output() pageSizeChange = new EventEmitter<number>();
    @Output() orderIdClick = new EventEmitter<Order>();

    private gridApi!: GridApi<Order>;
    private readonly orderIdSearch$ = new Subject<string>();
    private readonly orderIdSearchSub: Subscription;
    private currentFilters: OrdersTableFiltersChange = {};
    startDate = '';
    endDate = '';

    readonly rowHeight = 40;
    readonly headerHeight = 40;
    readonly pageSizeOptions = [20, 50, 100];
    readonly gridContext = {
        onOrderIdClick: (order: Order) => this.orderIdClick.emit(order),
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

    constructor() {
        this.orderIdSearchSub = this.orderIdSearch$
            .pipe(debounceTime(300), distinctUntilChanged())
            .subscribe((value) => {
                this.emitMergedFilters({
                    orderId: value || undefined,
                });
            });
    }

    onGridReady(params: GridReadyEvent<Order>): void {
        this.gridApi = params.api;
    }

    onSortChanged(event: SortChangedEvent<Order>): void {
        const sortedColumn = event.columns?.find((column) => column.getSort());

        if (!sortedColumn) {
            this.sortChange.emit({});
            return;
        }

        const colId = sortedColumn.getColId();
        const sortDir = sortedColumn.getSort();
        const sortBy = this.mapColumnToSortBy(colId);

        if (!sortBy || (sortDir !== 'asc' && sortDir !== 'desc')) {
            return;
        }

        this.sortChange.emit({
            sortBy,
            sortDir,
        });
    }

    onOrderIdSearch(value: string): void {
        this.orderIdSearch$.next(value.trim());
    }

    onFilterChanged(event: FilterChangedEvent<Order>): void {
        const filters = this.extractFiltersFromModel(event.api.getFilterModel());

        this.emitMergedFilters(filters);
    }

    onDateRangeApply(range: DateRangeSelection): void {
        this.startDate = range.startDate ?? '';
        this.endDate = range.endDate ?? '';
        this.emitMergedFilters({
            startDate: this.startDate || undefined,
            endDate: this.endDate || undefined,
        });
    }

    get totalPages(): number {
        if (this.totalItems <= 0 || this.pageSize <= 0) {
            return 1;
        }

        return Math.max(1, Math.ceil(this.totalItems / this.pageSize));
    }

    get hasPrevPage(): boolean {
        return this.currentPage > 1;
    }

    get hasNextPage(): boolean {
        return this.currentPage < this.totalPages;
    }

    onPrevPage(): void {
        if (!this.hasPrevPage) return;
        this.pageChange.emit(this.currentPage - 1);
    }

    onNextPage(): void {
        if (!this.hasNextPage) return;
        this.pageChange.emit(this.currentPage + 1);
    }

    onPageSizeSelect(value: string): void {
        const parsed = Number(value);
        if (!Number.isFinite(parsed) || parsed <= 0) return;
        this.pageSizeChange.emit(parsed);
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

        this.filtersChange.emit(this.currentFilters);
    }

    ngOnDestroy(): void {
        this.orderIdSearchSub.unsubscribe();
    }
}
