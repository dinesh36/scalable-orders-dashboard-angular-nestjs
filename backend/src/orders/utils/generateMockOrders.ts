import type { Order } from '../../types/order';

export const getMockOrders = () => {
  const mockOrders: Order[] = [];
  const statuses: ('pending' | 'completed' | 'cancelled')[] = [
    'pending',
    'completed',
    'cancelled',
  ];
  const cityCountryPairs = [
    { city: 'New York', country: 'USA' },
    { city: 'Los Angeles', country: 'USA' },
    { city: 'Chicago', country: 'USA' },
    { city: 'Houston', country: 'USA' },
    { city: 'Phoenix', country: 'USA' },
    { city: 'London', country: 'UK' },
    { city: 'Paris', country: 'France' },
    { city: 'Tokyo', country: 'Japan' },
    { city: 'Sydney', country: 'Australia' },
    { city: 'Toronto', country: 'Canada' },
  ];
  const names = [
    { id: 'CUST-00001', name: 'Alice Smith' },
    { id: 'CUST-00002', name: 'Bob Johnson' },
    { id: 'CUST-00003', name: 'Carol Brown' },
    { id: 'CUST-00004', name: 'David Williams' },
    { id: 'CUST-00005', name: 'Emma Jones' },
    { id: 'CUST-00006', name: 'Frank Davis' },
    { id: 'CUST-00007', name: 'Grace Miller' },
    { id: 'CUST-00008', name: 'Henry Wilson' },
    { id: 'CUST-00009', name: 'Isla Taylor' },
    { id: 'CUST-00010', name: 'Jack Anderson' },
  ];
  const lineItems = [
    { sku: 'SKU001', name: 'Laptop', price: 1200 },
    { sku: 'SKU002', name: 'Monitor', price: 300 },
    { sku: 'SKU003', name: 'Keyboard', price: 80 },
    { sku: 'SKU004', name: 'Mouse', price: 50 },
    { sku: 'SKU005', name: 'Headphones', price: 150 },
    { sku: 'SKU006', name: 'Webcam', price: 90 },
    { sku: 'SKU007', name: 'USB Hub', price: 40 },
    { sku: 'SKU008', name: 'External SSD', price: 200 },
  ];

  const totalOrders = 1000;
  let orderSeq = 1;
  let daysAgo = totalOrders;

  while (mockOrders.length < totalOrders) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    const ordersToday = Math.floor(Math.random() * 3) + 1;

    for (let k = 0; k < ordersToday && mockOrders.length < totalOrders; k++) {
      const shippingPair =
        cityCountryPairs[Math.floor(Math.random() * cityCountryPairs.length)];

      // Generate 1-3 items per order for realistic totals.
      const numItems = Math.floor(Math.random() * 3) + 1;
      const items = [] as Order['items'];
      for (let j = 0; j < numItems; j++) {
        const lineItem = lineItems[Math.floor(Math.random() * lineItems.length)];
        const qty = Math.floor(Math.random() * 5) + 1;
        items.push({
          sku: lineItem.sku,
          name: lineItem.name,
          qty,
          price: lineItem.price,
        });
      }
      const amount = items.reduce((s, it) => s + it.qty * it.price, 0);

      const nameEntry = names[Math.floor(Math.random() * names.length)];
      const fullName = nameEntry.name;
      const email = `${fullName.toLowerCase().replace(/ /g, '.')}@example.com`;

      mockOrders.push({
        id: `ORD-${String(orderSeq).padStart(5, '0')}`,
        date: date.toISOString().split('T')[0],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        amount,
        customer: {
          id: nameEntry.id,
          name: fullName,
          email,
        },
        items,
        shipping: {
          city: shippingPair.city,
          country: shippingPair.country,
        },
      });

      orderSeq += 1;
    }

    daysAgo -= 1;
  }

  return mockOrders;
};
