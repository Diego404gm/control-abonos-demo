import { Routes } from "@angular/router";
import { authGuard } from '../../guards/auth.guard';
import { EventStudentListComponent } from "./event-student-list/event-student-list.component";
import { RegisterStudentComponent } from "./register-student/register-student.component";

export default [
    {
        path: '',  
        data: { breadcrumb: 'Estudiantes' },  
        children: [  
            {
                path: 'event-student-list/:eventId',  
                data: { breadcrumb: 'Listado de Estudiantes' },
                component: EventStudentListComponent,
                // canActivate: [authGuard]
            },
            {
                path: 'event-student-list',  
                data: { breadcrumb: 'Listado de Estudiantes' },
                component: EventStudentListComponent,
                // canActivate: [authGuard]
            },
            {
                path: 'register-student/:eventId/:studentId',  
                data: { breadcrumb: 'Editar Estudiante' },
                component: RegisterStudentComponent,
                // canActivate: [authGuard]
            },
            {
                path: 'register-student',  
                data: { breadcrumb: 'Registro de Estudiantes' },
                component: RegisterStudentComponent,
                // canActivate: [authGuard]
            }
        ]  
    }
] as Routes;