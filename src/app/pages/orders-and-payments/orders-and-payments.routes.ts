import { Routes } from "@angular/router";
import { authGuard } from '../../guards/auth.guard';
import { QuickOrderSearchComponent } from "./quick-order-search/quick-order-search.component";
import { OrderDetailComponent } from "./order-detail/order-detail.component";
import { RegisterPaymentComponent } from "./register-payment/register-payment.component";
export default [
    {
        path: '',
        data: { breadcrumb: 'Estudiantes' },
        children: [
            {
                path: 'quick-order-search',
                data: { breadcrumb: 'Búsqueda Rápida de Orden' },
                component: QuickOrderSearchComponent,
                // canActivate: [authGuard]
            },
            {
                path: 'order-detail/:orderId',
                data: { breadcrumb: 'Detalle de Orden' },
                component: OrderDetailComponent,
            },
            {
                path: 'register-payment/:orderId',
                data: { breadcrumb: 'Registrar Abono' },
                component: RegisterPaymentComponent,
            }
        ]
    }
    /* { path: '**', redirectTo: '/notfound' } */
] as Routes;