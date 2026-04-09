import { Controller, Get, Query } from '@nestjs/common';
import { OrdersService } from './orders.service';
import type {
  OrdersApiResponse,
  OrdersStatusDistributionApiResponse,
  OrdersTrendApiResponse,
} from '../types/order';
import {
  parseFilters,
  parsePageAndLimit,
  parseSort,
  type OrdersQueryParams,
  validateDateRange,
} from './utils/orders-query.utils';

@Controller('api/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  getOrders(@Query() query: OrdersQueryParams): OrdersApiResponse {
    const { page, limit } = parsePageAndLimit(query);
    const filters = parseFilters(query);
    const sort = parseSort(query);

    return this.ordersService.getOrders(page, limit, filters, sort);
  }

  @Get('metrics/status-distribution')
  getStatusDistribution(
    @Query() query: OrdersQueryParams,
  ): OrdersStatusDistributionApiResponse {
    validateDateRange(query.startDate, query.endDate);

    const filters = parseFilters(query);

    return this.ordersService.getStatusDistribution(filters);
  }

  @Get('metrics/trend')
  getOrderTrend(@Query() query: OrdersQueryParams): OrdersTrendApiResponse {
    validateDateRange(query.startDate, query.endDate);

    const filters = parseFilters(query);

    return this.ordersService.getOrderTrend(filters);
  }
}
