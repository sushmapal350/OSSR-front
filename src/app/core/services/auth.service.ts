import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiRequestService } from './api-request.service';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: 'admin' | 'user';
  phone?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResult {
  success: boolean;
  message: string;
  user?: AuthUser;
}

interface AuthApiResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    user: {
      id: string;
      name: string;
      email: string;
      role: 'admin' | 'user';
    };
  };
}

interface AuthSession {
  token: string;
  user: AuthUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly sessionStorageKey = 'ossr-auth-session';
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiRequestService);
  private readonly authPaths = environment.apiPaths.auth;
  private readonly currentUserSubject = new BehaviorSubject<AuthUser | null>(null);

  readonly currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.restoreSession();
  }

  get currentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  get token(): string | null {
    return this.getStoredSession()?.token ?? null;
  }

  isLoggedIn(): boolean {
    return this.getStoredSession() !== null;
  }

  signup(payload: RegisterPayload): Observable<AuthResult> {
    return this.api
      .postData<AuthApiResponse, { name: string; email: string; password: string }>(
        {
          name: payload.fullName.trim(),
          email: payload.email.trim().toLowerCase(),
          password: payload.password
        },
        this.authPaths.register
      )
      .pipe(
        map((response) => {
          if (!response.success || !response.data?.user) {
            return {
              success: false,
              message: response.message || 'Signup failed.'
            };
          }

          return {
            success: true,
            message: response.message || 'Signup successful. Please login.',
            user: this.mapUser(response.data.user)
          };
        }),
        catchError((error: unknown) =>
          of({
            success: false,
            message: this.resolveAuthErrorMessage(error, 'Signup failed.')
          })
        )
      );
  }

  login(payload: LoginPayload, rememberMe: boolean): Observable<AuthResult> {
    const requestBody: LoginPayload = {
      email: payload.email.trim().toLowerCase(),
      password: payload.password
    };

    return this.http
      .post<AuthApiResponse>(`${environment.apiBaseUrl}${this.authPaths.login}`, requestBody)
      .pipe(
      map((result) => {
        if (!result.success || !result.data?.user || !result.data?.token) {
          return {
            success: false,
            message: result.message || 'Invalid email or password.'
          };
        }

        const mappedUser = this.mapUser(result.data.user);
        const session: AuthSession = {
          token: result.data.token,
          user: mappedUser
        };

        this.writeSession(session, rememberMe);
        this.currentUserSubject.next(mappedUser);

        return {
          success: true,
          message: result.message || 'Login successful.',
          user: mappedUser
        };
        }),
        catchError((error: unknown) => {
          console.error('Login API error response:', error);
          this.clearStoredSession();
          return of({
            success: false,
            message: this.resolveAuthErrorMessage(
              error,
              'Unable to login right now. Please check your credentials and try again.'
            )
          });
        })
      );
  }

  resetPassword(email: string, newPassword: string): Observable<AuthResult> {
    if (!email || !newPassword) {
      return of({ success: false, message: 'Email and new password are required.' });
    }

    return of({
      success: false,
      message: 'Password reset API is not available yet. Please contact support.'
    });
  }

  logout(): void {
    this.clearStoredSession();
    this.currentUserSubject.next(null);
  }

  isTokenExpired(token: string): boolean {
    const payload = this.parseTokenPayload(token);
    if (!payload?.exp) {
      return true;
    }

    return payload.exp * 1000 <= Date.now();
  }

  private mapUser(user: { id: string; name: string; email: string; role: 'admin' | 'user' }): AuthUser {
    return {
      id: user.id,
      fullName: user.name,
      email: user.email,
      role: user.role
    };
  }

  private resolveAuthErrorMessage(error: unknown, fallbackMessage: string): string {
    if (error instanceof HttpErrorResponse) {
      const backendMessage = this.extractBackendMessage(error.error);
      if (backendMessage) {
        return backendMessage;
      }

      if (error.status === 500) {
        return 'Server error occurred. Please try again in a moment.';
      }

      if (error.status === 0) {
        return 'Cannot reach the server. Please verify backend is running.';
      }

      return fallbackMessage;
    }

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return fallbackMessage;
  }

  private extractBackendMessage(errorBody: unknown): string | null {
    if (typeof errorBody === 'string' && errorBody.trim().length > 0) {
      const rawBody = errorBody.trim();
      if (this.isHtmlPayload(rawBody)) {
        return null;
      }

      return rawBody;
    }

    if (typeof errorBody === 'object' && errorBody !== null) {
      const maybeMessage = (errorBody as { message?: unknown }).message;
      if (typeof maybeMessage === 'string' && maybeMessage.trim().length > 0) {
        return maybeMessage;
      }
    }

    return null;
  }

  private isHtmlPayload(payload: string): boolean {
    return /^<!doctype html>|^<html/i.test(payload);
  }

  private restoreSession(): void {
    const session = this.getStoredSession();
    this.currentUserSubject.next(session?.user ?? null);
  }

  private getStoredSession(): AuthSession | null {
    const session = this.readSessionFromStorage(localStorage) ?? this.readSessionFromStorage(sessionStorage);

    if (!session) {
      return null;
    }

    if (this.isTokenExpired(session.token)) {
      this.clearStoredSession();
      return null;
    }

    return session;
  }

  private readSessionFromStorage(storage: Storage): AuthSession | null {
    const raw = storage.getItem(this.sessionStorageKey);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AuthSession;
    } catch {
      storage.removeItem(this.sessionStorageKey);
      return null;
    }
  }

  private writeSession(session: AuthSession, rememberMe: boolean): void {
    this.clearStoredSession();
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(this.sessionStorageKey, JSON.stringify(session));
  }

  private clearStoredSession(): void {
    localStorage.removeItem(this.sessionStorageKey);
    sessionStorage.removeItem(this.sessionStorageKey);
  }

  private parseTokenPayload(token: string): { exp?: number } | null {
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      return null;
    }

    try {
      const normalized = tokenParts[1].replace(/-/g, '+').replace(/_/g, '/');
      const decoded = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '='));
      return JSON.parse(decoded) as { exp?: number };
    } catch {
      return null;
    }
  }
}
