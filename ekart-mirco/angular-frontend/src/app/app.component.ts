import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive, CommonModule,
    MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, MatBadgeModule
  ],
  template: `
    <div class="app-shell">
      <header class="navbar" *ngIf="authService.isLoggedIn()">
        <div class="navbar-inner container">
          <a routerLink="/products" class="brand">
            <span class="brand-icon">🛒</span>
            <span class="brand-name">Ekart</span>
          </a>
          <nav class="nav-links">
            <a routerLink="/products" routerLinkActive="active" class="nav-link">
              <mat-icon>inventory_2</mat-icon> Products
            </a>
            <a routerLink="/orders" routerLinkActive="active" class="nav-link">
              <mat-icon>receipt_long</mat-icon> My Orders
            </a>
          </nav>
          <div class="nav-actions">
            <button mat-icon-button [matMenuTriggerFor]="userMenu" class="user-btn">
              <mat-icon>account_circle</mat-icon>
            </button>
            <mat-menu #userMenu="matMenu">
              <div class="user-menu-header">
                <strong>{{ authService.getUsername() }}</strong>
                <small>{{ authService.getRole() }}</small>
              </div>
              <button mat-menu-item (click)="authService.logout()">
                <mat-icon>logout</mat-icon> Sign out
              </button>
            </mat-menu>
          </div>
        </div>
      </header>
      <main class="main-content" [class.no-navbar]="!authService.isLoggedIn()">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .app-shell { min-height: 100vh; display: flex; flex-direction: column; }

    .navbar {
      position: sticky; top: 0; z-index: 100;
      background: rgba(15, 17, 23, 0.85);
      backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--border);
    }

    .navbar-inner {
      display: flex; align-items: center; gap: 2rem;
      height: 64px;
    }

    .brand {
      display: flex; align-items: center; gap: 0.5rem;
      text-decoration: none; color: inherit;
      .brand-icon { font-size: 1.5rem; }
      .brand-name {
        font-size: 1.3rem; font-weight: 800; letter-spacing: -0.03em;
        background: linear-gradient(135deg, #e8eaf6, #7986cb);
        -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        background-clip: text;
      }
    }

    .nav-links {
      display: flex; gap: 0.25rem; flex: 1;
    }

    .nav-link {
      display: flex; align-items: center; gap: 0.4rem;
      padding: 0.5rem 1rem; border-radius: 8px;
      text-decoration: none; color: var(--text-secondary);
      font-size: 0.9rem; font-weight: 500;
      transition: all 0.2s;
      mat-icon { font-size: 1.1rem; width: 18px; height: 18px; }
      &:hover { background: var(--bg-hover); color: var(--text-primary); }
      &.active { background: rgba(92,107,192,0.15); color: var(--primary-light); }
    }

    .nav-actions { margin-left: auto; }

    .user-btn { color: var(--text-secondary); }

    .user-menu-header {
      padding: 0.75rem 1rem 0.5rem;
      display: flex; flex-direction: column;
      border-bottom: 1px solid var(--border);
      strong { color: var(--text-primary); }
      small { color: var(--text-secondary); font-size: 0.75rem; text-transform: uppercase; }
    }

    .main-content { flex: 1; }
    .main-content.no-navbar { display: flex; align-items: center; justify-content: center; }
  `]
})
export class AppComponent {
  constructor(public authService: AuthService) {}
}
