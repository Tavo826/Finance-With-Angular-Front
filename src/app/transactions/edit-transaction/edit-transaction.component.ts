import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpTransactionProviderService } from '../../service/http-transaction-provider.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiTransactionResponse, TransactionRequest } from '../../interface/transaction.models';
import { CommonModule } from '@angular/common';
import { LoadingComponent } from "../../shared/loading/loading.component";
import { ErrorAlertComponent } from '../../shared/error-alert/error-alert.component';
import { AuthService } from '../../shared/auth/auth.service';
import { OriginResponse } from '../../interface/origin.models';
import { HttpOriginProviderService } from '../../service/http-origin-provider.service';
import { HttpDebtProviderService } from '../../service/http-debt-provider.service';
import { DEBT_DIRECTION_LABELS, DEBT_SUBJECT_INCREASE, DEBT_SUBJECT_PAYMENT, DebtResponse } from '../../interface/debt.models';
import { TRANSACTION_TYPES } from '../../interface/transaction-types';

@Component({
  selector: 'app-edit-transaction',
  imports: [ReactiveFormsModule, CommonModule, RouterLink, LoadingComponent, ErrorAlertComponent],
  templateUrl: './edit-transaction.component.html',
  styleUrl: './edit-transaction.component.css'
})
export class EditTransactionComponent {

  private readonly formBuilder = inject(FormBuilder)
  httpTransactionProvider = inject(HttpTransactionProviderService)
  httpOriginProvider = inject(HttpOriginProviderService)
  httpDebtProvider = inject(HttpDebtProviderService)
  router = inject(Router)
  route = inject(ActivatedRoute)
  authService = inject(AuthService)

  isSubmitted = false
  isLoaded = false
  errors: string = ""
  transactionId = this.route.snapshot.params['transactionId']
  originList: OriginResponse[] = []

  /** Debt of the transaction, when it is a debt transaction (opening, payment or increase). */
  debt: DebtResponse | undefined
  private originalAmount = 0

  /** A debt transaction keeps its type and debt; other transactions cannot become debt payments here. */
  transactionTypes = TRANSACTION_TYPES.filter(type => type.code !== 'Debt')
  directionLabels = DEBT_DIRECTION_LABELS
  inputTransactionSubjects: string[] = ["Salario", "Pago", "Regalo", "Inversión"]
  outputTransactionSubjects: string[] = ["Comida", "Transporte", "Compras", "Facturas", "Entretenimiento", "Salud", "Educación", "Viajes", "Otros"]
  interchangeTransactionSubjects: string[] = ["Inversión", "Retiro", "Ahorro"]
  outputTransactionCategories: string[] = ["Urgente e importante (Periódico)", "Importante pero no urgente (Periódico)", "Urgente pero no importante (No periódico)", "Ni urgente ni importante"]
  outputTransactionCategoryInfo: { title: string, colorClass: string, description: string, examples: string[] }[] = [
    {
      title: "Urgente e importante (Periódico)",
      colorClass: "danger",
      description: "Gastos recurrentes que no se pueden posponer y son esenciales para tu estabilidad.",
      examples: ["Renta o hipoteca", "Servicios (luz, agua, gas, internet)", "Mercado", "Seguro médico", "Transporte"]
    },
    {
      title: "Importante pero no urgente (Periódico)",
      colorClass: "warning",
      description: "Gastos recurrentes que aportan a tu bienestar a largo plazo, pero tienen flexibilidad en el tiempo.",
      examples: ["Corte de cabello", "Membresía de gimnasio", "Cursos o educación", "Fondo de emergencia", "Gasolina"]
    },
    {
      title: "Urgente pero no importante (No periódico)",
      colorClass: "info",
      description: "Gastos puntuales que requieren atención inmediata, pero que no aportan mucho valor a largo plazo.",
      examples: ["Reparación urgente del carro", "Reposición de un objeto perdido", "Envío exprés", "Multa o cargo por atraso"]
    },
    {
      title: "Ni urgente ni importante",
      colorClass: "secondary",
      description: "Gastos discrecionales que podrías eliminar sin mayor impacto en tu vida.",
      examples: ["Compras por impulso", "Comida a domicilio extra", "Suscripciones sin usar", "Compras de lujo no planeadas"]
    }
  ]

