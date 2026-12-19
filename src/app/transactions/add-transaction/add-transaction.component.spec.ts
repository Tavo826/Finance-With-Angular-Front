import { testProviders } from '../../../testing/test-providers';
import { HttpTestingController } from '@angular/common/http/testing';
import { DebtResponse } from '../../interface/debt.models';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddTransactionComponent } from './add-transaction.component';

describe('AddTransactionComponent', () => {
  let component: AddTransactionComponent;
  let fixture: ComponentFixture<AddTransactionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddTransactionComponent],
      providers: testProviders,
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddTransactionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('debt movements', () => {
    const active = { _id: 'd1', person_business: 'Tarjeta', direction: 'Borrowed', balance: 100, status: 'Active' } as DebtResponse;
    const paid = { _id: 'd2', person_business: 'Banco', direction: 'Borrowed', balance: 0, status: 'Paid' } as DebtResponse;

    beforeEach(() => {
      component.debtList = [active, paid];
      component.form.patchValue({ type: 'Debt' });
    });

    it('should be a payment by default and only offer active debts', () => {
      expect(component.form.value.subject).toBe('Abono');
      expect(component.availableDebts).toEqual([active]);
    });

    it('should offer paid debts for an increase and drop them when going back to a payment', () => {
      component.form.patchValue({ subject: 'Aumento' });
      component.form.patchValue({ debt_id: 'd2' });
      expect(component.selectedDebt).toEqual(paid);

      component.form.patchValue({ subject: 'Abono' });
      expect(component.form.value.debt_id).toBe('');
    });

    it('should unlock the amount when changing from "pay all" to an increase', () => {
      component.form.patchValue({ debt_id: 'd1', pay_all: true });
      expect(component.form.controls.amount.disabled).toBeTrue();

      component.form.patchValue({ subject: 'Aumento' });
      expect(component.form.controls.amount.enabled).toBeTrue();
      expect(component.form.value.pay_all).toBeFalse();
    });

    it('should send an increase above the pending balance, without origin', () => {
      component.form.patchValue({ subject: 'Aumento' });
      component.form.patchValue({ debt_id: 'd1', amount: 250, output_category: 'Ni urgente ni importante', description: 'Compra', created: '2026-01-10' });
      fixture.detectChanges();
      component.addTransaction();

      const request = TestBed.inject(HttpTestingController).expectOne(req => req.method === 'POST');
      expect(request.request.body).toEqual(jasmine.objectContaining({
        type: 'Debt', subject: 'Aumento', debt_id: 'd1', amount: 250, origin_id: '', person_business: 'Tarjeta',
        output_category: 'Ni urgente ni importante',
      }));
    });

    it('should ask for the category only when the increase is a purchase', () => {
      component.form.patchValue({ debt_id: 'd1' });
      expect(component.hasCategory).toBeFalse();

      component.form.patchValue({ subject: 'Aumento' });
      expect(component.hasCategory).toBeTrue();

      component.form.patchValue({ origin_id: 'o1' });
      expect(component.hasCategory).toBeFalse();
    });

    it('should reject a payment above the pending balance', () => {
      component.form.patchValue({ debt_id: 'd1', amount: 250, description: 'Pago', created: '2026-01-10' });
      fixture.detectChanges();
      component.addTransaction();

      expect(component.errors).toContain('exceeds');
      TestBed.inject(HttpTestingController).expectNone(req => req.method === 'POST');
    });
  });
});
