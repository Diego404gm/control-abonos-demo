import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        <ng-container *ngFor="let item of model; let i = index">
            <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
            <li *ngIf="item.separator" class="menu-separator"></li>
        </ng-container>
    </ul> `
})
export class AppMenu {
    model: MenuItem[] = [];

    constructor(private authService: AuthService, private router: Router) { }

    ngOnInit() {
        this.model = [
            {
                label: 'Eventos',
                icon: 'pi pi-fw pi-briefcase',
                items: [
                    {
                        label: 'Listado de Eventos',
                        icon: 'pi pi-shopping-cart',
                        routerLink: ['/app/events/event-list']
                    },
                    {
                        label: 'Crear Evento',
                        icon: 'pi pi-check-circle',
                        routerLink: ['/app/events/create-event']
                    }
                ]
            },
            {
                label: 'Estudiantes',
                icon: 'pi pi-fw pi-briefcase',
                items: [
                    {
                        label: 'Listado de Estudiantes del Evento',
                        icon: 'pi pi-users',
                        routerLink: ['/app/students/event-student-list']
                    },
                    {
                        label: 'Registrar Estudiante',
                        icon: 'pi pi-fw pi-briefcase',
                        routerLink: ['/app/students/register-student']
                    }
                ]
            },
            // {
            //     label: 'Órdenes y Pagos',
            //     icon: 'pi pi-fw pi-briefcase',
            //     routerLink: ['/billing'],
            //     items: [
            //         {
            //             label: 'Búsqueda Rápida de Orden',
            //             icon: 'pi pi-fw pi-plus-circle',
            //             routerLink: ['/app/orders-and-payments/quick-order-search']
            //         },
                    // {
                    //     label: 'Detalle de Orden',
                    //     icon: 'pi pi-fw pi-clock',
                    //     routerLink: ['/app/orders-and-payments/order-detail']
                    // },
                    // {
                    //     label: 'Registrar Abono',
                    //     icon: 'pi pi-fw pi-clock',
                    //     routerLink: ['/app/orders-and-payments/register-payment']
                    // }
                // ]
            // },
            // {
            //     label: 'Reportes',
            //     icon: 'pi pi-fw pi-briefcase',
            //     routerLink: ['/reports'],
            //     items: [
            //         {
            //             label: 'Reportes',
            //             icon: 'pi pi-fw pi-chart-line',
            //             routerLink: ['/app/reports/reports-general-group']
            //         },                   
            //     ]
            // },
        ];
    }
}
