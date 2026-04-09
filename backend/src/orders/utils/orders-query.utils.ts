import { BadRequestException } from '@nestjs/common';
import type {
  Order,
  OrderSortField,
  OrdersFilters,
  OrdersSort,
  SortDirection,
} from '../../types/order';

const SORT_BY_ALIASES: Record<string, OrderSortField> = {
  orderid: 'orderId',
  date: 'date',
  amount: 'amount',
  status: 'status',
  shiipingcity: 'shippingCity',
  shippingcity: 'shippingCity',
  shipping_country: 'shippingCountry',
  shippingcountry: 'shippingCountry',
  customername: 'customerName',
  customeremail: 'customerEmail',
};

export type OrdersQueryFilters = {
  orderId?: string;
  statuses?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: string;
  maxAmount?: string;
  itemSku?: string;
  itemName?: string;
  customerName?: string;
  customerEmail?: string;
  shippingCountry?: string;
  shippingCity?: string;
};

export type OrdersQueryParams = OrdersQueryFilters & {
  page?: string;
  limit?: string;
  sortBy?: string;
  sortDir?: string;
};

function normalizeSortBy(sortBy?: string): OrderSortField | undefined {
  if (!sortBy) return undefined;

  const key = sortBy.replace(/[\s_-]/g, '').toLowerCase();
  return SORT_BY_ALIASES[key];
}

function normalizeSortDir(sortDir?: string): SortDirection {
  return String(sortDir).toLowerCase() === 'desc' ? 'desc' : 'asc';
}

function normalizeStatus(status?: string): Order['status'] | undefined {
  if (!status) return undefined;

  const normalized = status.toLowerCase();
  if (
    normalized === 'pending' ||
    normalized === 'completed' ||
    normalized === 'cancelled'
  ) {
    return normalized;
  }

  return undefined;
}

function normalizeStatuses(statuses?: string): Order['status'][] | undefined {
  if (!statuses) return undefined;

  const normalized = statuses
    .split(',')
    .map((s) => normalizeStatus(s.trim()))
    .filter((s): s is Order['status'] => !!s);

  return normalized.length > 0 ? normalized : undefined;
}

export function parseFilters(query: OrdersQueryFilters): OrdersFilters {
  const filters: OrdersFilters = {};
  if (query.orderId) filters.orderId = query.orderId;

  const normalizedStatuses = normalizeStatuses(query.statuses);
  if (normalizedStatuses) filters.statuses = normalizedStatuses;

  if (query.startDate) filters.startDate = query.startDate;
  if (query.endDate) filters.endDate = query.endDate;

  if (query.minAmount != null) {
    const n = Number(query.minAmount);
    if (!Number.isNaN(n)) filters.minAmount = n;
  }

  if (query.maxAmount != null) {
    const n = Number(query.maxAmount);
    if (!Number.isNaN(n)) filters.maxAmount = n;
  }

  if (query.itemSku) filters.itemSku = query.itemSku;
  if (query.itemName) filters.itemName = query.itemName;
  if (query.customerName) filters.customerName = query.customerName;
  if (query.customerEmail) filters.customerEmail = query.customerEmail;
  if (query.shippingCountry) filters.shippingCountry = query.shippingCountry;
  if (query.shippingCity) filters.shippingCity = query.shippingCity;

  return filters;
}

export function validateDateRange(startDate?: string, endDate?: string): void {
  if (!startDate || !endDate) {
    throw new BadRequestException('startDate and endDate are required.');
  }

  const start = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T00:00:00.000Z`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new BadRequestException(
      'startDate and endDate must be valid YYYY-MM-DD values.',
    );
  }

  if (start.getTime() > end.getTime()) {
    throw new BadRequestException(
      'startDate must be less than or equal to endDate.',
    );
  }
}

export function parsePageAndLimit(query: OrdersQueryParams): {
  page: number;
  limit: number;
} {
  return {
    page: parseInt(query.page ?? '1', 10) || 1,
    limit: parseInt(query.limit ?? '10', 10) || 10,
  };
}

export function parseSort(query: OrdersQueryParams): OrdersSort | undefined {
  const normalizedSortBy = normalizeSortBy(query.sortBy);
  if (!normalizedSortBy) {
    return undefined;
  }

  return {
    sortBy: normalizedSortBy,
    sortDir: normalizeSortDir(query.sortDir),
  };
}
