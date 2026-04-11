import { Component, OnDestroy, inject } from '@angular/core';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { OrdersUiStateService } from '../../services/orders-ui-state.service';

@Component({
    selector: 'app-orders-table-toolbar',
    standalone: true,
    imports: [],
    templateUrl: './orders-table-toolbar.component.html',
    styleUrl: './orders-table-toolbar.component.scss',
})
export class OrdersTableToolbarComponent implements OnDestroy {
    readonly uiState = inject(OrdersUiStateService);

    private readonly orderIdSearch$ = new Subject<string>();
    private readonly orderIdSearchSub: Subscription;

    constructor() {
        this.orderIdSearchSub = this.orderIdSearch$
            .pipe(debounceTime(300), distinctUntilChanged())
            .subscribe((value) => {
                this.uiState.setFilters({
                    ...this.uiState.filters,
                    orderId: value || undefined,
                });
            });
    }

    onOrderIdSearch(value: string): void {
        this.orderIdSearch$.next(value.trim());
    }

    ngOnDestroy(): void {
        this.orderIdSearchSub.unsubscribe();
    }
}