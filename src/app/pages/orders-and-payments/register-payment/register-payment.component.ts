import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { CalendarModule } from 'primeng/calendar';
import { TextareaModule } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { OrderService, OrderDetailDTO, CreatePaymentDTO } from '../../../services/order.service';

interface AbonoForm {
  monto: number | null;
  folioExterno: string;
  fechaPago: Date | null;
  notas: string;
}

@Component({
  selector: 'app-register-payment',
  standalone: true,
  imports: [
    CommonModule, FormsModule, CardModule, InputNumberModule,
    InputTextModule, CalendarModule, TextareaModule, ButtonModule, ToastModule
  ],
  providers: [MessageService],
  templateUrl: './register-payment.component.html',
  styleUrls: ['./register-payment.component.scss']
})
export class RegisterPaymentComponent implements OnInit {
  orderId: number = 0;
  guardando: boolean = false;
  fechaActual: Date = new Date();

  orden: any = {};

  abono: AbonoForm = {
    monto: null,
    folioExterno: '',
    fechaPago: new Date(),
    notas: ''
  };

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private orderService: OrderService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.orderId = Number(this.route.snapshot.paramMap.get('orderId'));

    if (this.orderId > 0) {
      this.loadOrder();
    }
  }

  loadOrder(): void {
    this.orderService.getOrderDetail(this.orderId).subscribe({
      next: (data: OrderDetailDTO) => {
        this.orden = {
          id: data.orderId,
          matricula: data.student?.registrationNumber,
          nombre: data.student?.fullName,
          grupo: data.student?.group,
          saldoPendiente: data.student?.pendingBalance ?? 0,
          foliosExistentes: (data.payments ?? []).map(p => p.externalFolio ?? '')
        };
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar la orden'
        });
      }
    });
  }

  getNuevoSaldo(): number {
    const monto = this.abono.monto || 0;
    const nuevoSaldo = this.orden.saldoPendiente - monto;
    return nuevoSaldo > 0 ? nuevoSaldo : 0;
  }

  validarFormulario(): boolean {
    if (!this.abono.monto || this.abono.monto <= 0) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'El monto debe ser mayor a 0' });
      return false;
    }
    if (this.abono.monto > this.orden.saldoPendiente) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: `El monto no puede ser mayor al saldo pendiente` });
      return false;
    }
    if (!this.abono.folioExterno?.trim()) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'El folio externo es obligatorio' });
      return false;
    }
    const folioExiste = (this.orden.foliosExistentes ?? []).some(
      (f: string) => f.toUpperCase() === this.abono.folioExterno.trim().toUpperCase()
    );
    if (folioExiste) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: `El folio "${this.abono.folioExterno}" ya existe en esta orden` });
      return false;
    }
    if (!this.abono.fechaPago) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'La fecha del pago es obligatoria' });
      return false;
    }
    if (this.abono.fechaPago > this.fechaActual) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'La fecha del pago no puede ser futura' });
      return false;
    }
    return true;
  }

  guardarAbono(): void {
    if (!this.validarFormulario()) return;

    this.guardando = true;

    const payload: CreatePaymentDTO = {
      externalFolio: this.abono.folioExterno.trim(),
      amount: this.abono.monto!,
      notes: this.abono.notas.trim(),
      paymentDate: this.abono.fechaPago!
    };

    this.orderService.addPayment(this.orderId, payload).subscribe({
      next: () => {
        this.guardando = false;
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Abono registrado exitosamente' });
        setTimeout(() => {
          this.router.navigate(['/app/orders-and-payments/quick-order-search']);
        }, 1500);
      },
      error: (err) => {
        this.guardando = false;
        const detail = err?.error?.result ?? 'Error al registrar el abono';
        this.messageService.add({ severity: 'error', summary: 'Error', detail });
      }
    });
  }

  cancelar(): void {
    if (this.abono.monto || this.abono.folioExterno) {
      if (!confirm('¿Estás seguro de cancelar? Se perderán los datos ingresados.')) return;
    }
    this.router.navigate(['/app/orders-and-payments/quick-order-search']);
  }
}