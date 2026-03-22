import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule, MatSnackBarModule
  ],
  template: `
    <div class="auth-page">
      <div class="auth-backdrop">
        <div class="blob blob-1"></div>
        <div class="blob blob-2"></div>
      </div>
      <div class="auth-card fade-in-up">
        <div class="auth-logo">
          <span class="logo-icon">🛒</span>
          <h1 class="logo-text">Ekart</h1>
        </div>
        <h2 class="auth-title">Welcome back</h2>
        <p class="auth-sub">Sign in to continue shopping</p>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form">
          <mat-form-field appearance="outline">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" placeholder="you@example.com">
            <mat-icon matPrefix>alternate_email</mat-icon>
            <mat-error *ngIf="form.get('email')?.hasError('required')">Email required</mat-error>
            <mat-error *ngIf="form.get('email')?.hasError('email')">Invalid email</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Password</mat-label>
            <input matInput [type]="showPassword ? 'text' : 'password'" formControlName="password">
            <mat-icon matPrefix>lock</mat-icon>
            <button mat-icon-button matSuffix type="button" (click)="showPassword = !showPassword">
              <mat-icon>{{ showPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            <mat-error *ngIf="form.get('password')?.hasError('required')">Password required</mat-error>
          </mat-form-field>

          <button mat-raised-button color="primary" type="submit" [disabled]="loading" class="auth-btn">
            <mat-spinner *ngIf="loading" diameter="20"></mat-spinner>
            <span *ngIf="!loading">Sign In</span>
          </button>
        </form>

        <p class="auth-switch">
          Don't have an account? <a routerLink="/auth/register">Create one</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      position: relative; padding: 1rem;
    }
    .auth-backdrop {
      position: fixed; inset: 0; pointer-events: none; overflow: hidden;
    }
    .blob {
      position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.4;
      animation: blobFloat 8s ease-in-out infinite;
    }
    .blob-1 {
      width: 500px; height: 500px; top: -100px; left: -100px;
      background: radial-gradient(circle, #5c6bc0, transparent 70%);
    }
    .blob-2 {
      width: 400px; height: 400px; bottom: -100px; right: -50px;
      background: radial-gradient(circle, #ff9100, transparent 70%);
      animation-delay: -4s;
    }
    @keyframes blobFloat {
      0%, 100% { transform: translate(0, 0) scale(1); }
      50% { transform: translate(30px, -30px) scale(1.05); }
    }
    .auth-card {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 2.5rem;
      width: 100%; max-width: 420px; position: relative; z-index: 1;
      box-shadow: var(--shadow);
    }
    .auth-logo {
      display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      margin-bottom: 1.5rem;
      .logo-icon { font-size: 2rem; }
      .logo-text {
        font-size: 2rem; font-weight: 800;
        background: linear-gradient(135deg, #e8eaf6, #7986cb);
        -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
      }
    }
    .auth-title { text-align: center; font-size: 1.5rem; margin-bottom: 0.25rem; }
    .auth-sub { text-align: center; color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 2rem; }
    .auth-form { display: flex; flex-direction: column; gap: 0.5rem; }
    .auth-btn {
      height: 48px; font-size: 1rem; font-weight: 600; margin-top: 0.5rem;
      display: flex; align-items: center; justify-content: center; gap: 0.5rem;
    }
    .auth-switch {
      text-align: center; margin-top: 1.5rem; color: var(--text-secondary); font-size: 0.9rem;
      a { color: var(--primary-light); text-decoration: none; font-weight: 600;
          &:hover { text-decoration: underline; } }
    }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/products']);
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.authService.login(this.form.value).subscribe({
      next: () => this.router.navigate(['/products']),
      error: (err) => {
        this.loading = false;
        this.snackBar.open(err?.error?.message || 'Login failed', '✕', {
          duration: 4000, panelClass: ['snack-error']
        });
      }
    });
  }
}
