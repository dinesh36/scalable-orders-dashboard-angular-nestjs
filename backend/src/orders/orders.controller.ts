import { Controller, Get, Query } from '@nestjs/common';
import { OrdersService } from './orders.service';
import type { OrdersApiResponse, OrdersFilters } from '../types/order';

@Controller('api/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  getOrders(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('orderId') orderId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('minAmount') minAmount?: string,
    @Query('maxAmount') maxAmount?: string,
    @Query('itemSku') itemSku?: string,
    @Query('itemName') itemName?: string,
    @Query('customerName') customerName?: string,
    @Query('customerEmail') customerEmail?: string,
    @Query('shippingCountry') shippingCountry?: string,
    @Query('shippingCity') shippingCity?: string,
  ): OrdersApiResponse {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;

    const filters: OrdersFilters = {};
    if (orderId) filters.orderId = orderId;
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;

    if (minAmount != null) {
      const n = Number(minAmount);
      if (!Number.isNaN(n)) filters.minAmount = n;
    }
    if (maxAmount != null) {
      const n = Number(maxAmount);
      if (!Number.isNaN(n)) filters.maxAmount = n;
    }

    if (itemSku) filters.itemSku = itemSku;
    if (itemName) filters.itemName = itemName;
    if (customerName) filters.customerName = customerName;
    if (customerEmail) filters.customerEmail = customerEmail;
    if (shippingCountry) filters.shippingCountry = shippingCountry;
    if (shippingCity) filters.shippingCity = shippingCity;

    return this.ordersService.getOrders(
      pageNum,
      limitNum,
      filters
    );
  }
}
