import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { Order } from '../../../types/order';

@Component({
  selector: 'app-order-details-slideout',
  standalone: true,
  templateUrl: './order-details-slideout.component.html',
  styleUrl: './order-details-slideout.component.scss',
})
export class OrderDetailsSlideoutComponent {
  @Input() order: Order | null = null;
  @Output() close = new EventEmitter<void>();

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  }
}
