import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, map } from 'rxjs';

import { AuthRequest, AuthResponse, RegisterRequest } from '../../features/auth/models/auth.models';

export interface AuthUser {
  email: string;
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  // Adjust to your backend
  private readonly baseUrl = 'http://localhost:8080/api/auth';

  private readonly storageKey = 'ecom_auth';

  private readonly userSubject = new BehaviorSubject<AuthUser | null>(this.loadFromStorage());
  readonly user$ = this.userSubject.asObservable();

  readonly isAuthenticated$ = this.user$.pipe(map((u) => !!u?.token));


  get userSnapshot(): AuthUser | null {
    return this.userSubject.value;
  }

  get tokenSnapshot(): string | null {
    return this.userSubject.value?.token ?? null;
  }

  register(req: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/register`, req).pipe(
      tap((res) => this.setSession(res))
    );
  }

  login(req: AuthRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, req).pipe(
      tap((res) => this.setSession(res))
    );
  }

  logout(): void {
    this.userSubject.next(null);
    localStorage.removeItem(this.storageKey);
  }

  private setSession(res: AuthResponse) {
    const user: AuthUser = { email: res.email, token: res.token };
    this.userSubject.next(user);
    localStorage.setItem(this.storageKey, JSON.stringify(user));
  }

  private loadFromStorage(): AuthUser | null {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }
}
