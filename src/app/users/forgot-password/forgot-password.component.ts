import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpAuthProviderService } from '../../service/http-auth-provider.service';
import { LoadingComponent } from '../../shared/loading/loading.component';
import { ErrorAlertComponent } from '../../shared/error-alert/error-alert.component';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, LoadingComponent, RouterLink, ErrorAlertComponent],
  templateUrl: './forgot-password.component.html',
  styleUrl: '../login/login.component.css'
})
export class ForgotPasswordComponent {

  private readonly formBuilder = inject(FormBuilder)
  private readonly httpProvider = inject(HttpAuthProviderService)

  isSubmitted: boolean = false
  isLoading: boolean = false
  isSent: boolean = false
  errors: string = ""

  form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  })

  sendLink() {

    this.isSubmitted = true

    if (this.form.invalid) return

    this.isLoading = true
    this.errors = ""

    this.httpProvider.forgotPassword(this.form.getRawValue()).subscribe({
      next: () => {
        this.isLoading = false
        this.isSent = true
      },
      error: err => {
        this.errors = err?.message || 'An unexpected error occurred'
        this.isLoading = false
      }
    })
  }
}
