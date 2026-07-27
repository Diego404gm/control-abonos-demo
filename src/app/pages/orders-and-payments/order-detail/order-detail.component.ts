import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { OrderService, OrderDetailDTO } from '../../../services/order.service';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, ToastModule,ConfirmDialogModule],
  providers: [MessageService,ConfirmationService],
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.scss']
})
export class OrderDetailComponent implements OnInit {
  orderId: number = 0;
  loading: boolean = false;

  orden: any = {};
  abonos: any[] = [];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private orderService: OrderService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) { }

  ngOnInit(): void {
    const orderId = Number(this.route.snapshot.paramMap.get('orderId'));
    if (orderId > 0) {
      this.loadOrder(orderId);
    }
  }

  loadOrder(orderId: number): void {
    this.loading = true;
    this.orderService.getOrderDetail(orderId).subscribe({
      next: (data) => {
        this.orderId = data.orderId ?? 0;
        this.mapOrden(data);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar la orden' });
      }
    });
  }

  mapOrden(data: OrderDetailDTO): void {
    const guests = data.student?.guests ?? [];
    const costoInvitados = guests.reduce((sum, g) => sum + (g.cost ?? 0), 0);
    const payments = data.payments ?? [];

    const fechaLiquidacion = data.student?.pendingBalance === 0 && payments.length > 0
      ? new Date(payments[0].paymentDate! + 'Z')
      : null;

    this.orden = {
      id: data.orderId,
      matricula: data.student?.registrationNumber,
      nombre: data.student?.fullName,
      grupo: data.student?.group,
      evento: data.eventName,
      fechaLiquidacion: fechaLiquidacion,
      paquete: data.package?.packageName,
      precioPaquete: data.package?.price,
      tieneInvitados: guests.length > 0,
      cantidadInvitados: guests.length,
      costoInvitados: costoInvitados,
      total: data.student?.totalOrder,
      abonado: data.student?.paidAmount,
      saldoPendiente: data.student?.pendingBalance
    };

    this.abonos = (data.payments ?? []).map(p => ({
      idInterno: p.paymentId,
      folioExterno: p.externalFolio,
      monto: p.amount,
      fechaPago: p.paymentDate ? new Date(p.paymentDate + 'Z') : null,
      fechaRegistro: p.registeredDate ? new Date(p.registeredDate + 'Z') : null
    }));
  }
eliminarAbono(abono: any): void {
    this.confirmationService.confirm({
        message: `¿Está seguro de eliminar el abono de $${abono.monto}? El saldo pendiente aumentará.`,
        header: 'Confirmar Eliminación',
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: 'Sí, eliminar',
        rejectLabel: 'Cancelar',
        accept: () => {
            this.orderService.deletePayment(this.orderId, abono.idInterno).subscribe({
                next: () => {
                    this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Abono eliminado correctamente' });
                    this.loadOrder(this.orderId);
                },
                error: (err) => {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: err?.error?.result ?? 'Error al eliminar el abono' });
                }
            });
        }
    });
}
  registrarAbono(): void {
    this.router.navigate(['/app/orders-and-payments/register-payment', this.orderId]);
  }

  volver(): void {
    this.router.navigate(['/app/orders-and-payments/quick-order-search']);
  }
}