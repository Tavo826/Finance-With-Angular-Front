import { testProviders } from '../../../testing/test-providers';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewDebtComponent } from './view-debt.component';

describe('ViewDebtComponent', () => {
  let component: ViewDebtComponent;
  let fixture: ComponentFixture<ViewDebtComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewDebtComponent],
      providers: testProviders,
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewDebtComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
