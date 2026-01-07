import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { catchError, map, throwError } from 'rxjs';

type ApiSuccess<T> = {
  success: true;
  data: T;
  path: string;
  timestamp: string;
};

type ApiFailure = {
  success: false;
  error: {
    code: string;
    message: string;
    details: any;
  };
  path: string;
  timestamp: string;
};

type ApiEnvelope<T> = ApiSuccess<T> | ApiFailure;

export type ApiClientError = {
  code: string;
  message: string;
  details?: any;
  path?: string;
  timestamp?: string;
  status?: number;
};

function isEnvelope(x: any): x is { success: boolean } {
  return x && typeof x === 'object' && typeof x.success === 'boolean';
}

export const apiEnvelopeInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    map((event) => {
      // Only HttpResponse has a real body
      if (!(event instanceof HttpResponse)) return event;

      const body = event.body;

      // If this endpoint doesn't use the envelope, keep it as-is
      if (!isEnvelope(body)) return event;

      // Success => unwrap data
      if (body.success) {
        const successBody = body as ApiSuccess<any>;
        return event.clone({ body: successBody.data });
      }

      // success:false but backend responded 200 (rare) => throw typed error
      const failBody = body as ApiFailure;
      const apiErr: ApiClientError = {
        code: failBody.error?.code ?? 'ERROR',
        message: failBody.error?.message ?? 'Request failed',
        details: failBody.error?.details,
        path: failBody.path,
        timestamp: failBody.timestamp,
        status: event.status,
      };

      return throwError(() => apiErr) as any;
    }),

    catchError((err) => {
      // If backend uses 4xx/5xx with envelope in body:
      if (
        err instanceof HttpErrorResponse &&
        isEnvelope(err.error) &&
        err.error.success === false
      ) {
        const failBody = err.error as ApiFailure;
        const apiErr: ApiClientError = {
          code: failBody.error?.code ?? 'ERROR',
          message: failBody.error?.message ?? 'Request failed',
          details: failBody.error?.details,
          path: failBody.path,
          timestamp: failBody.timestamp,
          status: err.status,
        };
        return throwError(() => apiErr);
      }

      return throwError(() => err);
    }),
  );
};
