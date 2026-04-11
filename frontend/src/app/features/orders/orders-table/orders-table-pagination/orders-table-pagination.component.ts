import { Component, inject } from '@angular/core';
import { OrdersUiStateService } from '../../services/orders-ui-state.service';

@Component({
    selector: 'app-orders-table-pagination',
    standalone: true,
    templateUrl: './orders-table-pagination.component.html',
    styleUrl: './orders-table-pagination.component.scss',
})
export class OrdersTablePaginationComponent {
    readonly uiState = inject(OrdersUiStateService);

    readonly pageSizeOptions = [20, 50, 100];

    get totalPages(): number {
        if (this.uiState.totalItems <= 0 || this.uiState.pageSize <= 0) {
            return 1;
        }

        return Math.max(1, Math.ceil(this.uiState.totalItems / this.uiState.pageSize));
    }

    get hasPrevPage(): boolean {
        return this.uiState.page > 1;
    }

    get hasNextPage(): boolean {
        return this.uiState.page < this.totalPages;
    }

    onPrevPage(): void {
        if (!this.hasPrevPage) return;
        this.uiState.setPage(this.uiState.page - 1);
    }

    onNextPage(): void {
        if (!this.hasNextPage) return;
        this.uiState.setPage(this.uiState.page + 1);
    }

    onPageSizeSelect(value: string): void {
        const parsed = Number(value);
        if (!Number.isFinite(parsed) || parsed <= 0) return;
        this.uiState.setPageSize(parsed);
    }
}