import { Routes } from '@angular/router';
import { authGuard } from '../../guards/auth.guard';
import { ReportsGeneralGroupComponent } from './reports-general-group/reports-general-group.component';

export default [
    {
        path: '',
        data: { breadcrumb: 'Reportes' },
        children: [
            {
                path: 'reports-general-group',
                data: { breadcrumb: 'Reportes' },
                component: ReportsGeneralGroupComponent,
                // canActivate: [authGuard]
            },
        ]
    }
    /* { path: '**', redirectTo: '/notfound' } */
] as Routes;
