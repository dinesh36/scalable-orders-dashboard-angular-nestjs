import { ResolveFn, Routes } from '@angular/router';
import { LayoutComponent } from './features/layout/layout/layout.component';
import { OrdersPageComponent } from './features/orders/orders-page/orders-page.component';
import { timer } from 'rxjs';

const ordersRouteDelayResolver: ResolveFn<number> = () => timer(2500);

export const routes: Routes = [
    {
        path: '',
        component: LayoutComponent,
                children: [
                    {
                        path: '',
                        component: OrdersPageComponent,
                        resolve: {
                            routeDelay: ordersRouteDelayResolver,
                        },
                    },
                ],
    },
];
