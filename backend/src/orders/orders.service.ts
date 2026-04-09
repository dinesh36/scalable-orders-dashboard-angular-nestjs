import { Injectable } from '@nestjs/common';
import { getMockOrders } from './utils/generateMockOrders';
import type { Order, OrdersApiResponse, OrdersFilters } from '../types/order';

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
  ): OrdersApiResponse {
    const pageNum = Math.max(1, page);
    const limitNum = Math.max(1, Math.min(limit, 100));

    // Apply filters to the full dataset first
    let results = this.mockOrders.slice();

    if (Object.keys(filters).length > 0) {
      const {
        orderId,
        startDate,
        endDate,
        minAmount,
        maxAmount,
        itemSku,
        itemName,
        customerName,
        customerEmail,
        shippingCountry,
        shippingCity,
      } = filters;

      if (orderId) {
        results = results.filter((o) => o.id === orderId);
      }

      if (startDate) {
        const s = new Date(startDate);
        results = results.filter((o) => new Date(o.date) >= s);
      }

      if (endDate) {
        const e = new Date(endDate);
        results = results.filter((o) => new Date(o.date) <= e);
      }

      if (typeof minAmount === 'number') {
        results = results.filter((o) => o.amount >= minAmount);
      }

      if (typeof maxAmount === 'number') {
        results = results.filter((o) => o.amount <= maxAmount);
      }

      if (itemSku) {
        const q = itemSku.toLowerCase();
        results = results.filter((o) =>
          o.items.some((it) => it.sku.toLowerCase().includes(q)),
        );
      }

      if (itemName) {
        const q = itemName.toLowerCase();
        results = results.filter((o) =>
          o.items.some((it) => it.name.toLowerCase().includes(q)),
        );
      }

      if (customerName) {
        const q = customerName.toLowerCase();
        results = results.filter((o) =>
          o.customer.name.toLowerCase().includes(q),
        );
      }

      if (customerEmail) {
        const q = customerEmail.toLowerCase();
        results = results.filter((o) =>
          o.customer.email.toLowerCase().includes(q),
        );
      }

      if (shippingCountry) {
        const q = shippingCountry.toLowerCase();
        results = results.filter((o) =>
          o.shipping.country.toLowerCase().includes(q),
        );
      }

      if (shippingCity) {
        const q = shippingCity.toLowerCase();
        results = results.filter((o) =>
          o.shipping.city.toLowerCase().includes(q),
        );
      }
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
}
