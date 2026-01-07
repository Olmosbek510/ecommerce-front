import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';

import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, RouterLink],
  templateUrl: './login.page.html',
  styleUrl: '../auth.page.scss',
})
export class LoginPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  ngOnInit(): void {
    this.form.valueChanges.subscribe(() => {
      if (this.form.hasError('invalidCredentials')) {
        this.form.setErrors(null);
      }
      this.error = null;
    });
  }

  loading = false;
  error: string | null = null;

  form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
  });

  submit() {
    // Clear previous "invalidCredentials" before validation / submission
    if (this.form.hasError('invalidCredentials')) {
      this.form.setErrors(null);
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = null;

    const { email, password } = this.form.getRawValue();

    this.auth.login({ email, password }).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/products';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        const msg = err?.message ?? 'Login failed';

        if (err?.code === 'UNAUTHORIZED' || err?.status === 401) {
          // Put the error on the FORM (not on each control)
          this.form.setErrors({ invalidCredentials: true });

          // optional: keep text too (your HTML shows `error || 'Wrong...'`)
          this.error = msg;

          // show feedback immediately
          this.form.markAllAsTouched();
        } else {
          this.error = msg;
        }

        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }
}
