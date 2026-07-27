import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Dashboard } from './app/pages/dashboard/dashboard.component';
import { Landing } from './app/pages/landing/landing';
import { Notfound } from './app/pages/notfound/notfound';
import { Login } from './app/pages/auth/login/login.component';
import { authGuard } from './app/guards/auth.guard';
import { loginGuard } from './app/guards/login.guard';
export const appRoutes: Routes = [
    {
        path: '',
        component: Login,
        canActivate: [loginGuard]
    },
    {
        path: 'app',
        component: AppLayout,
        canMatch: [authGuard],
        children: [
            { path: 'dashboard', component: Dashboard },
            { path: 'events', loadChildren: () => import('./app/pages/events/events.routes') },
            { path: 'students', loadChildren: () => import('./app/pages/students/students.routes') },
            { path: 'orders-and-payments', loadChildren: () => import('./app/pages/orders-and-payments/orders-and-payments.routes') },
            { path: 'reports', loadChildren: () => import('./app/pages/reports/reports.routes') },           
        ],
        
    },
    { path: 'landing', component: Landing },
    { path: 'notfound', component: Notfound },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    { path: '**', redirectTo: '/notfound' }
];
