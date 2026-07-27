import { Routes } from '@angular/router';
import { Access } from './access';
import { Error } from './error';
import { Login } from './login/login.component';
import { loginGuard } from '../../guards/login.guard'; 
export default [
    { path: 'access', component: Access },
    { path: 'error', component: Error },
    { path: 'login', component: Login, canActivate: [loginGuard] },
] as Routes;
