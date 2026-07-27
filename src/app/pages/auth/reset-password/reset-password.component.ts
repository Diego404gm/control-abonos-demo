import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, AbstractControl, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';


export enum ComponentState {
  FORM = 'form',
  SUCCESS = 'success',
  TOKEN_INVALID = 'token_invalid'
}

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
})
export class ResetPasswordComponent implements OnInit {
  token!: string;
  form!: FormGroup;
  passwordReset = false;
  isSubmitting = false;
  

  currentState: ComponentState = ComponentState.FORM;
  ComponentState = ComponentState; 
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';

    if (!this.token) {
      this.currentState = ComponentState.TOKEN_INVALID;
      this.errorMessage = 'Enlace de restablecimiento inválido';
      return;
    }

    this.form = this.fb.group({
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
      ]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordsMatch });
  }

  passwordsMatch(group: AbstractControl) {
    const pass = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass === confirm ? null : { passwordMismatch: true };
  }

  onSubmit() {
    if (this.form.invalid) return;

    this.isSubmitting = true;

    const dto = {
      Token: this.token,
      NewPassword: this.form.value.password
    };

    this.http.post('https://localhost:7040/api/auth/reset-password', dto)
      .subscribe({
        next: () => {
          this.currentState = ComponentState.SUCCESS;
          this.passwordReset = true; 
          this.isSubmitting = false;
        },
        error: err => {
          this.isSubmitting = false;
          console.error('Reset password error:', err);
          
          this.currentState = ComponentState.TOKEN_INVALID;
          
          if (err.status === 400) {
            this.errorMessage = 'Este enlace ya fue utilizado o ha expirado. Cada enlace solo puede usarse una vez por seguridad.';
          } else if (err.status === 404) {
            this.errorMessage = 'Enlace de restablecimiento inválido.';
          } else {
            this.errorMessage = 'Error al restablecer contraseña. Por favor, solicita un nuevo enlace.';
          }
        }
      });
  }

  goToLogin() {
    this.router.navigate(['']); 
  }

}