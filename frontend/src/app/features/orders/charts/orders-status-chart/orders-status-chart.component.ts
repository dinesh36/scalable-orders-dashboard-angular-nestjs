import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import type { ChartConfiguration, ChartOptions } from 'chart.js';
import { Subscription } from 'rxjs';
import { LayoutErrorComponent } from '../../../layout/error/layout-error.component';
import type { OrdersStatusDistributionApiResponse } from '../../../../types/order';
import { OrdersMetricsService } from '../../services/orders-metrics.service';
import { OrdersUiStateService } from '../../services/orders-ui-state.service';

@Component({
  selector: 'app-orders-status-chart',
  standalone: true,
  imports: [BaseChartDirective, LayoutErrorComponent],
  templateUrl: './orders-status-chart.component.html',
  styleUrl: './orders-status-chart.component.scss',
})
export class OrdersStatusChartComponent implements OnInit, OnDestroy {
  private readonly metricsService = inject(OrdersMetricsService);
  private readonly uiState = inject(OrdersUiStateService);
  private requestSub?: Subscription;
  private stateSub?: Subscription;

  data: OrdersStatusDistributionApiResponse | null = null;
  isLoading = true;
  error: string | null = null;
  chartData: ChartConfiguration<'doughnut'>['data'] = { labels: [], datasets: [] };
  segments: Array<{ key: string; label: string; color: string; value: { count: number; percentage: number } }> = [];

  readonly chartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: 0,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: {
          top: 10,
          right: 12,
          bottom: 10,
          left: 12,
        },
        titleMarginBottom: 10,
        bodySpacing: 6,
        boxPadding: 6,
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

  private buildChartData(): ChartConfiguration<'doughnut'>['data'] {
    const colors = this.getStatusColors();
    const pending = this.data?.data.pending.count ?? 0;
    const completed = this.data?.data.completed.count ?? 0;
    const cancelled = this.data?.data.cancelled.count ?? 0;

    return {
      labels: ['Pending', 'Completed', 'Cancelled'],
      datasets: [
        {
          data: [pending, completed, cancelled],
          backgroundColor: [
            colors.pending.solid,
            colors.completed.solid,
            colors.cancelled.solid,
          ],
          hoverBackgroundColor: [
            colors.pending.hover,
            colors.completed.hover,
            colors.cancelled.hover,
          ],
          borderColor: '#ffffff',
          borderWidth: 4,
        },
      ],
    };
  }

  private buildSegments() {
    const colors = this.getStatusColors();
    const emptyMetric = { count: 0, percentage: 0 };
    const metrics = this.data?.data;

    return [
      { key: 'pending', label: 'Pending', color: colors.pending.solid, value: metrics?.pending ?? emptyMetric },
      { key: 'completed', label: 'Completed', color: colors.completed.solid, value: metrics?.completed ?? emptyMetric },
      { key: 'cancelled', label: 'Cancelled', color: colors.cancelled.solid, value: metrics?.cancelled ?? emptyMetric },
    ];
  }

  private getStatusColors(): {
    pending: { solid: string; hover: string };
    completed: { solid: string; hover: string };
    cancelled: { solid: string; hover: string };
  } {
    const fallback = {
      pending: { solid: '#e9c46a', hover: '#d9b356' },
      completed: { solid: '#2a9d8f', hover: '#21867a' },
      cancelled: { solid: '#eb4203', hover: '#c73803' },
    };

    if (typeof window === 'undefined') {
      return fallback;
    }

    const rootStyle = getComputedStyle(document.documentElement);
    const read = (name: string, defaultValue: string): string =>
      rootStyle.getPropertyValue(name).trim() || defaultValue;

    return {
      pending: {
        solid: read('--status-pending-solid', fallback.pending.solid),
        hover: read('--status-pending-hover', fallback.pending.hover),
      },
      completed: {
        solid: read('--status-completed-solid', fallback.completed.solid),
        hover: read('--status-completed-hover', fallback.completed.hover),
      },
      cancelled: {
        solid: read('--status-cancelled-solid', fallback.cancelled.solid),
        hover: read('--status-cancelled-hover', fallback.cancelled.hover),
      },
    };
  }

  private loadData(
    filters: Parameters<OrdersMetricsService['getStatusDistribution']>[0],
  ): void {
    this.error = null;
    this.isLoading = true;
    this.requestSub?.unsubscribe();

    this.requestSub = this.metricsService.getStatusDistribution(filters).subscribe({
      next: (resp) => {
        this.data = resp;
        this.chartData = this.buildChartData();
        this.segments = this.buildSegments();
        this.isLoading = false;
      },
      error: () => {
        this.error = 'Failed to load status data.';
        this.isLoading = false;
      },
    });
  }
}
