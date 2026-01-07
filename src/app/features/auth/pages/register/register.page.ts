import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';

import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, RouterLink],
  templateUrl: './register.page.html',
  styleUrl: './register.page.scss',
})
export class RegisterPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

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

  ngOnInit(): void {
    // Clear backend errors when user edits
    this.form.controls.email.valueChanges.subscribe(() => {
      this.clearEmailTakenError();
      this.error = null;
    });

    this.form.controls.password.valueChanges.subscribe(() => {
      this.error = null;
    });
  }

  submit(): void {
    // Clear previous backend email error before validating/submitting
    this.clearEmailTakenError();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = null;

    const { email, password } = this.form.getRawValue();

    this.auth.register({ email, password }).subscribe({
      next: () => {
        this.router.navigateByUrl('/products');
      },
      error: (err) => {
        const msg = err?.message ?? 'Register failed';

        // Your backend: 400 + ILLEGAL_ARGUMENT for already used email
        if (err?.code === 'ILLEGAL_ARGUMENT' || err?.status === 400) {
          // Put message on email control so UI shows it in the right place
          this.form.controls.email.setErrors({
            ...(this.form.controls.email.errors ?? {}),
            emailTaken: msg,
          });
          this.form.controls.email.markAsTouched();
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

  private clearEmailTakenError(): void {
    const emailCtrl = this.form.controls.email;
    if (!emailCtrl.hasError('emailTaken')) return;

    const current = { ...(emailCtrl.errors ?? {}) };
    delete current['emailTaken'];
    emailCtrl.setErrors(Object.keys(current).length ? current : null);
  }
}
