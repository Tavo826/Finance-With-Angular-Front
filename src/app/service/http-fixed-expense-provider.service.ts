import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../shared/auth/auth.service';
import {
  ApiFixedExpenseResponse,
  ApiFixedExpenseResponseList,
  FixedExpensePaidRequest,
  FixedExpenseRequest
} from '../interface/fixed-expense.models';

/** Fixed monthly expenses. The backend takes the user from the token. */
@Injectable({
  providedIn: 'root'
})
export class HttpFixedExpenseProviderService {

  private apiUrl = environment.apiURL
  private fixedExpensesEndpoint = "fixed-expenses/"
  private http = inject(HttpClient)
  private authService = inject(AuthService)

  /** Lists the user's fixed expenses with their paid state. */
  public getAllFixedExpenses(): Observable<ApiFixedExpenseResponseList> {
    return this.http.get<ApiFixedExpenseResponseList>(this.apiUrl + this.fixedExpensesEndpoint,
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: ApiFixedExpenseResponseList) => response),
      catchError(this.authService.handleError)
    )
  }

  public getFixedExpenseById(id: string): Observable<ApiFixedExpenseResponse> {
    return this.http.get<ApiFixedExpenseResponse>(this.apiUrl + this.fixedExpensesEndpoint + id,
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: ApiFixedExpenseResponse) => response),
      catchError(this.authService.handleError)
    )
  }

  public saveFixedExpense(model: FixedExpenseRequest): Observable<ApiFixedExpenseResponse> {
    return this.http.post<ApiFixedExpenseResponse>(this.apiUrl + this.fixedExpensesEndpoint, model,
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: ApiFixedExpenseResponse) => response),
      catchError(this.authService.handleError)
    )
  }

  public updateFixedExpense(id: string, model: FixedExpenseRequest): Observable<ApiFixedExpenseResponse> {
    return this.http.put<ApiFixedExpenseResponse>(this.apiUrl + this.fixedExpensesEndpoint + id, model,
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: ApiFixedExpenseResponse) => response),
      catchError(this.authService.handleError)
    )
  }

  /** Marks (or unmarks) the expense as paid. */
  public setPaid(id: string, model: FixedExpensePaidRequest): Observable<ApiFixedExpenseResponse> {
    return this.http.put<ApiFixedExpenseResponse>(this.apiUrl + this.fixedExpensesEndpoint + id + "/paid", model,
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: ApiFixedExpenseResponse) => response),
      catchError(this.authService.handleError)
    )
  }

  /** Unchecks all the user's fixed expenses. */
  public resetPaid(): Observable<any> {
    return this.http.post<any>(this.apiUrl + this.fixedExpensesEndpoint + "reset", {},
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: any) => response),
      catchError(this.authService.handleError)
    )
  }

  public deleteFixedExpense(id: string): Observable<any> {
    return this.http.delete<any>(this.apiUrl + this.fixedExpensesEndpoint + id,
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: any) => response),
      catchError(this.authService.handleError)
    )
  }
}
