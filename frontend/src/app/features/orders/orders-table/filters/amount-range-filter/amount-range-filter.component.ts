import { Component } from '@angular/core';
import type { IFilterAngularComp } from 'ag-grid-angular';
import type { IDoesFilterPassParams, IFilterParams } from 'ag-grid-community';

interface AmountRangeModel {
  filterType: 'amountRange';
  minAmount?: number;
  maxAmount?: number;
}

@Component({
  selector: 'app-amount-range-filter',
  standalone: true,
  templateUrl: './amount-range-filter.component.html',
  styleUrl: './amount-range-filter.component.scss',
})
export class AmountRangeFilterComponent implements IFilterAngularComp {
  private params!: IFilterParams;

  minAmount = '';
  maxAmount = '';

  agInit(params: IFilterParams): void {
    this.params = params;
  }

  isFilterActive(): boolean {
    return this.minAmount.trim().length > 0 || this.maxAmount.trim().length > 0;
  }

  doesFilterPass(_params: IDoesFilterPassParams): boolean {
    // Filtering is handled on the server.
    return true;
  }

  getModel(): AmountRangeModel | null {
    if (!this.isFilterActive()) {
      return null;
    }

    const min = this.parseAmount(this.minAmount);
    const max = this.parseAmount(this.maxAmount);

    return {
      filterType: 'amountRange',
      minAmount: min,
      maxAmount: max,
    };
  }

  setModel(model: AmountRangeModel | null): void {
    this.minAmount = model?.minAmount != null ? String(model.minAmount) : '';
    this.maxAmount = model?.maxAmount != null ? String(model.maxAmount) : '';
  }

  onMinInput(value: string): void {
    this.minAmount = value;
    this.params.filterChangedCallback();
  }

  onMaxInput(value: string): void {
    this.maxAmount = value;
    this.params.filterChangedCallback();
  }

  private parseAmount(value: string): number | undefined {
    if (!value.trim()) return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
}
