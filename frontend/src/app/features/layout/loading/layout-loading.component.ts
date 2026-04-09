import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-layout-loading',
  standalone: true,
  templateUrl: './layout-loading.component.html',
  styleUrl: './layout-loading.component.scss',
})
export class LayoutLoadingComponent {
  @Input() height: number | string | null | undefined = 400;

  get containerHeight(): string {
    if (typeof this.height === 'number') {
      return `${this.height}px`;
    }

    if (typeof this.height === 'string' && this.height.trim().length > 0) {
      return this.height;
    }

    return '400px';
  }
}
