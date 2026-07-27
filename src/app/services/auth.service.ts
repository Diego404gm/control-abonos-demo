import { Injectable, Injector } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { UserService } from './user.service';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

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
  private apiUrl = `${environment.apiUrl}/users`;

  constructor(
    private http: HttpClient,
    private userService: UserService,
    private injector: Injector,
    private router: Router
  ) { }

  register(data: RegisterData): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  login(data: LoginData): Observable<any> {
    this.limpiarSesionLocal();
    return this.http.post<any>(
      `${this.apiUrl}/autenticate`,
      {
        email: data.correo,
        pwd: data.contraseña
      }
    ).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('refreshToken', response.refreshToken);
      })
    );
  }


  // login(data: LoginData): Observable<LoginResponse> {
  //   this.limpiarSesionLocal();
  //   return this.http.post<LoginResponse>(`${this.apiUrl}/login`, data).pipe(
  //     tap(response => {
  //       localStorage.setItem('token', response.token);
  //       localStorage.setItem('refreshToken', response.refreshToken);

  //       this.userService.setUser({
  //         nombre: response.nombre,
  //         correo: response.correo,
  //         fotoPerfil: response.fotoPerfil
  //       });
  //     })
  //   );
  // }

  refreshToken(): Observable<any> {
    return this.http.post(`${this.apiUrl}/refreshToken`, {
      tokenExpirate: localStorage.getItem('token'),
      refreshToken: localStorage.getItem('refreshToken')
    });
  }

  // refreshToken(): Observable<any> {
  //   const refreshToken = localStorage.getItem('refreshToken');
  //   if (!refreshToken) {
  //     throw new Error('No refresh token available');
  //   }

  //   return this.http.post<any>(`${this.apiUrl}/refresh`, { refreshToken }).pipe(
  //     tap(response => {
  //       localStorage.setItem('token', response.token);
  //       localStorage.setItem('refreshToken', response.refreshToken);
  //     })
  //   );
  // }

  logout(): void {
    this.limpiarSesionLocal();
    this.router.navigate(['/auth/login']);
  }

  // logout(): void {
  //   this.limpiarSesionLocal();

  //   const token = localStorage.getItem('token');
  //   if (token) {
  //     this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
  //       next: (response) => {
  //         console.log('Logout backend exitoso:', response);
  //       },
  //       error: (error) => {
  //         console.warn('No se pudo notificar al backend:', error);
  //       }
  //     });
  //   }

  //   //  Redirigir al login
  //   this.router.navigate(['/auth/login']);
  // }

  forgotPassword(correo: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, { correo });
  }

  resetPassword(dto: { token: string; nuevaClave: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, dto);
  }

  googleLogin(idToken: string): Observable<LoginResponse> {
    this.limpiarSesionLocal();
    return this.http.post<LoginResponse>(`${this.apiUrl}/google-login`, { idToken }).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('refreshToken', response.refreshToken);

        this.userService.setUser({
          nombre: response.nombre,
          correo: response.correo,
          fotoPerfil: response.fotoPerfil
        });
      })
    );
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