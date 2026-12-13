import { testProviders } from '../../../testing/test-providers';
import { importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { HttpTestingController } from '@angular/common/http/testing';

import { ViewFixedExpenseComponent } from './view-fixed-expense.component';
import { FixedExpenseResponse } from '../../interface/fixed-expense.models';

function expense(id: string, amount: number, paid: boolean): FixedExpenseResponse {
  return {
    _id: id, user_id: 'u1', name: 'Gasto ' + id, amount, due_day: 0, description: '',
    paid, created_at: '', updated_at: ''
  };
}

describe('ViewFixedExpenseComponent', () => {
  let component: ViewFixedExpenseComponent;
  let fixture: ComponentFixture<ViewFixedExpenseComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewFixedExpenseComponent],
      // the Reiniciar button uses [swal], which needs the module's root providers
      providers: [...testProviders, importProvidersFrom(SweetAlert2Module.forRoot())],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewFixedExpenseComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    httpMock.expectOne(r => r.url.endsWith('fixed-expenses/'))
      .flush({ body: [expense('a', 100, true), expense('b', 300, false)], message: 'Success', success: true });
  });

  afterEach(() => httpMock.verify());

  it('should create and compute the totals', () => {
    expect(component).toBeTruthy();
    expect(component.total).toBe(400);
    expect(component.totalPaid).toBe(100);
    expect(component.totalPending).toBe(300);
    expect(component.progress).toBe(25);
  });

  it('should mark an expense as paid', () => {
    const target = component.expenseList[1];
    component.togglePaid(target);

    expect(target.paid).toBeTrue();
    const req = httpMock.expectOne(r => r.url.endsWith('fixed-expenses/b/paid'));
    expect(req.request.body).toEqual({ paid: true });
    req.flush({ body: {}, message: 'Success', success: true });
    expect(component.saving.has('b')).toBeFalse();
  });

  it('should revert the checkbox if saving fails', () => {
    const target = component.expenseList[0];
    component.togglePaid(target);

    httpMock.expectOne(r => r.url.endsWith('fixed-expenses/a/paid'))
      .flush({ message: 'fail' }, { status: 500, statusText: 'Server Error' });
    expect(target.paid).toBeTrue();
    expect(component.errors).not.toBe('');
  });

  it('should uncheck every expense on reset', () => {
    component.resetChecklist();

    const req = httpMock.expectOne(r => r.url.endsWith('fixed-expenses/reset'));
    expect(req.request.method).toBe('POST');
    req.flush({ body: null, message: 'Success', success: true });
    expect(component.expenseList.every(e => !e.paid)).toBeTrue();
    expect(component.totalPaid).toBe(0);
  });
});
