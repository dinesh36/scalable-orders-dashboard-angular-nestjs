import { Component } from '@angular/core';
import type { ICellRendererAngularComp } from 'ag-grid-angular';
import type { ICellRendererParams } from 'ag-grid-community';
import type { Order } from '../../../../../types/order';

interface OrderIdLinkRendererContext {
  onOrderIdClick?: (order: Order) => void;
}

@Component({
  selector: 'app-order-id-link-renderer',
  standalone: true,
  templateUrl: './order-id-link-renderer.component.html',
  styleUrl: './order-id-link-renderer.component.scss',
})
export class OrderIdLinkRendererComponent implements ICellRendererAngularComp {
  order: Order | null = null;
  label = '';
  private context?: OrderIdLinkRendererContext;

  agInit(params: ICellRendererParams<Order>): void {
    this.order = params.data ?? null;
    this.label = String(params.value ?? this.order?.id ?? '');
    this.context = params.context as OrderIdLinkRendererContext;
  }

  refresh(params: ICellRendererParams<Order>): boolean {
    this.order = params.data ?? null;
    this.label = String(params.value ?? this.order?.id ?? '');
    this.context = params.context as OrderIdLinkRendererContext;
    return true;
  }

  onClick(event: MouseEvent): void {
    event.preventDefault();

    if (this.order && this.context?.onOrderIdClick) {
      this.context.onOrderIdClick(this.order);
    }
  }
}
