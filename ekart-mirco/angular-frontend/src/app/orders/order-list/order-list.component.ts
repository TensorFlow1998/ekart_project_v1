import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { OrderService, Order } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatIconModule, MatButtonModule,
    MatExpansionModule, MatProgressSpinnerModule, MatDividerModule
  ],
  template: `
    <div class="container py-4">
      <div class="page-header">
        <h1 class="page-title">My Orders</h1>
        <p class="page-subtitle">{{ orders.length }} order{{ orders.length !== 1 ? 's' : '' }} placed</p>
      </div>

      <div class="loading-overlay" *ngIf="loading">
        <mat-spinner diameter="48"></mat-spinner>
        <span>Loading your orders...</span>
      </div>

      <div class="empty-state" *ngIf="!loading && orders.length === 0">
        <mat-icon>receipt_long</mat-icon>
        <h3>No orders yet</h3>
        <p>Go browse products and place your first order!</p>
      </div>

      <div class="orders-list" *ngIf="!loading && orders.length > 0">
        <mat-accordion>
          <mat-expansion-panel *ngFor="let order of orders" class="order-panel fade-in-up">
            <mat-expansion-panel-header>
              <mat-panel-title>
                <div class="order-header-info">
                  <span class="order-number">{{ order.orderNumber }}</span>
                  <span class="badge" [ngClass]="getStatusClass(order.status)">{{ order.status }}</span>
                </div>
              </mat-panel-title>
              <mat-panel-description>
                <span class="order-amount">₹{{ order.totalAmount | number:'1.2-2' }}</span>
                <span class="order-date">{{ order.createdAt | date:'mediumDate' }}</span>
              </mat-panel-description>
            </mat-expansion-panel-header>

            <mat-divider></mat-divider>

            <div class="order-items">
              <h4>Items</h4>
              <div *ngFor="let item of order.items" class="order-item">
                <div class="item-left">
                  <mat-icon>inventory_2</mat-icon>
                  <div>
                    <div class="item-name">Product #{{ item.productId }}</div>
                    <div class="item-meta">Qty: {{ item.quantity }} × ₹{{ item.unitPrice | number:'1.2-2' }}</div>
                  </div>
                </div>
                <div class="item-total">₹{{ item.totalPrice | number:'1.2-2' }}</div>
              </div>
            </div>

            <mat-divider></mat-divider>
            <div class="order-summary">
              <span>Total</span>
              <strong>₹{{ order.totalAmount | number:'1.2-2' }}</strong>
            </div>
          </mat-expansion-panel>
        </mat-accordion>
      </div>
    </div>
  `,
  styles: [`
    .py-4 { padding-top: 1.5rem; padding-bottom: 3rem; }

    .orders-list { display: flex; flex-direction: column; gap: 1rem; }

    .order-panel {
      background: var(--bg-card) !important;
      border: 1px solid var(--border) !important;
      border-radius: var(--radius) !important;
    }

    .order-header-info {
      display: flex; align-items: center; gap: 0.75rem; flex: 1;
    }

    .order-number { font-weight: 700; font-size: 0.95rem; }

    .order-amount {
      font-weight: 700; font-size: 1rem; color: var(--accent-light);
      margin-right: 1rem;
    }

    .order-date { color: var(--text-secondary); font-size: 0.85rem; }

    .order-items { padding: 1rem 0; }
    .order-items h4 { color: var(--text-secondary); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 0.75rem; }

    .order-item {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0.6rem 0;
    }

    .item-left {
      display: flex; align-items: center; gap: 0.75rem;
      mat-icon { color: var(--primary-light); }
    }

    .item-name { font-weight: 600; font-size: 0.9rem; }
    .item-meta { font-size: 0.8rem; color: var(--text-secondary); }
    .item-total { font-weight: 700; color: var(--accent-light); }

    .order-summary {
      display: flex; justify-content: space-between; align-items: center;
      padding: 0.75rem 0 0;
      strong { font-size: 1.2rem; color: var(--accent-light); }
    }

    .empty-state {
      text-align: center; padding: 4rem 2rem; color: var(--text-secondary);
      mat-icon { font-size: 4rem; width: 64px; height: 64px; margin-bottom: 1rem; opacity: 0.4; }
      h3 { margin-bottom: 0.5rem; color: var(--text-primary); }
    }
  `]
})
export class OrderListComponent implements OnInit {
  orders: Order[] = [];
  loading = false;

  constructor(
    private orderService: OrderService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.orderService.getOrdersByUser(this.authService.getUserId()).subscribe({
      next: (data) => { this.orders = data.sort((a, b) => b.id - a.id); this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      'CONFIRMED': 'success', 'PENDING': 'warning', 'PAYMENT_FAILED': 'danger',
      'SHIPPED': 'primary', 'DELIVERED': 'success', 'CANCELLED': 'danger'
    };
    return map[status] || 'primary';
  }
}
