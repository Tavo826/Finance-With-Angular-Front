import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ErrorAlertComponent } from '../../shared/error-alert/error-alert.component';
import { AuthService } from '../../shared/auth/auth.service';
import { HttpDebtProviderService } from '../../service/http-debt-provider.service';
import { HttpOriginProviderService } from '../../service/http-origin-provider.service';
import { OriginResponse } from '../../interface/origin.models';
import { DebtDirection, DebtRequest } from '../../interface/debt.models';

@Component({
  selector: 'app-add-debt',
  imports: [ReactiveFormsModule, RouterLink, CommonModule, ErrorAlertComponent],
  templateUrl: './add-debt.component.html',
  styleUrl: './add-debt.component.css'
})
export class AddDebtComponent {

  private readonly formBuilder = inject(FormBuilder)
  httpDebtProvider = inject(HttpDebtProviderService)
  httpOriginProvider = inject(HttpOriginProviderService)
  router = inject(Router)
  authService = inject(AuthService)

  isSubmitted: boolean = false
  errors: string = ""
  originList: OriginResponse[] = []

  directions: { value: DebtDirection, label: string }[] = [
    { value: "Lent", label: "Presté dinero (me deben)" },
    { value: "Borrowed", label: "Me prestaron dinero (debo)" },
  ]

  form = this.formBuilder.group({
    direction: ['', Validators.required],
    person_business: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    description: [''],
    origin_id: [''],
    created: ['', Validators.required],
  })

  constructor() {
    this.httpOriginProvider.getAllOriginByUserId().subscribe({
      next: data => {
        this.originList = data?.body ?? []
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }

  addDebt() {
    this.isSubmitted = true

    if (this.form.invalid) return

    const values = this.form.value

    const debt: DebtRequest = {
      user_id: this.authService.getCurrentUserValue()?._id!,
      direction: values.direction as DebtDirection,
      person_business: values.person_business || "",
      amount: Number(values.amount),
      description: values.description || "",
      origin_id: values.origin_id || "",
      created: values.created || "",
    }

    this.httpDebtProvider.saveDebt(debt).subscribe({
      next: () => {
        this.router.navigate(['ViewDebt'])
      },
      error: err => {
        this.errors = err?.message || 'An unexpected error occurred'
      }
    })
  }
}
