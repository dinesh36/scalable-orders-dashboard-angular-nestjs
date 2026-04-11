import {
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { OrdersUiStateService } from '../../services/orders-ui-state.service';

export interface DateRangeSelection {
  startDate?: string;
  endDate?: string;
}

interface PresetRange {
  startDate: string;
  endDate: string;
}

type PresetKey =
  | 'today'
  | 'yesterday'
  | 'last7'
  | 'last30'
  | 'thisMonth'
  | 'previousMonth'
  | 'lastYear'
  | 'thisYear'
  | 'custom';

@Component({
  selector: 'app-date-range-selector',
  standalone: true,
  templateUrl: './date-range-selector.component.html',
  styleUrl: './date-range-selector.component.scss',
})
export class DateRangeSelectorComponent implements OnInit, OnDestroy {
  readonly uiState = inject(OrdersUiStateService);
  private readonly zone = inject(NgZone);

  isOpen = false;
  draftStartDate = '';
  draftEndDate = '';
  selectedPreset: PresetKey = 'custom';

  readonly presets: Array<{ key: PresetKey; label: string }> = [
    { key: 'today', label: 'Today' },
    { key: 'yesterday', label: 'Yesterday' },
    { key: 'last7', label: 'Last 7 Days' },
    { key: 'last30', label: 'Last 30 Days' },
    { key: 'thisMonth', label: 'This Month' },
    { key: 'previousMonth', label: 'Previous Month' },
    { key: 'lastYear', label: 'Last Year' },
    { key: 'thisYear', label: 'This Year' },
    { key: 'custom', label: 'Custom Range' },
  ];

  private readonly clickListener = (event: MouseEvent): void => {
    if (!this.isOpen) return;
    const target = event.target as Node | null;
    if (target && !this.host.nativeElement.contains(target)) {
      this.zone.run(() => this.cancel());
    }
  };

  private readonly escapeListener = (event: KeyboardEvent): void => {
    if (this.isOpen && event.key === 'Escape') {
      this.zone.run(() => this.cancel());
    }
  };

  constructor(private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.zone.runOutsideAngular(() => {
      document.addEventListener('click', this.clickListener, true);
      document.addEventListener('keydown', this.escapeListener);
    });
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.clickListener, true);
    document.removeEventListener('keydown', this.escapeListener);
  }

  get startDate(): string {
    return this.uiState.filters.startDate ?? '';
  }

  get endDate(): string {
    return this.uiState.filters.endDate ?? '';
  }

  togglePopup(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.syncDraftWithApplied();
    }
  }

  choosePreset(preset: PresetKey): void {
    this.selectedPreset = preset;

    if (preset === 'custom') {
      return;
    }

    const { startDate, endDate } = this.getPresetRange(preset);
    this.draftStartDate = startDate ?? '';
    this.draftEndDate = endDate ?? '';
  }

  onCustomStartDate(value: string): void {
    this.selectedPreset = 'custom';
    this.draftStartDate = value;
  }

  onCustomEndDate(value: string): void {
    this.selectedPreset = 'custom';
    this.draftEndDate = value;
  }

  apply(): void {
    this.uiState.setFilters({
      ...this.uiState.filters,
      startDate: this.draftStartDate || undefined,
      endDate: this.draftEndDate || undefined,
    });
    this.isOpen = false;
  }

  clear(): void {
    this.selectedPreset = 'custom';
    this.draftStartDate = '';
    this.draftEndDate = '';
    this.uiState.setFilters({
      ...this.uiState.filters,
      startDate: undefined,
      endDate: undefined,
    });
    this.isOpen = false;
  }

  cancel(): void {
    this.isOpen = false;
    this.syncDraftWithApplied();
  }

  get triggerLabel(): string {
    if (!this.startDate && !this.endDate) {
      return 'Select date range';
    }

    const preset = this.detectPreset(this.startDate, this.endDate);
    if (preset !== 'custom') {
      return this.presets.find(p => p.key === preset)?.label ?? `${this.startDate} – ${this.endDate}`;
    }

    if (this.startDate && this.endDate) {
      return `${this.startDate} – ${this.endDate}`;
    }

    return this.startDate || this.endDate;
  }

  private syncDraftWithApplied(): void {
    this.draftStartDate = this.startDate;
    this.draftEndDate = this.endDate;
    this.selectedPreset = this.detectPreset(this.startDate, this.endDate);
  }

  private detectPreset(startDate: string, endDate: string): PresetKey {
    if (!startDate || !endDate) {
      return 'custom';
    }

    const presetsToCheck: Array<Exclude<PresetKey, 'custom'>> = [
      'today',
      'yesterday',
      'last7',
      'last30',
      'thisMonth',
      'previousMonth',
      'lastYear',
      'thisYear',
    ];

    for (const preset of presetsToCheck) {
      const range = this.getPresetRange(preset);
      if (range.startDate === startDate && range.endDate === endDate) {
        return preset;
      }
    }

    return 'custom';
  }

  private getPresetRange(preset: Exclude<PresetKey, 'custom'>): PresetRange {
    const today = new Date();
    const current = this.startOfDay(today);

    if (preset === 'today') {
      const day = this.toIsoDate(current);
      return { startDate: day, endDate: day };
    }

    if (preset === 'yesterday') {
      const yesterday = this.addDays(current, -1);
      const day = this.toIsoDate(yesterday);
      return { startDate: day, endDate: day };
    }

    if (preset === 'last7') {
      return {
        startDate: this.toIsoDate(this.addDays(current, -6)),
        endDate: this.toIsoDate(current),
      };
    }

    if (preset === 'last30') {
      return {
        startDate: this.toIsoDate(this.addDays(current, -29)),
        endDate: this.toIsoDate(current),
      };
    }

    if (preset === 'thisMonth') {
      const firstDay = new Date(current.getFullYear(), current.getMonth(), 1);
      return {
        startDate: this.toIsoDate(firstDay),
        endDate: this.toIsoDate(current),
      };
    }

    if (preset === 'previousMonth') {
      const firstDayPrevMonth = new Date(current.getFullYear(), current.getMonth() - 1, 1);
      const lastDayPrevMonth = new Date(current.getFullYear(), current.getMonth(), 0);
      return {
        startDate: this.toIsoDate(firstDayPrevMonth),
        endDate: this.toIsoDate(lastDayPrevMonth),
      };
    }

    if (preset === 'lastYear') {
      const start = new Date(current.getFullYear() - 1, current.getMonth(), current.getDate());
      return {
        startDate: this.toIsoDate(start),
        endDate: this.toIsoDate(current),
      };
    }

    const firstDayOfYear = new Date(current.getFullYear(), 0, 1);
    return {
      startDate: this.toIsoDate(firstDayOfYear),
      endDate: this.toIsoDate(current),
    };
  }

  private startOfDay(value: Date): Date {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }

  private addDays(value: Date, days: number): Date {
    const result = new Date(value);
    result.setDate(result.getDate() + days);
    return result;
  }

  private toIsoDate(value: Date): string {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
