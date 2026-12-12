import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpTransactionProviderService } from '../../service/http-transaction-provider.service';
import { TransactionRequest } from '../../interface/transaction.models';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../shared/auth/auth.service';
import { HttpOriginProviderService } from '../../service/http-origin-provider.service';
import { OriginResponse } from '../../interface/origin.models';
import { ErrorAlertComponent } from '../../shared/error-alert/error-alert.component';
import { HttpDebtProviderService } from '../../service/http-debt-provider.service';
import { DEBT_DIRECTION_LABELS, DEBT_SUBJECT_PAYMENT, DebtResponse } from '../../interface/debt.models';
import { TRANSACTION_TYPES } from '../../interface/transaction-types';

@Component({
  selector: 'app-add-transaction',
  imports: [ReactiveFormsModule, RouterLink, CommonModule, ErrorAlertComponent],
  templateUrl: './add-transaction.component.html',
  styleUrl: './add-transaction.component.css'
})
export class AddTransactionComponent {

  private readonly formBuilder = inject(FormBuilder)
  httpTransactionProvider = inject(HttpTransactionProviderService)
  httpOriginProvider = inject(HttpOriginProviderService)
  httpDebtProvider = inject(HttpDebtProviderService)
  router = inject(Router)
  route = inject(ActivatedRoute)
  authService = inject(AuthService)

  isSubmitted: boolean = false
  errors: string = ""
  originList: OriginResponse[] = []
  activeDebts: DebtResponse[] = []

  /** Debt preselected from the debts section (?debtId=...&cancel=true). */
  private preselectedDebtId: string = this.route.snapshot.queryParams['debtId'] || ""
  private preselectedCancel: boolean = this.route.snapshot.queryParams['cancel'] === 'true'

  transactionTypes = TRANSACTION_TYPES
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
    person_business: [''],
    output_category: [''],
    description: [''],
    origin_id: [''],
    destination_id: [''],
    debt_id: [''],
    pay_all: [false],
    created: [''],
  });

  constructor() {
    this.getOriginsByUserId()
    this.getActiveDebts()

    this.form.controls.type.valueChanges.subscribe(() => this.onTypeChange())
    this.form.controls.debt_id.valueChanges.subscribe(() => this.onDebtChange())
    this.form.controls.pay_all.valueChanges.subscribe(() => this.applyPayAll())
  }

  get isDebt(): boolean {
    return this.form.controls.type.value === 'Debt'
  }

  get selectedDebt(): DebtResponse | undefined {
    return this.activeDebts.find(debt => debt._id === this.form.controls.debt_id.value)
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

  getActiveDebts() {
    this.httpDebtProvider.getAllDebtByUserId("Active").subscribe({
      next: data => {
        this.activeDebts = data?.body ?? []

        if (this.preselectedDebtId && this.activeDebts.some(debt => debt._id === this.preselectedDebtId)) {
          this.form.patchValue({ type: 'Debt' })
          this.form.patchValue({ debt_id: this.preselectedDebtId, pay_all: this.preselectedCancel })
        }
      },
      error: (error: any) => {
        this.errors = error?.message || 'An unexpected error occurred'
      }
    })
  }

  onTypeChange() {
    // a debt transaction from this form is always a payment; new debts are created in the debts section
    this.form.patchValue({
      subject: this.isDebt ? DEBT_SUBJECT_PAYMENT : '',
      debt_id: '',
      pay_all: false,
    }, { emitEvent: false })
    this.form.controls.amount.enable({ emitEvent: false })
  }

  onDebtChange() {
    const debt = this.selectedDebt
    if (debt) {
      this.form.patchValue({ person_business: debt.person_business }, { emitEvent: false })
    }
    this.applyPayAll()
  }

  /** "Pagar todo (cancelar)": the amount is the whole pending balance. */
  applyPayAll() {
    const debt = this.selectedDebt

    if (this.form.controls.pay_all.value && debt) {
      this.form.patchValue({ amount: debt.balance }, { emitEvent: false })
      this.form.controls.amount.disable({ emitEvent: false })
    } else {
      this.form.controls.amount.enable({ emitEvent: false })
    }
  }

  addTransaction() {
    this.isSubmitted = true

    if (this.form.invalid) return

    const formValues = this.form.getRawValue()
    const debt = this.selectedDebt

    if (this.isDebt) {
      if (!debt) {
        this.errors = "Select the debt the payment belongs to"
        return
      }
      if (Number(formValues.amount) > debt.balance) {
        this.errors = "The payment exceeds the pending balance (" + debt.balance.toLocaleString() + ")"
        return
      }
    }

    const transaction = {
      amount: Number(formValues.amount),
      type: formValues.type || "",
      subject: formValues.subject || "",
      person_business: formValues.person_business || "",
      output_category: formValues.type === 'Output' ? formValues.output_category || "" : "",
      description: formValues.description || "",
      origin_id: formValues.origin_id || "",
      destination_id: formValues.type === 'Exchange' ? formValues.destination_id || "" : "",
      debt_id: this.isDebt ? formValues.debt_id || "" : "",
      created: formValues.created || "",
      user_id: this.authService.getCurrentUserValue()?._id!,
    } as TransactionRequest

    const request$ = transaction.type === 'Exchange'
      ? this.httpTransactionProvider.saveTransactionExchange(transaction)
      : this.httpTransactionProvider.saveTransaction(transaction)

    request$.subscribe({
      next: () => {
        if (this.isDebt) {
          this.router.navigate(['DetailDebt', transaction.debt_id])
        } else {
          this.router.navigate(['Home'])
        }
      },
      error: err => {
        this.errors = err?.message || 'An unexpected error occurred'
      }
    })
  }

}
