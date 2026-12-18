import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ApiAuthRespose, ApiEmptyResponse, ApiUserResponse, ForgotPasswordRequest, LoginRequest, RegisterRequest, ResetPasswordRequest, User, UserRequest } from '../interface/user.models';
import { catchError, map, Observable, throwError } from 'rxjs';
import { AuthService } from '../shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class HttpAuthProviderService {

  private http = inject(HttpClient)
  private authService = inject(AuthService)

  private apiUrl = environment.apiURL
  private usersEndpoint = "users/"

  constructor() {}

  public registerUser(model: RegisterRequest): Observable<ApiAuthRespose> {
    return this.http.post<ApiAuthRespose>(this.apiUrl + this.usersEndpoint + "register", model)
      .pipe(
        map((response: ApiAuthRespose) => this.authService.handleAuthentication(response)),
        catchError(this.authService.handleError)
      )
  }

  public logUser(model: LoginRequest): Observable<ApiAuthRespose> {
    return this.http.post<ApiAuthRespose>(this.apiUrl + this.usersEndpoint + "login", model)
      .pipe(
        map((response: ApiAuthRespose) => this.authService.handleAuthentication(response)),
        catchError(this.authService.handleLoginError)
      )
  }

  public forgotPassword(model: ForgotPasswordRequest): Observable<ApiEmptyResponse> {
    return this.http.post<ApiEmptyResponse>(this.apiUrl + this.usersEndpoint + "forgot-password", model)
      .pipe(
        catchError(() => throwError(() => new Error("We could not send the email. Try again in a moment.")))
      )
  }

  public resetPassword(model: ResetPasswordRequest): Observable<ApiEmptyResponse> {
    return this.http.post<ApiEmptyResponse>(this.apiUrl + this.usersEndpoint + "reset-password", model)
      .pipe(
        // a 400 explains what is wrong: expired link or invalid password
        catchError((error: HttpErrorResponse) => throwError(() => new Error(
          (error.status === 400 && error.error?.message) || "We could not change the password. Try again in a moment."
        )))
      )
  }

  public getUserDetailById() {
    return this.http.get<ApiUserResponse>(this.apiUrl + this.usersEndpoint + "?id=" + this.authService.getCurrentUserValue()?._id,
      this.authService.getAuthHeaders()
    )
      .pipe(
          map((response: ApiUserResponse) => response),
          catchError(this.authService.handleError)
        )
  }

  public updateUser(id: string, model: FormData) {

    return this.http.put<ApiUserResponse>(this.apiUrl + this.usersEndpoint + id, model,
      this.authService.getAuthHeaders()
    )
    .pipe(
      map((response: ApiUserResponse) => response),
      catchError(this.authService.handleError)
    )
  }

  public deleteUser(id: string): Observable<ApiUserResponse> {

    return this.http.delete<ApiUserResponse>(this.apiUrl + this.usersEndpoint + id,
      this.authService.getAuthHeaders()
    )
      .pipe(
        map((response: ApiUserResponse) => response),
        catchError(this.authService.handleError)
      );
  }
}
