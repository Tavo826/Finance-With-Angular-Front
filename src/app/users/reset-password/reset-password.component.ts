import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { HttpAuthProviderService } from '../../service/http-auth-provider.service';
import { AuthService } from '../../shared/auth/auth.service';
import { LoadingComponent } from '../../shared/loading/loading.component';
import { ErrorAlertComponent } from '../../shared/error-alert/error-alert.component';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, LoadingComponent, RouterLink, ErrorAlertComponent],
  templateUrl: './reset-password.component.html',
  styleUrl: '../login/login.component.css'
})
export class ResetPasswordComponent {

  private readonly formBuilder = inject(FormBuilder)
  private readonly httpProvider = inject(HttpAuthProviderService)
  private readonly authService = inject(AuthService)

  readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token') ?? ""

  isSubmitted: boolean = false
  isLoading: boolean = false
  errors: string = ""

  form = this.formBuilder.nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(72)]],
    confirmPassword: ['', Validators.required],
  }, {
    validators: passwordsMatch
  })

  resetPassword() {

    this.isSubmitted = true

    if (this.form.invalid) return

    this.isLoading = true
    this.errors = ""

    const password = this.form.controls.password.value
    this.httpProvider.resetPassword({ token: this.token, password }).subscribe({
      next: () => {
        this.isLoading = false
        Swal.fire({
          title: 'Password updated!',
          text: 'Log in with your new password.',
          icon: 'success',
          confirmButtonColor: '#28a745',
        })
        // clears any session open in this browser and goes to Login
        this.authService.logout()
      },
      error: err => {
        this.errors = err?.message || 'An unexpected error occurred'
        this.isLoading = false
      }
    })
  }
}

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  return group.get('password')?.value === group.get('confirmPassword')?.value ? null : { passwordMismatch: true }
}
