import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-layout-error',
  standalone: true,
  templateUrl: './layout-error.component.html',
  styleUrl: './layout-error.component.scss',
})
export class LayoutErrorComponent {
  @Input() message = 'Something went wrong.';
}
