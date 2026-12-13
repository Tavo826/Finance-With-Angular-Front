import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { LoadingComponent } from '../../shared/loading/loading.component';
import { ErrorAlertComponent } from '../../shared/error-alert/error-alert.component';
import { HttpFixedExpenseProviderService } from '../../service/http-fixed-expense-provider.service';
import { FixedExpenseResponse } from '../../interface/fixed-expense.models';

/**
 * Checklist of the fixed expenses. Checking an expense only saves its paid state:
 * it does not create transactions nor move origins. "Reiniciar" unchecks them all.
 */
@Component({
  selector: 'app-view-fixed-expense',
  imports: [RouterLink, CommonModule, SweetAlert2Module, LoadingComponent, FormsModule, ErrorAlertComponent],
  templateUrl: './view-fixed-expense.component.html',
  styleUrl: './view-fixed-expense.component.css'
})
export class ViewFixedExpenseComponent {

  isLoading: boolean = true
  errors: string = ""
  expenseList: FixedExpenseResponse[] = []
  isResetting = false
  /** Ids whose paid status is being saved (their checkbox is disabled meanwhile). */
  saving = new Set<string>()

  router = inject(Router)
  httpFixedExpenseProvider = inject(HttpFixedExpenseProviderService)

  constructor() {
    this.getAllFixedExpenses()
  }

  get total(): number {
    return this.expenseList.reduce((sum, e) => sum + e.amount, 0)
  }

  get totalPaid(): number {
    return this.expenseList.filter(e => e.paid).reduce((sum, e) => sum + e.amount, 0)
  }

  get totalPending(): number {
    return this.total - this.totalPaid
  }

  get paidCount(): number {
    return this.expenseList.filter(e => e.paid).length
  }

  get progress(): number {
    return this.total > 0 ? Math.round(this.totalPaid / this.total * 100) : 0
  }

  /** Unpaid expense whose due day already passed this month. */
  isOverdue(expense: FixedExpenseResponse): boolean {
    return !expense.paid && expense.due_day > 0 && expense.due_day < new Date().getDate()
  }

  getAllFixedExpenses() {

    this.isLoading = true

    this.httpFixedExpenseProvider.getAllFixedExpenses().subscribe({
      next: data => {
        this.expenseList = data?.body ?? []
        this.isLoading = false
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
        this.isLoading = false
      }
    })
  }

  togglePaid(expense: FixedExpenseResponse) {

    const paid = !expense.paid
    expense.paid = paid
    this.saving.add(expense._id)

    this.httpFixedExpenseProvider.setPaid(expense._id, { paid }).subscribe({
      next: () => {
        this.saving.delete(expense._id)
      },
      error: (error: any) => {
        expense.paid = !paid
        this.saving.delete(expense._id)
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }

  /** Unchecks every expense, e.g. at the start of a new month. */
  resetChecklist() {

    this.isResetting = true

    this.httpFixedExpenseProvider.resetPaid().subscribe({
      next: () => {
        this.isResetting = false
        this.expenseList.forEach(e => e.paid = false)
      },
      error: (error: any) => {
        this.isResetting = false
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }

  AddFixedExpense() {
    this.router.navigate(['AddFixedExpense'])
  }

  deleteFixedExpense(expense: FixedExpenseResponse) {

    this.httpFixedExpenseProvider.deleteFixedExpense(expense._id).subscribe({
      next: () => {
        this.getAllFixedExpenses()
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }
}
