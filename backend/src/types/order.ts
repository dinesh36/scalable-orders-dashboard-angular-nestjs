export interface OrderLineItem {
  sku: string;
  name: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  date: string;
  status: 'pending' | 'completed' | 'cancelled';
  amount: number;
  customer: {
    id: string;
    name: string;
    email: string;
  };
  items: OrderLineItem[];
  shipping: {
    city: string;
    country: string;
  };
}

export interface OrdersApiResponse {
  success: boolean;
  meta: {
    page: number;
    limit: number;
    total: number;
  };
  data: Order[];
}

export type OrdersFilters = Partial<{
  orderId: string;
  startDate: string;
  endDate: string;
  minAmount: number;
  maxAmount: number;
  itemSku: string;
  itemName: string;
  customerName: string;
  customerEmail: string;
  shippingCountry: string;
  shippingCity: string;
}>;
