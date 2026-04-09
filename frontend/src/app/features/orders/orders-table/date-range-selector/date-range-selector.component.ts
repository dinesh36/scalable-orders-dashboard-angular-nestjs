import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';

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
  | 'custom';

@Component({
  selector: 'app-date-range-selector',
  standalone: true,
  templateUrl: './date-range-selector.component.html',
  styleUrl: './date-range-selector.component.scss',
})
export class DateRangeSelectorComponent implements OnChanges {
  @Input() startDate = '';
  @Input() endDate = '';
  @Output() applyRange = new EventEmitter<DateRangeSelection>();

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
    { key: 'custom', label: 'Custom Range' },
  ];

  constructor(private readonly host: ElementRef<HTMLElement>) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['startDate'] || changes['endDate']) {
      this.selectedPreset = this.detectPreset(this.startDate, this.endDate);
      if (!this.isOpen) {
        this.draftStartDate = this.startDate;
        this.draftEndDate = this.endDate;
      }
    }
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
    this.startDate = this.draftStartDate;
    this.endDate = this.draftEndDate;
    this.applyRange.emit({
      startDate: this.startDate || undefined,
      endDate: this.endDate || undefined,
    });
    this.isOpen = false;
  }

  clear(): void {
    this.selectedPreset = 'custom';
    this.startDate = '';
    this.endDate = '';
    this.draftStartDate = '';
    this.draftEndDate = '';
    this.applyRange.emit({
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

    if (this.startDate && this.endDate) {
      return `${this.startDate} - ${this.endDate}`;
    }

    return this.startDate || this.endDate;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen) {
      return;
    }

    const target = event.target as Node | null;
    if (target && !this.host.nativeElement.contains(target)) {
      this.cancel();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen) {
      this.cancel();
    }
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

    const firstDayPrevMonth = new Date(current.getFullYear(), current.getMonth() - 1, 1);
    const lastDayPrevMonth = new Date(current.getFullYear(), current.getMonth(), 0);
    return {
      startDate: this.toIsoDate(firstDayPrevMonth),
      endDate: this.toIsoDate(lastDayPrevMonth),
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
