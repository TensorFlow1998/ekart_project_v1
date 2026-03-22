import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrderItem {
  productId: number;
  quantity: number;
}

export interface OrderItemResponse {
  id: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderRequest {
  userId: number;
  items: OrderItem[];
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  status: string;
  totalAmount: number;
  items: OrderItemResponse[];
  createdAt: string;
  updatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly API = '/api/orders';

  constructor(private http: HttpClient) {}

  placeOrder(request: OrderRequest): Observable<Order> {
    return this.http.post<Order>(this.API, request);
  }

  getOrderById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.API}/${id}`);
  }

  getOrdersByUser(userId: number): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.API}/user/${userId}`);
  }
}
