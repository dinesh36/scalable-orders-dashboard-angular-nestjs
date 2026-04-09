import type { Order, OrdersFilters } from '../../types/order';

function toUtcDateOnly(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

export function filterOrders(orders: Order[], filters: OrdersFilters): Order[] {
  let results = orders.slice();
  const {
    orderId,
    statuses,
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
    const q = orderId.toLowerCase();
    results = results.filter((o) => o.id.toLowerCase().includes(q));
  }

  if (statuses && statuses.length > 0) {
    const set = new Set(statuses);
    results = results.filter((o) => set.has(o.status));
  }

  if (startDate) {
    const s = toUtcDateOnly(startDate);
    if (!Number.isNaN(s.getTime())) {
      results = results.filter((o) => toUtcDateOnly(o.date) >= s);
    }
  }

  if (endDate) {
    const e = toUtcDateOnly(endDate);
    if (!Number.isNaN(e.getTime())) {
      results = results.filter((o) => toUtcDateOnly(o.date) <= e);
    }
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
    results = results.filter((o) => o.customer.name.toLowerCase().includes(q));
  }

  if (customerEmail) {
    const q = customerEmail.toLowerCase();
    results = results.filter((o) => o.customer.email.toLowerCase().includes(q));
  }

  if (shippingCountry) {
    const q = shippingCountry.toLowerCase();
    results = results.filter((o) =>
      o.shipping.country.toLowerCase().includes(q),
    );
  }

  if (shippingCity) {
    const q = shippingCity.toLowerCase();
    results = results.filter((o) => o.shipping.city.toLowerCase().includes(q));
  }

  return results;
}
