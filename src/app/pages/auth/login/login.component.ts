import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { RippleModule } from 'primeng/ripple';
import { AppFloatingConfigurator } from '../../../layout/component/app.floatingconfigurator';
import { AuthService } from '../../../services/auth.service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
// import Swal from 'sweetalert2';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ButtonModule,
    CheckboxModule,
    InputTextModule,
    PasswordModule,
    FormsModule,
    RouterModule,
    RippleModule,
    AppFloatingConfigurator,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './login.component.html',
})
export class Login {
  email: string = '';
  password: string = '';
  checked: boolean = false;
  loading: boolean = false;
  constructor(
    private authService: AuthService,
    private router: Router,
    private messageService: MessageService
  ) { }

  onLogin(): void {
    if (!this.email || !this.email.trim()) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'El correo es obligatorio' });
      return;
    }

    if (!this.password || !this.password.trim()) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'La contraseña es obligatoria' });
      return;
    }

    this.loading = true;

    this.authService.login({ correo: this.email, contraseña: this.password }).subscribe({
      next: (user) => {
        this.loading = false;
        localStorage.setItem('user', JSON.stringify(user));
        this.router.navigate(['/app/events/event-list']);
      },
      error: (err) => {
        this.loading = false;
        const detail = err?.error?.result ?? 'Correo o contraseña incorrectos';
        this.messageService.add({ severity: 'error', summary: 'Error', detail });
      }
    });
  }


onForgotPassword() {
  if (!this.email) {
    // Swal.fire('Atención', 'Por favor ingresa tu correo primero', 'warning');
    return;
  }

  this.authService.forgotPassword(this.email).subscribe({
    next: () => {
      // Swal.fire(
      //   'Correo enviado',
      //   'Revisa tu bandeja de entrada para continuar con el restablecimiento.',
      //   'success'
      // );
    },
    error: (err) => {
      console.error('Error forgotPassword:', err);
      // Swal.fire('Error', 'No se pudo enviar el correo de recuperación', 'error');
    }
  });
}
}