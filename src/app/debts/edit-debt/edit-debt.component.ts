import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LoadingComponent } from '../../shared/loading/loading.component';
import { ErrorAlertComponent } from '../../shared/error-alert/error-alert.component';
import { HttpDebtProviderService } from '../../service/http-debt-provider.service';
import { DEBT_DIRECTION_LABELS, DebtResponse, DebtUpdateRequest } from '../../interface/debt.models';

/**
 * Edits only the descriptive fields of a debt. Amounts change through
 * transactions (payments) so the debt and origin balances stay consistent.
 */
@Component({
  selector: 'app-edit-debt',
  imports: [ReactiveFormsModule, CommonModule, RouterLink, LoadingComponent, ErrorAlertComponent],
  templateUrl: './edit-debt.component.html',
  styleUrl: './edit-debt.component.css'
})
export class EditDebtComponent {

  private readonly formBuilder = inject(FormBuilder)
  httpDebtProvider = inject(HttpDebtProviderService)
  router = inject(Router)
  route = inject(ActivatedRoute)

  isSubmitted = false
  errors: string = ""
  debtId = this.route.snapshot.params['debtId']
  debt: DebtResponse | undefined
  directionLabels = DEBT_DIRECTION_LABELS

  form = this.formBuilder.group({
    person_business: ['', Validators.required],
    description: [''],
    created: [''],
  })

  constructor() {
    this.httpDebtProvider.getDebtById(this.debtId).subscribe({
      next: data => {
        if (data?.body) {
          this.debt = data.body
          this.form.patchValue(data.body)
        }
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }

  editDebt() {

    this.isSubmitted = true

    if (this.form.invalid) return

    const values = this.form.value

    const debt: DebtUpdateRequest = {
      person_business: values.person_business || "",
      description: values.description || "",
      created: values.created || "",
    }

    this.httpDebtProvider.updateDebt(this.debtId, debt).subscribe({
      next: () => {
        this.router.navigate(['DetailDebt', this.debtId])
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }
}
