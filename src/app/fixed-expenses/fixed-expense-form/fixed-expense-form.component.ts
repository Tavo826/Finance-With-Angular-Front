import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LoadingComponent } from '../../shared/loading/loading.component';
import { ErrorAlertComponent } from '../../shared/error-alert/error-alert.component';
import { HttpFixedExpenseProviderService } from '../../service/http-fixed-expense-provider.service';
import { FixedExpenseRequest } from '../../interface/fixed-expense.models';

/**
 * Creates (route AddFixedExpense) or edits (route EditFixedExpense/:fixedExpenseId)
 * a fixed expense. Editing keeps its paid state.
 */
@Component({
  selector: 'app-fixed-expense-form',
  imports: [ReactiveFormsModule, CommonModule, RouterLink, LoadingComponent, ErrorAlertComponent],
  templateUrl: './fixed-expense-form.component.html',
  styleUrl: './fixed-expense-form.component.css'
})
export class FixedExpenseFormComponent {

  private readonly formBuilder = inject(FormBuilder)
  httpFixedExpenseProvider = inject(HttpFixedExpenseProviderService)
  router = inject(Router)
  route = inject(ActivatedRoute)

  isSubmitted = false
  errors: string = ""
  fixedExpenseId: string | undefined = this.route.snapshot.params['fixedExpenseId']
  isLoading = !!this.fixedExpenseId

  form = this.formBuilder.group({
    name: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    due_day: [null as number | null, [Validators.min(1), Validators.max(31)]],
    description: [''],
  })

  constructor() {
    if (this.fixedExpenseId) {
      this.httpFixedExpenseProvider.getFixedExpenseById(this.fixedExpenseId).subscribe({
        next: data => {
          if (data?.body) {
            this.form.patchValue({
              name: data.body.name,
              amount: data.body.amount,
              due_day: data.body.due_day > 0 ? data.body.due_day : null,
              description: data.body.description,
            })
          }
          this.isLoading = false
        },
        error: (error: any) => {
          this.errors = error?.message || 'An unexpected error occurred'
          this.isLoading = false
        }
      })
    }
  }

  get isEdit(): boolean {
    return !!this.fixedExpenseId
  }

  save() {

    this.isSubmitted = true

    if (this.form.invalid) return

    const values = this.form.value

    const expense: FixedExpenseRequest = {
      name: values.name || "",
      amount: Number(values.amount),
      due_day: values.due_day ? Number(values.due_day) : 0,
      description: values.description || "",
    }

    const request = this.fixedExpenseId
      ? this.httpFixedExpenseProvider.updateFixedExpense(this.fixedExpenseId, expense)
      : this.httpFixedExpenseProvider.saveFixedExpense(expense)

    request.subscribe({
      next: () => {
        this.router.navigate(['ViewFixedExpense'])
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }
}
