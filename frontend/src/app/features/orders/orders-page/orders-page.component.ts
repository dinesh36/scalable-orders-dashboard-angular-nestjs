import { isPlatformBrowser } from '@angular/common';
import { Component, inject, PLATFORM_ID } from '@angular/core';
import { LayoutLoadingComponent } from '../../layout/loading/layout-loading.component';
import { OrdersStatusChartComponent } from '../charts/orders-status-chart/orders-status-chart.component';
import { OrdersTrendChartComponent } from '../charts/orders-trend-chart/orders-trend-chart.component';
import { OrderDetailsSlideoutComponent } from '../order-details-slideout/order-details-slideout.component';
import { DateRangeSelectorComponent } from '../orders-table/date-range-selector/date-range-selector.component';
import { OrdersTableComponent } from '../orders-table/orders-table.component';

@Component({
    selector: 'app-orders-page',
    standalone: true,
    imports: [
        DateRangeSelectorComponent,
        LayoutLoadingComponent,
        OrdersStatusChartComponent,
        OrdersTrendChartComponent,
        OrderDetailsSlideoutComponent,
        OrdersTableComponent,
    ],
    templateUrl: './orders-page.component.html',
    styleUrl: './orders-page.component.scss',
})
export class OrdersPageComponent {
    private readonly platformId = inject(PLATFORM_ID);

    readonly isBrowser = isPlatformBrowser(this.platformId);
}

