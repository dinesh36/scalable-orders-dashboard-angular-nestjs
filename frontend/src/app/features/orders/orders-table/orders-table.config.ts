import type { ColDef } from 'ag-grid-community';
import type { Order } from '../../../types/order';

export type SortDirection = 'asc' | 'desc';

export type SortBy =
  | 'orderId'
  | 'date'
  | 'amount'
  | 'status'
  | 'shippingCity'
  | 'shippingCountry'
  | 'customerName'
  | 'customerEmail';

export interface OrdersTableSortChange {
  sortBy?: SortBy;
  sortDir?: SortDirection;
}

export interface OrdersTableFiltersChange {
  orderId?: string;
  startDate?: string;
  endDate?: string;
  statuses?: Array<'pending' | 'completed' | 'cancelled'>;
  minAmount?: number;
  maxAmount?: number;
}

export const SORT_BY_COL_ID_MAP: Record<string, SortBy> = {
  id: 'orderId',
  date: 'date',
  amount: 'amount',
  status: 'status',
  shippingCity: 'shippingCity',
  shippingCountry: 'shippingCountry',
  customerName: 'customerName',
  customerEmail: 'customerEmail',
};

export const ORDERS_COLUMN_DEFS: ColDef<Order>[] = [
  {
    field: 'id',
    headerName: 'Order ID',
    headerTooltip: 'Filter by Order ID',
    sortable: true,
    cellRenderer: 'orderIdLinkRenderer',
    filter: 'agTextColumnFilter',
    filterParams: {
      filterOptions: ['contains'],
      defaultOption: 'contains',
      maxNumConditions: 1,
      buttons: ['apply', 'reset'],
      filterPlaceholder: 'Enter Order ID',
    },
  },
  {
    field: 'date',
    headerName: 'Date',
    sortable: true,
  },
  {
    field: 'amount',
    headerName: 'Amount',
    sortable: true,
    filter: 'amountRangeFilter',
    valueFormatter: (params) => {
      const amount = Number(params.value);
      if (!Number.isFinite(amount)) return '-';

      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
      }).format(amount);
    },
  },
  {
    field: 'status',
    headerName: 'Status',
    sortable: true,
    cellRenderer: 'statusChipRenderer',
    filter: 'statusCheckboxFilter',
  },
  {
    headerName: 'Customer Name',
    colId: 'customerName',
    sortable: true,
    valueGetter: (params) => params.data?.customer?.name,
  },
  {
    headerName: 'Customer Email',
    colId: 'customerEmail',
    sortable: true,
    minWidth: 200,
    valueGetter: (params) => params.data?.customer?.email,
  },
  {
    headerName: 'Shipping City',
    colId: 'shippingCity',
    sortable: true,
    valueGetter: (params) => params.data?.shipping?.city,
  },
  {
    headerName: 'Shipping Country',
    colId: 'shippingCountry',
    sortable: true,
    minWidth: 150,
    valueGetter: (params) => params.data?.shipping?.country,
  },

];
