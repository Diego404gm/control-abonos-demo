import { Injectable, Injector } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { UserService } from './user.service';
import { Router } from '@angular/router';

export interface RegisterData {
  nombre: string;
  apellidos: string;
  correo: string;
  contraseña: string;
}

export interface LoginData {
  correo: string;
  contraseña: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  nombre: string;
  correo: string;
  fotoPerfil?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(
    private userService: UserService,
    private injector: Injector,
    private router: Router
  ) { }

  register(data: RegisterData): Observable<any> {
    return of({
      success: true,
      message: 'Usuario registrado correctamente (Demo)'
    });
  }

  login(data: LoginData): Observable<LoginResponse> {

  this.limpiarSesionLocal();

  if (
    data.correo !== 'demo@demo.com' ||
    data.contraseña !== '123456'
  ) {
    return throwError(() => ({
      error: {
        result: 'Correo o contraseña incorrectos'
      }
    }));
  }


  const usuario: LoginResponse = {
    token: 'demo-token',
    refreshToken: 'demo-refresh-token',
    nombre: 'Usuario Demo',
    correo: 'demo@demo.com',
    fotoPerfil: ''
  };


  localStorage.setItem('token', usuario.token);
  localStorage.setItem('refreshToken', usuario.refreshToken);


  this.userService.setUser({
    nombre: usuario.nombre,
    correo: usuario.correo,
    fotoPerfil: usuario.fotoPerfil
  });


  return of(usuario);
}

  refreshToken(): Observable<any> {
    return of({
      token: localStorage.getItem('token'),
      refreshToken: localStorage.getItem('refreshToken')
    });
  }

  logout(): void {
    this.limpiarSesionLocal();
    this.router.navigate(['/auth/login']);
  }

  forgotPassword(correo: string): Observable<any> {
    return of({
      success: true,
      message: 'En la versión demo no se envían correos.'
    });
  }

  resetPassword(dto: { token: string; nuevaClave: string }): Observable<any> {
    return of({
      success: true,
      message: 'Contraseña restablecida (Demo)'
    });
  }

  googleLogin(idToken: string): Observable<LoginResponse> {

    this.limpiarSesionLocal();

    const usuario: LoginResponse = {
      token: 'demo-google-token',
      refreshToken: 'demo-google-refresh',
      nombre: 'Usuario Google Demo',
      correo: 'google.demo@gmail.com',
      fotoPerfil: ''
    };

    localStorage.setItem('token', usuario.token);
    localStorage.setItem('refreshToken', usuario.refreshToken);

    this.userService.setUser({
      nombre: usuario.nombre,
      correo: usuario.correo,
      fotoPerfil: usuario.fotoPerfil
    });

    return of(usuario);
  }

  limpiarSesionLocal(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    this.userService.clearUser();
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}