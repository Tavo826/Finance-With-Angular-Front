import { Component, inject } from '@angular/core';
import { ApiTransactionResponse, TransactionResponse } from '../../interface/transaction.models';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpTransactionProviderService } from '../../service/http-transaction-provider.service';
import { CommonModule } from '@angular/common';
import { LoadingComponent } from "../../shared/loading/loading.component";
import { ErrorAlertComponent } from '../../shared/error-alert/error-alert.component';
import { HttpDebtProviderService } from '../../service/http-debt-provider.service';
import { DEBT_DIRECTION_LABELS, DebtResponse } from '../../interface/debt.models';
import { transactionTypeLabel } from '../../interface/transaction-types';

@Component({
  selector: 'app-view-transaction',
  imports: [CommonModule, RouterLink, LoadingComponent, ErrorAlertComponent],
  templateUrl: './view-transaction.component.html',
  styleUrl: './view-transaction.component.css'
})
export class ViewTransactionComponent {

  route = inject(ActivatedRoute)
  httpProvider = inject(HttpTransactionProviderService)
  httpDebtProvider = inject(HttpDebtProviderService)

  transactionDetail: TransactionResponse | undefined
  debt: DebtResponse | undefined
  transactionId = this.route.snapshot.params['transactionId']
  errors: string = ""
  typeLabel = transactionTypeLabel
  directionLabels = DEBT_DIRECTION_LABELS

  constructor() {

    this.getTransactionDetailById()
  }

  getTransactionDetailById() {
    this.httpProvider.getTransactionById(this.transactionId).subscribe({
      next: (data: ApiTransactionResponse) => {
        if (data != null && data.body != null) {
          this.transactionDetail = data.body

          if (data.body.debt_id) {
            this.httpDebtProvider.getDebtById(data.body.debt_id).subscribe({
              next: debt => { this.debt = debt?.body },
              error: (error: any) => {
                this.errors = error?.message || 'An unexpected error occurred'
              }
            })
          }
        }
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }
}
