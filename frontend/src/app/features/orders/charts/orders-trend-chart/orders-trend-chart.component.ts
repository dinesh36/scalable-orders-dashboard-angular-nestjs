import { TitleCasePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import type { ChartConfiguration, ChartOptions } from 'chart.js';
import { Subscription } from 'rxjs';
import { LayoutErrorComponent } from '../../../layout/error/layout-error.component';
import type { OrdersTrendApiResponse } from '../../../../types/order';
import { OrdersMetricsService } from '../../services/orders-metrics.service';
import { OrdersUiStateService } from '../../services/orders-ui-state.service';

@Component({
  selector: 'app-orders-trend-chart',
  standalone: true,
  imports: [BaseChartDirective, LayoutErrorComponent, TitleCasePipe],
  templateUrl: './orders-trend-chart.component.html',
  styleUrl: './orders-trend-chart.component.scss',
})
export class OrdersTrendChartComponent implements OnInit, OnDestroy {
  private readonly metricsService = inject(OrdersMetricsService);
  private readonly uiState = inject(OrdersUiStateService);
  private requestSub?: Subscription;
  private stateSub?: Subscription;

  data: OrdersTrendApiResponse | null = null;
  isLoading = true;
  error: string | null = null;
  chartData: ChartConfiguration<'bar'>['data'] = { labels: [], datasets: [] };

  readonly chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 10,
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 11,
            weight: 500,
          },
        },
      },
      y: {
        beginAtZero: true,
        border: {
          display: false,
        },
        ticks: {
          precision: 0,
          color: '#64748b',
          font: {
            size: 11,
            weight: 500,
          },
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.16)',
        },
      },
    },
  };

  ngOnDestroy(): void {
    this.stateSub?.unsubscribe();
    this.requestSub?.unsubscribe();
  }

  ngOnInit(): void {
    this.stateSub = this.uiState.filters$.subscribe((filters) => {
      this.loadData(filters);
    });
  }

  private buildChartData(): ChartConfiguration<'bar'>['data'] {
    const values = this.data?.data ?? [];
    return {
      labels: values.map((bucket) => bucket.bucket),
      datasets: [
        {
          data: values.map((bucket) => bucket.count),
          label: 'Orders',
          backgroundColor: '#7a42f4',
          hoverBackgroundColor: '#6733d6',
          borderRadius: 0,
          maxBarThickness: 44,
        },
      ],
    };
  }

  private loadData(filters: Parameters<OrdersMetricsService['getTrend']>[0]): void {
    this.error = null;
    this.isLoading = true;
    this.requestSub?.unsubscribe();

    this.requestSub = this.metricsService.getTrend(filters).subscribe({
      next: (resp) => {
        this.data = resp;
        this.chartData = this.buildChartData();
        this.isLoading = false;
      },
      error: () => {
        this.error = 'Failed to load trend data.';
        this.isLoading = false;
      },
    });
  }
}
