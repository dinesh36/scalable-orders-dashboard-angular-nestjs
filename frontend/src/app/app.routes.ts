import { Routes } from '@angular/router';
import { LayoutComponent } from './features/layout/layout/layout.component';
import { OrdersPageComponent } from './features/orders/orders-page/orders-page.component';


export const routes: Routes = [
    {
        path: '',
        component: LayoutComponent,
                children: [
                    {
                        path: '',
                        component: OrdersPageComponent
                    },
                ],
    },
];
