import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PaymentDTO {
  paymentId?: number;
  externalFolio?: string;
  amount?: number;
  notes?: string;
  paymentDate?: Date;
  registeredDate?: Date;
}

export interface OrderDetailDTO {
  orderId?: number;
  createdDate?: Date;
  status?: boolean;
  eventName?: string;
  student?: {
    studentId?: number;
    registrationNumber?: string;
    fullName?: string;
    group?: string;
    totalOrder?: number;
    paidAmount?: number;
    pendingBalance?: number;
    eventId?: number;
    packageId?: number;
    packageName?: string;
    guests?: {
      guestId?: number;
      fullName?: string;
      relationship?: string;
      cost?: number;
    }[];
  };
  package?: {
    packageId?: number;
    packageName?: string;
    price?: number;
    description?: string;
  };
  payments?: PaymentDTO[];
}

export interface CreatePaymentDTO {
  externalFolio: string;
  amount: number;
  notes?: string;
  paymentDate: Date;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = `${environment.apiUrl}/order`;

  constructor(private http: HttpClient) {}
searchOrders(params: { folio?: string; orderId?: number; registrationNumber?: string }): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/search`, { params: { ...params } });
}
  getOrderDetail(orderId: number): Observable<OrderDetailDTO> {
    return this.http.get<OrderDetailDTO>(`${this.apiUrl}/${orderId}`);
  }

  getOrderByStudent(studentId: number): Observable<OrderDetailDTO> {
    return this.http.get<OrderDetailDTO>(`${this.apiUrl}/student/${studentId}`);
  }

  addPayment(orderId: number, payment: CreatePaymentDTO): Observable<any> {
    return this.http.post(`${this.apiUrl}/${orderId}/payment`, payment);
  }

  deletePayment(orderId: number, paymentId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${orderId}/payment/${paymentId}`);
}
}