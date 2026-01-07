export interface ApiSuccess<T> {
  success: true;
  data: T;
  path: string;
  timestamp: string;
}

export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    details: any;
  };
  path: string;
  timestamp: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiErrorBody;
