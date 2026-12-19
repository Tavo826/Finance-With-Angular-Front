import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { LoadingComponent } from '../../shared/loading/loading.component';
import { ErrorAlertComponent } from '../../shared/error-alert/error-alert.component';
import { HttpDebtProviderService } from '../../service/http-debt-provider.service';
import { HttpTransactionProviderService } from '../../service/http-transaction-provider.service';
import {
  DEBT_DIRECTION_LABELS,
  DEBT_STATUS_LABELS,
  DEBT_SUBJECT_INCREASE,
  DEBT_SUBJECT_OPENING,
  DEBT_SUBJECT_PAYMENT,
  DebtResponse
} from '../../interface/debt.models';
import { TransactionResponse } from '../../interface/transaction.models';

@Component({
  selector: 'app-detail-debt',
  imports: [CommonModule, RouterLink, SweetAlert2Module, LoadingComponent, ErrorAlertComponent],
  templateUrl: './detail-debt.component.html',
  styleUrl: './detail-debt.component.css'
})
export class DetailDebtComponent {

  route = inject(ActivatedRoute)
  httpDebtProvider = inject(HttpDebtProviderService)
  httpTransactionProvider = inject(HttpTransactionProviderService)

  debtId = this.route.snapshot.params['debtId']
  debt: DebtResponse | undefined
  transactions: TransactionResponse[] = []
  errors: string = ""

  directionLabels = DEBT_DIRECTION_LABELS
  statusLabels = DEBT_STATUS_LABELS
  openingSubject = DEBT_SUBJECT_OPENING
  increaseSubject = DEBT_SUBJECT_INCREASE

  constructor() {
    this.loadDebt()
  }

  get paidAmount(): number {
    return this.sumBySubject(DEBT_SUBJECT_PAYMENT)
  }

  get increasedAmount(): number {
    return this.sumBySubject(DEBT_SUBJECT_INCREASE)
  }

  private sumBySubject(subject: string): number {
    return this.transactions
      .filter(transaction => transaction.subject === subject)
      .reduce((sum, transaction) => sum + transaction.amount, 0)
  }

  loadDebt() {

    this.httpDebtProvider.getDebtById(this.debtId).subscribe({
      next: data => {
        this.debt = data?.body
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })

    this.httpDebtProvider.getDebtTransactions(this.debtId).subscribe({
      next: data => {
        this.transactions = data?.body ?? []
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }

  /**
   * Deleting a payment gives its amount back to the debt and deleting an increase
   * takes it away (both revert the origin).
   */
  deleteMovement(transaction: TransactionResponse) {

    this.httpTransactionProvider.deleteTransaction(transaction._id).subscribe({
      next: () => {
        this.loadDebt()
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }
}
