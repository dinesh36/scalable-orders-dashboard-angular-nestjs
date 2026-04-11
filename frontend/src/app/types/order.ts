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

export interface StatusMetric {
  count: number;
  percentage: number;
}

export interface OrdersStatusDistributionApiResponse {
  success: boolean;
  meta: {
    total: number;
    startDate: string;
    endDate: string;
  };
  data: {
    pending: StatusMetric;
    completed: StatusMetric;
    cancelled: StatusMetric;
  };
}

export type TrendGranularity = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface OrderTrendBucket {
  bucket: string;
  startDate: string;
  endDate: string;
  count: number;
}

export interface OrdersTrendApiResponse {
  success: boolean;
  meta: {
    total: number;
    startDate: string;
    endDate: string;
    granularity: TrendGranularity;
  };
  data: OrderTrendBucket[];
}
