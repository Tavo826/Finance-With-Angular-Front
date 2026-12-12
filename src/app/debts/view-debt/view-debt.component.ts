import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { LoadingComponent } from '../../shared/loading/loading.component';
import { ErrorAlertComponent } from '../../shared/error-alert/error-alert.component';
import { HttpDebtProviderService } from '../../service/http-debt-provider.service';
import { DEBT_DIRECTION_LABELS, DEBT_STATUS_LABELS, DebtResponse, DebtStatus } from '../../interface/debt.models';

@Component({
  selector: 'app-view-debt',
  imports: [RouterLink, CommonModule, SweetAlert2Module, LoadingComponent, FormsModule, ErrorAlertComponent],
  templateUrl: './view-debt.component.html',
  styleUrl: './view-debt.component.css'
})
export class ViewDebtComponent {

  isLoading: boolean = true
  errors: string = ""
  debtList: DebtResponse[] = []
  selectedStatus: DebtStatus | "" = "Active"

  /** Pending totals of the active debts, independent of the status filter. */
  totalOwedToMe = 0
  totalIOwe = 0

  directionLabels = DEBT_DIRECTION_LABELS
  statusLabels = DEBT_STATUS_LABELS

  router = inject(Router)
  httpDebtProvider = inject(HttpDebtProviderService)

  constructor() {
    this.loadTotals()
    this.getAllDebt()
  }

  getAllDebt() {

    this.isLoading = true

    this.httpDebtProvider.getAllDebtByUserId(this.selectedStatus || undefined).subscribe({
      next: data => {
        this.debtList = data?.body ?? []
        this.isLoading = false
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
        this.isLoading = false
      }
    })
  }

  loadTotals() {

    this.httpDebtProvider.getAllDebtByUserId("Active").subscribe({
      next: data => {
        const debts = data?.body ?? []
        this.totalOwedToMe = debts.filter(d => d.direction === "Lent").reduce((sum, d) => sum + d.balance, 0)
        this.totalIOwe = debts.filter(d => d.direction === "Borrowed").reduce((sum, d) => sum + d.balance, 0)
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }

  AddDebt() {
    this.router.navigate(['AddDebt'])
  }

  deleteDebt(debt: DebtResponse) {

    this.httpDebtProvider.deleteDebt(debt._id).subscribe({
      next: () => {
        this.loadTotals()
        this.getAllDebt()
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }
}
