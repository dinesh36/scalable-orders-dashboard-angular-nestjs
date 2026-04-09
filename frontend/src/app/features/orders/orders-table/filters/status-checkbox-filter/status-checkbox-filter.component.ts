import { Component } from '@angular/core';
import type { IFilterAngularComp } from 'ag-grid-angular';
import type { IDoesFilterPassParams, IFilterParams } from 'ag-grid-community';

type OrderStatus = 'pending' | 'completed' | 'cancelled';

interface StatusCheckboxModel {
  filterType: 'statusCheckbox';
  statuses: OrderStatus[];
}

@Component({
  selector: 'app-status-checkbox-filter',
  standalone: true,
  templateUrl: './status-checkbox-filter.component.html',
  styleUrl: './status-checkbox-filter.component.scss',
})
export class StatusCheckboxFilterComponent implements IFilterAngularComp {
  private params!: IFilterParams;

  readonly statuses: OrderStatus[] = ['pending', 'completed', 'cancelled'];
  private readonly selected = new Set<OrderStatus>();

  agInit(params: IFilterParams): void {
    this.params = params;
  }

  isFilterActive(): boolean {
    return this.selected.size > 0;
  }

  doesFilterPass(_params: IDoesFilterPassParams): boolean {
    return true;
  }

  getModel(): StatusCheckboxModel | null {
    if (!this.isFilterActive()) {
      return null;
    }

    return {
      filterType: 'statusCheckbox',
      statuses: [...this.selected],
    };
  }

  setModel(model: StatusCheckboxModel | null): void {
    this.selected.clear();

    if (model?.statuses?.length) {
      for (const status of model.statuses) {
        this.selected.add(status);
      }
    }
  }

  isChecked(status: OrderStatus): boolean {
    return this.selected.has(status);
  }

  onToggle(status: OrderStatus, checked: boolean): void {
    if (checked) {
      this.selected.add(status);
    } else {
      this.selected.delete(status);
    }

    this.params.filterChangedCallback();
  }
}
