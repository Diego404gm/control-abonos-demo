import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';

export interface User {
  nombre: string;
  correo: string;
  fotoPerfil?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'https://localhost:7040/api/auth';
  private baseUrl = 'https://localhost:7040'; 

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user.fotoPerfil && !user.fotoPerfil.startsWith('http')) {
        user.fotoPerfil = `${this.baseUrl}${user.fotoPerfil}`;
      }
      this.currentUserSubject.next(user);
    }
  }
  setUser(user: User) {
    if (user.fotoPerfil && !user.fotoPerfil.startsWith('http')) {
      user.fotoPerfil = `${this.baseUrl}${user.fotoPerfil}`;
    }
    
    localStorage.setItem('user', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  getUser(): User | null {
    return this.currentUserSubject.value;
  }

  updateUser(updatedData: Partial<User>): void {
    const currentUser = this.currentUserSubject.value;
    if (currentUser) {
      const newUser = { ...currentUser, ...updatedData };
      localStorage.setItem('user', JSON.stringify(newUser));
      this.currentUserSubject.next(newUser);
    }
  }

  subirFotoPerfil(file: File): Observable<{ urlFotoPerfil: string }> {
    const formData = new FormData();
    formData.append('foto', file);

    return this.http.post<{ urlFotoPerfil: string }>(`${this.apiUrl}/subir-foto-perfil`, formData)
      .pipe(
        tap(response => {
          const fullImageUrl = response.urlFotoPerfil.startsWith('http') 
            ? response.urlFotoPerfil 
            : `https://localhost:7040${response.urlFotoPerfil}`;
          
          this.updateUser({ fotoPerfil: fullImageUrl });
        })
      );
  }

  eliminarFotoPerfil(): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/eliminar-foto-perfil`)
      .pipe(
        tap(() => {
          this.updateUser({ fotoPerfil: undefined });
        })
      );
  }

  clearUser(): void {
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
  }
}