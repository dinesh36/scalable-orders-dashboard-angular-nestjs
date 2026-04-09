import { Component } from '@angular/core';
import type { ICellRendererAngularComp } from 'ag-grid-angular';
import type { ICellRendererParams } from 'ag-grid-community';
import type { Order } from '../../../../types/order';

@Component({
  selector: 'app-orders-status-chip-renderer',
  standalone: true,
  templateUrl: './orders-status-chip-renderer.component.html',
  styleUrl: './orders-status-chip-renderer.component.scss',
})
export class OrdersStatusChipRendererComponent implements ICellRendererAngularComp {
  status: Order['status'] | '' = '';

  agInit(params: ICellRendererParams<Order>): void {
    this.status = this.normalizeStatus(params.value);
  }

  refresh(params: ICellRendererParams<Order>): boolean {
    this.status = this.normalizeStatus(params.value);
    return true;
  }

  get statusLabel(): string {
    if (!this.status) return '-';
    return this.status.charAt(0).toUpperCase() + this.status.slice(1);
  }

  private normalizeStatus(value: unknown): Order['status'] | '' {
    if (value === 'pending' || value === 'completed' || value === 'cancelled') {
      return value;
    }

    return '';
  }
}
