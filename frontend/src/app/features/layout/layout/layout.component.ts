import { Component } from '@angular/core';
import { LayoutFooterComponent } from '../footer/layout-footer.component';
import { LayoutHeaderComponent } from '../header/layout-header.component';
import { LayoutMainComponent } from '../main/layout-main.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [LayoutHeaderComponent, LayoutMainComponent, LayoutFooterComponent],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
})
export class LayoutComponent {}
