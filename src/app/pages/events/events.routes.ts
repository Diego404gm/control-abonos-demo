import { Routes } from "@angular/router";
import { authGuard } from '../../guards/auth.guard';
import { CreateEventComponent } from "./create-event/create-event.component";
import { EventListComponent } from "./event-list/event-list.component";

export default [
    {
        path: '',
        data: { breadcrumb: 'Eventos' },
        children: [
            {
                path: 'event-list',
                data: { breadcrumb: 'Listado de Eventos' },
                component: EventListComponent,
                // // canActivate: [authGuard]
            },
            {
                path: 'create-event',
                data: { breadcrumb: 'Crear Evento' },
                component: CreateEventComponent,
                // // canActivate: [authGuard]
            },
            {
                path: 'create-event/:id', 
                data: { breadcrumb: 'Editar Evento' },
                component: CreateEventComponent,
            }
        ]
    }
    /* { path: '**', redirectTo: '/notfound' } */
] as Routes;