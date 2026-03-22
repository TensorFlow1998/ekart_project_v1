import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatBadgeModule } from '@angular/material/badge';
import { ProductService, Product } from '../../core/services/product.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatInputModule,
    MatFormFieldModule, MatSelectModule, MatChipsModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatDialogModule, MatBadgeModule
  ],
  template: `
    <div class="container py-4">
      <div class="page-header">
        <h1 class="page-title">Product Catalogue</h1>
        <p class="page-subtitle">{{ products.length }} products available</p>
      </div>

      <!-- Controls Bar -->
      <div class="controls-bar">
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Search products...</mat-label>
          <input matInput [(ngModel)]="searchQuery" (ngModelChange)="onSearch()" placeholder="e.g. MacBook, iPhone">
          <mat-icon matPrefix>search</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline" class="category-field">
          <mat-label>Category</mat-label>
          <mat-select [(ngModel)]="selectedCategory" (ngModelChange)="onCategoryChange()">
            <mat-option value="">All Categories</mat-option>
            <mat-option *ngFor="let cat of categories" [value]="cat">{{ cat }}</mat-option>
          </mat-select>
        </mat-form-field>

        <button mat-raised-button color="accent" class="cart-btn"
                [matBadge]="cart.length" matBadgeColor="warn"
                [matBadgeHidden]="cart.length === 0"
                (click)="placeOrder()" [disabled]="cart.length === 0 || ordering">
          <mat-icon>shopping_cart</mat-icon>
          {{ ordering ? 'Placing...' : 'Place Order' }}
          <span *ngIf="cart.length"> ({{ cart.length }})</span>
        </button>
      </div>

      <!-- Loading -->
      <div class="loading-overlay" *ngIf="loading">
        <mat-spinner diameter="48"></mat-spinner>
        <span>Loading products...</span>
      </div>

      <!-- Empty -->
      <div class="empty-state" *ngIf="!loading && products.length === 0">
        <mat-icon>inventory_2</mat-icon>
        <h3>No products found</h3>
        <p>Try adjusting your search or category filter</p>
      </div>

      <!-- Product Grid -->
      <div class="product-grid" *ngIf="!loading && products.length > 0">
        <div *ngFor="let product of products; let i = index"
             class="product-card fade-in-up"
             [style.animation-delay]="(i * 0.05) + 's'">
          <div class="product-image">
            <mat-icon class="product-icon">{{ getCategoryIcon(product.category) }}</mat-icon>
            <span class="category-chip">{{ product.category || 'General' }}</span>
          </div>
          <div class="product-body">
            <h3 class="product-name">{{ product.name }}</h3>
            <p class="product-desc">{{ product.description || 'No description available' }}</p>
            <div class="product-footer">
              <div class="product-price">₹{{ product.price | number:'1.2-2' }}</div>
              <div class="product-stock" [class.low]="product.quantity < 10">
                <mat-icon>inventory</mat-icon>
                {{ product.quantity }} in stock
              </div>
            </div>
            <div class="product-actions">
              <div class="qty-control">
                <button mat-icon-button (click)="decrementCart(product)" [disabled]="!getCartItem(product)">
                  <mat-icon>remove</mat-icon>
                </button>
                <span class="qty-display">{{ getCartItem(product)?.quantity || 0 }}</span>
                <button mat-icon-button (click)="incrementCart(product)" [disabled]="(getCartItem(product)?.quantity || 0) >= product.quantity">
                  <mat-icon>add</mat-icon>
                </button>
              </div>
              <button mat-raised-button color="primary"
                      (click)="addToCart(product)" [disabled]="product.quantity === 0">
                <mat-icon>add_shopping_cart</mat-icon>
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .py-4 { padding-top: 1.5rem; padding-bottom: 3rem; }

    .controls-bar {
      display: flex; gap: 1rem; align-items: flex-start;
      margin-bottom: 1.5rem; flex-wrap: wrap;
      .search-field { flex: 1; min-width: 250px; }
      .category-field { width: 200px; }
    }

    .cart-btn {
      height: 56px; padding: 0 1.5rem; font-weight: 600;
      display: flex; align-items: center; gap: 0.5rem;
    }

    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: 1.5rem;
    }

    .product-card {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-lg); overflow: hidden;
      transition: transform 0.2s, box-shadow 0.2s;
      &:hover { transform: translateY(-4px); box-shadow: var(--shadow-hover); }
    }

    .product-image {
      background: linear-gradient(135deg, var(--bg-secondary), var(--bg-hover));
      height: 160px; display: flex; align-items: center; justify-content: center;
      position: relative;
      .product-icon { font-size: 4rem; width: 64px; height: 64px; color: var(--primary-light); }
      .category-chip {
        position: absolute; top: 12px; left: 12px;
        background: rgba(92,107,192,0.2); color: var(--primary-light);
        padding: 4px 10px; border-radius: 100px; font-size: 0.72rem; font-weight: 600;
        text-transform: uppercase; letter-spacing: 0.05em;
      }
    }

    .product-body { padding: 1.2rem; }

    .product-name {
      font-size: 1rem; font-weight: 700; margin-bottom: 0.4rem;
      color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }

    .product-desc {
      font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 1rem;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }

    .product-footer {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 1rem;
    }

    .product-price {
      font-size: 1.4rem; font-weight: 800; color: var(--accent-light);
    }

    .product-stock {
      display: flex; align-items: center; gap: 0.25rem;
      font-size: 0.78rem; color: var(--success);
      mat-icon { font-size: 14px; width: 14px; height: 14px; }
      &.low { color: var(--warning); }
    }

    .product-actions {
      display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;
    }

    .qty-control {
      display: flex; align-items: center; gap: 0.25rem;
      background: var(--bg-secondary); border-radius: 8px; padding: 2px;
      .qty-display { min-width: 28px; text-align: center; font-weight: 700; }
    }

    .empty-state {
      text-align: center; padding: 4rem 2rem; color: var(--text-secondary);
      mat-icon { font-size: 4rem; width: 64px; height: 64px; margin-bottom: 1rem; opacity: 0.4; }
      h3 { margin-bottom: 0.5rem; color: var(--text-primary); }
    }
  `]
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  cart: { product: Product; quantity: number }[] = [];
  loading = false;
  ordering = false;
  searchQuery = '';
  selectedCategory = '';
  categories = ['Electronics', 'Clothing', 'Food', 'Books', 'Home', 'Sports'];

  constructor(
    private productService: ProductService,
    private orderService: OrderService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void { this.loadProducts(); }

  loadProducts(): void {
    this.loading = true;
    this.productService.getAll({
      search: this.searchQuery || undefined,
      category: this.selectedCategory || undefined
    }).subscribe({
      next: (data) => { this.products = data; this.loading = false; },
      error: () => {
        this.loading = false;
        this.snackBar.open('Failed to load products', '✕', { duration: 3000, panelClass: ['snack-error'] });
      }
    });
  }

  onSearch(): void { this.loadProducts(); }
  onCategoryChange(): void { this.loadProducts(); }

  getCartItem(product: Product) {
    return this.cart.find(c => c.product.id === product.id);
  }

  addToCart(product: Product): void {
    const existing = this.getCartItem(product);
    if (existing) { existing.quantity++; }
    else { this.cart.push({ product, quantity: 1 }); }
    this.snackBar.open(`${product.name} added to cart`, '✕', { duration: 1500 });
  }

  incrementCart(product: Product): void {
    const item = this.getCartItem(product);
    if (item && item.quantity < product.quantity) { item.quantity++; }
  }

  decrementCart(product: Product): void {
    const idx = this.cart.findIndex(c => c.product.id === product.id);
    if (idx === -1) return;
    if (this.cart[idx].quantity <= 1) { this.cart.splice(idx, 1); }
    else { this.cart[idx].quantity--; }
  }

  placeOrder(): void {
    if (this.cart.length === 0) return;
    this.ordering = true;
    const request = {
      userId: this.authService.getUserId(),
      items: this.cart.map(c => ({ productId: c.product.id, quantity: c.quantity }))
    };
    this.orderService.placeOrder(request).subscribe({
      next: (order) => {
        this.cart = [];
        this.ordering = false;
        this.loadProducts();
        this.snackBar.open(`Order #${order.orderNumber} placed! Status: ${order.status} 🎉`, '✕', {
          duration: 5000, panelClass: ['snack-success']
        });
      },
      error: (err) => {
        this.ordering = false;
        this.snackBar.open(err?.error?.message || 'Order failed', '✕', {
          duration: 4000, panelClass: ['snack-error']
        });
      }
    });
  }

  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      'Electronics': 'devices', 'Clothing': 'checkroom', 'Food': 'restaurant',
      'Books': 'menu_book', 'Home': 'home', 'Sports': 'sports_soccer'
    };
    return icons[category] || 'inventory_2';
  }
}
