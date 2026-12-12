import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../shared/auth/auth.service';
import {
  ApiDebtResponse,
  ApiDebtResponseList,
  ApiDebtTransactionList,
  DebtRequest,
  DebtStatus,
  DebtUpdateRequest
} from '../interface/debt.models';

@Injectable({
  providedIn: 'root'
})
export class HttpDebtProviderService {

  private apiUrl = environment.apiURL
  private debtsEndpoint = "debts/"
  private http = inject(HttpClient)
  private authService = inject(AuthService)

  /** Lists the user's debts; without status it returns all of them (active first). */
  public getAllDebtByUserId(status?: DebtStatus): Observable<ApiDebtResponseList> {

    let url = this.apiUrl + this.debtsEndpoint +
      "?user_id=" + this.authService.getCurrentUserValue()?._id

    if (status) {
      url += "&status=" + status
    }

    return this.http.get<ApiDebtResponseList>(url, this.authService.getAuthHeaders())
      .pipe(
        map((response: ApiDebtResponseList) => response),
        catchError(this.authService.handleError)
      )
  }

  public getDebtById(id: string): Observable<ApiDebtResponse> {
    return this.http.get<ApiDebtResponse>(this.apiUrl + this.debtsEndpoint + id,
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: ApiDebtResponse) => response),
      catchError(this.authService.handleError)
    )
  }

  /** History of the debt: opening transaction and payments, most recent first. */
  public getDebtTransactions(id: string): Observable<ApiDebtTransactionList> {
    return this.http.get<ApiDebtTransactionList>(this.apiUrl + this.debtsEndpoint + id + "/transactions",
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: ApiDebtTransactionList) => response),
      catchError(this.authService.handleError)
    )
  }

  public saveDebt(model: DebtRequest): Observable<ApiDebtResponse> {
    return this.http.post<ApiDebtResponse>(this.apiUrl + this.debtsEndpoint, model,
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: ApiDebtResponse) => response),
      catchError(this.authService.handleError)
    )
  }

  public updateDebt(id: string, model: DebtUpdateRequest): Observable<ApiDebtResponse> {
    return this.http.put<ApiDebtResponse>(this.apiUrl + this.debtsEndpoint + id, model,
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: ApiDebtResponse) => response),
      catchError(this.authService.handleError)
    )
  }

  /** Deletes the debt and its transactions; the backend reverts their effect on the origins. */
  public deleteDebt(id: string): Observable<any> {
    return this.http.delete<any>(this.apiUrl + this.debtsEndpoint + id,
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: any) => response),
      catchError(this.authService.handleError)
    )
  }
}
