import {
  HttpClient,
  HttpErrorResponse,
  HttpContext,
  HttpHeaders,
  HttpParams
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, firstValueFrom, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

type Primitive = string | number | boolean;

export type ApiPath = string | { url: string };

export interface ApiRequestOptions {
  baseUrl?: string;
  headers?: HttpHeaders | Record<string, string | string[]>;
  params?: HttpParams | Record<string, Primitive | readonly Primitive[]>;
  context?: HttpContext;
}

@Injectable({
  providedIn: 'root'
})
export class ApiRequestService {
  private readonly http = inject(HttpClient);
  private readonly defaultBaseUrl = environment.apiBaseUrl;

  private resolvePath(path: ApiPath): string {
    return typeof path === 'string' ? path : path.url;
  }

  private withBaseUrl(path: ApiPath, baseUrl?: string): string {
    const resolvedPath = this.resolvePath(path);
    const resolvedBase = baseUrl ?? this.defaultBaseUrl;
    return `${resolvedBase}${resolvedPath}`;
  }

  private handleError(error: unknown): Observable<never> {
    if (error instanceof HttpErrorResponse) {
      const backendMessage = error.error?.message;
      const message =
        typeof backendMessage === 'string' && backendMessage.length > 0
          ? backendMessage
          : error.message || 'API request failed.';
      return throwError(() => new Error(message));
    }

    return throwError(() => error);
  }

  getData<TResponse>(path: ApiPath, options?: ApiRequestOptions): Observable<TResponse> {
    return this.http
      .get<TResponse>(this.withBaseUrl(path, options?.baseUrl), {
        headers: options?.headers,
        params: options?.params,
        context: options?.context
      })
      .pipe(catchError((error) => this.handleError(error)));
  }

  postData<TResponse, TPayload = unknown>(
    payload: TPayload,
    path: ApiPath,
    options?: ApiRequestOptions
  ): Observable<TResponse> {
    return this.http
      .post<TResponse>(this.withBaseUrl(path, options?.baseUrl), payload, {
        headers: options?.headers,
        params: options?.params,
        context: options?.context
      })
      .pipe(catchError((error) => this.handleError(error)));
  }

  putData<TResponse, TPayload = unknown>(
    payload: TPayload,
    path: ApiPath,
    options?: ApiRequestOptions
  ): Observable<TResponse> {
    return this.http
      .put<TResponse>(this.withBaseUrl(path, options?.baseUrl), payload, {
        headers: options?.headers,
        params: options?.params,
        context: options?.context
      })
      .pipe(catchError((error) => this.handleError(error)));
  }

  deleteData<TResponse>(path: ApiPath, options?: ApiRequestOptions): Observable<TResponse> {
    return this.http
      .delete<TResponse>(this.withBaseUrl(path, options?.baseUrl), {
        headers: options?.headers,
        params: options?.params,
        context: options?.context
      })
      .pipe(catchError((error) => this.handleError(error)));
  }

  postFormData<TResponse>(
    formData: FormData,
    path: ApiPath,
    options?: ApiRequestOptions
  ): Observable<TResponse> {
    return this.http
      .post<TResponse>(this.withBaseUrl(path, options?.baseUrl), formData, {
        headers: options?.headers,
        params: options?.params,
        context: options?.context
      })
      .pipe(catchError((error) => this.handleError(error)));
  }

  postDataAsync<TResponse, TPayload = unknown>(
    payload: TPayload,
    path: ApiPath,
    options?: ApiRequestOptions
  ): Promise<TResponse> {
    return firstValueFrom(this.postData<TResponse, TPayload>(payload, path, options));
  }

  postUploadFormData<TResponse>(
    formData: FormData,
    path: ApiPath,
    options?: ApiRequestOptions
  ): Observable<TResponse> {
    return this.postFormData<TResponse>(formData, path, options);
  }
}