  form = this.formBuilder.group({
    amount: [0, Validators.min(0.01)],
    type: [''],
    subject: [''],
    output_category: [''],
    person_business: [''],
    description: [''],
    origin_id: [''],
    destination_id: [''],
    debt_id: [''],
    created: [''],
    created_at: [''],
    updated_at: [''],
  });

  constructor() {
    this.getOriginsByUserId()
    this.getTransactionDetailById()
  }

  get isDebt(): boolean {
    return this.form.controls.type.value === 'Debt' && !!this.form.controls.debt_id.value
  }

  /** Legacy debt transactions (before the debts section) have no debt: their type has to be changed. */
  get isLegacyDebt(): boolean {
    return this.form.controls.type.value === 'Debt' && !this.form.controls.debt_id.value
  }

  /**
   * An increase without origin of a debt the user owes is a purchase made on debt
   * (e.g. credit card): the report counts it as an expense, so it has a category.
   */
  get isPurchase(): boolean {
    return this.isDebt && this.form.controls.subject.value === DEBT_SUBJECT_INCREASE && this.debt?.direction === 'Borrowed' && !this.form.controls.origin_id.value
  }

  get hasCategory(): boolean {
    return this.form.controls.type.value === 'Output' || this.isPurchase
  }

  getOriginsByUserId() {
    this.httpOriginProvider.getAllOriginByUserId().subscribe({
      next: data => {
        this.originList = data?.body ?? []
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }

  getTransactionDetailById() {

    this.httpTransactionProvider.getTransactionById(this.transactionId).subscribe({
      next: (data: ApiTransactionResponse) => {
        if (data != null && data.body != null) {
          const resultData = data.body

          this.originalAmount = resultData.amount
          this.form.patchValue({
            ...resultData,
            origin_id: resultData.origin_id || resultData.origin?._id || "",
            destination_id: resultData.destination_id || resultData.destination?._id || "",
            debt_id: resultData.debt_id || "",
          })

          if (resultData.debt_id) {
            this.form.controls.type.disable()
            this.httpDebtProvider.getDebtById(resultData.debt_id).subscribe({
              next: debt => { this.debt = debt?.body },
              error: (error: any) => {
                this.errors = error?.message || 'An unexpected error occurred'
              }
            })
          }

          this.isLoaded = true
        }
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }

  EditTransaction(isValid: boolean) {

    this.isSubmitted = true

    if (this.form.invalid || !isValid) return

    const formValues = this.form.getRawValue()

    if (this.isLegacyDebt) {
      this.errors = "This old debt transaction has no debt: choose another type or register the debt in the debts section"
      return
    }

    // a payment can grow up to what is pending plus what it already paid
    if (this.isDebt && this.debt && formValues.subject === DEBT_SUBJECT_PAYMENT) {
      const maxAmount = this.debt.balance + this.originalAmount
      if (Number(formValues.amount) > maxAmount) {
        this.errors = "The payment exceeds the pending balance (max " + maxAmount.toLocaleString() + ")"
        return
      }
    }

    const transaction = {
      ...formValues,
      amount: Number(formValues.amount),
      output_category: this.hasCategory ? formValues.output_category || "" : "",
      destination_id: formValues.type === 'Exchange' ? formValues.destination_id || "" : "",
      debt_id: formValues.type === 'Debt' ? formValues.debt_id || "" : "",
      user_id: this.authService.getCurrentUserValue()?._id!,
    } as TransactionRequest

    this.httpTransactionProvider.updateTransaction(this.transactionId, transaction).subscribe({
      next: () => {
        if (transaction.debt_id) {
          this.router.navigate(['DetailDebt', transaction.debt_id])
        } else {
          this.router.navigate(['Home'])
        }
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }

}
