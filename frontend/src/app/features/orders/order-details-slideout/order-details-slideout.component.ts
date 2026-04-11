import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { OrdersUiStateService } from '../services/orders-ui-state.service';

@Component({
  selector: 'app-order-details-slideout',
  standalone: true,
  imports: [AsyncPipe],
  templateUrl: './order-details-slideout.component.html',
  styleUrl: './order-details-slideout.component.scss',
})
export class OrderDetailsSlideoutComponent {
  readonly uiState = inject(OrdersUiStateService);

  close(): void {
    this.uiState.clearSelectedOrder();
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  }
}
