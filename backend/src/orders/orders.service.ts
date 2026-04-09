import { Injectable } from '@nestjs/common';
import { getMockOrders } from './utils/generateMockOrders';
import { filterOrders } from './utils/orders-filter.utils';
import {
  buildTrendBuckets,
  formatUtcDateOnly,
  getDateRangeGranularity,
  getDayCount,
  resolveTrendBucketKey,
  toUtcDateOnly,
} from './utils/orders-trend.utils';
import type {
  Order,
  OrdersApiResponse,
  OrdersFilters,
  OrdersStatusDistributionApiResponse,
  OrdersSort,
  OrdersTrendApiResponse,
} from '../types/order';

function getComparableValue(
  order: Order,
  sortBy: OrdersSort['sortBy'],
): string | number {
  switch (sortBy) {
    case 'orderId':
      return order.id;
    case 'date':
      return new Date(order.date).getTime();
    case 'amount':
      return order.amount;
    case 'status':
      return order.status;
    case 'shippingCity':
      return order.shipping.city;
    case 'shippingCountry':
      return order.shipping.country;
    case 'customerName':
      return order.customer.name;
    case 'customerEmail':
      return order.customer.email;
    default:
      return order.id;
  }
}

function toPercent(count: number, total: number): number {
  if (total <= 0) return 0;
  return Number(((count / total) * 100).toFixed(2));
}

@Injectable()
export class OrdersService {
  private mockOrders: Order[] = [];

  constructor() {
    this.mockOrders = getMockOrders();
  }

  getOrders(
    page: number,
    limit: number,
    filters: OrdersFilters,
    sort?: OrdersSort,
  ): OrdersApiResponse {
    const pageNum = Math.max(1, page);
    const limitNum = Math.max(1, Math.min(limit, 1000));

    let results = filterOrders(this.mockOrders, filters);

    if (sort) {
      const direction = sort.sortDir === 'desc' ? -1 : 1;
      results = results.slice().sort((a, b) => {
        const aValue = getComparableValue(a, sort.sortBy);
        const bValue = getComparableValue(b, sort.sortBy);

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return (aValue - bValue) * direction;
        }

        return String(aValue).localeCompare(String(bValue)) * direction;
      });
    }

    const start = (pageNum - 1) * limitNum;
    const end = start + limitNum;

    const data = results.slice(start, end);

    return {
      success: true,
      meta: {
        page: pageNum,
        limit: limitNum,
        total: results.length,
      },
      data,
    };
  }

  getStatusDistribution(
    filters: OrdersFilters,
  ): OrdersStatusDistributionApiResponse {
    const results = filterOrders(this.mockOrders, filters);
    const total = results.length;

    const pending = results.filter((o) => o.status === 'pending').length;
    const completed = results.filter((o) => o.status === 'completed').length;
    const cancelled = results.filter((o) => o.status === 'cancelled').length;

    return {
      success: true,
      meta: {
        total,
        startDate: filters.startDate ?? '',
        endDate: filters.endDate ?? '',
      },
      data: {
        pending: {
          count: pending,
          percentage: toPercent(pending, total),
        },
        completed: {
          count: completed,
          percentage: toPercent(completed, total),
        },
        cancelled: {
          count: cancelled,
          percentage: toPercent(cancelled, total),
        },
      },
    };
  }

  getOrderTrend(filters: OrdersFilters): OrdersTrendApiResponse {
    const rangeStart = toUtcDateOnly(filters.startDate ?? '');
    const rangeEnd = toUtcDateOnly(filters.endDate ?? '');

    const dayCount = getDayCount(rangeStart, rangeEnd);
    const granularity = getDateRangeGranularity(dayCount);
    const bucketDefinitions = buildTrendBuckets(
      rangeStart,
      rangeEnd,
      granularity,
    );

    const countsByBucket = new Map<string, number>();
    for (const bucket of bucketDefinitions) {
      countsByBucket.set(bucket.key, 0);
    }

    const results = filterOrders(this.mockOrders, filters);
    for (const order of results) {
      const orderDate = toUtcDateOnly(order.date);
      const key = resolveTrendBucketKey(orderDate, granularity);
      countsByBucket.set(key, (countsByBucket.get(key) ?? 0) + 1);
    }

    return {
      success: true,
      meta: {
        total: results.length,
        startDate: formatUtcDateOnly(rangeStart),
        endDate: formatUtcDateOnly(rangeEnd),
        granularity,
      },
      data: bucketDefinitions.map((bucket) => ({
        bucket: bucket.bucket,
        startDate: bucket.startDate,
        endDate: bucket.endDate,
        count: countsByBucket.get(bucket.key) ?? 0,
      })),
    };
  }
}
