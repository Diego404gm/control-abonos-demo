import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { OrderService } from '../../../services/order.service';
import { SearchStateService } from '../../../services/searchstate.service';
interface ResultadoBusqueda {
  id: number;
  matricula: string;
  nombre: string;
  grupo: string;
  totalOrden: number;
  abonado: number;
  saldoPendiente: number;
}

@Component({
  selector: 'app-quick-order-search',
  standalone: true,
  imports: [
    CommonModule, FormsModule, CardModule, InputTextModule,
    TableModule, ButtonModule, SelectModule, DialogModule, ToastModule
  ],
  providers: [MessageService],
  templateUrl: './quick-order-search.component.html',
  styleUrls: ['./quick-order-search.component.scss']
})
export class QuickOrderSearchComponent implements OnInit {
  tipoBusqueda: string = '';
  terminoBusqueda: string = '';
  mostrarResultados: boolean = false;
  resultados: ResultadoBusqueda[] = [];
  ordenSeleccionada: ResultadoBusqueda | null = null;
  mostrarDialogConfirmacion: boolean = false;
  loading: boolean = false;

  tiposBusqueda = [
    { label: 'Por Folio', value: 'folio' },
    { label: 'Por Número de Orden', value: 'numeroOrden' },
    { label: 'Por Matrícula', value: 'matricula' }
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private orderService: OrderService,
    private messageService: MessageService,
    private searchState: SearchStateService
  ) { }

  ngOnInit(): void {  this.tipoBusqueda = this.searchState.tipoBusqueda;
    this.terminoBusqueda = this.searchState.terminoBusqueda;
    this.resultados = this.searchState.resultados;
    this.mostrarResultados = this.searchState.mostrarResultados;}

  getTipoBusquedaLabel(): string {
    switch (this.tipoBusqueda) {
      case 'folio': return 'Folio';
      case 'numeroOrden': return 'Número de Orden';
      case 'matricula': return 'Matrícula';
      default: return 'Término de búsqueda';
    }
  }

  getTipoBusquedaPlaceholder(): string {
    switch (this.tipoBusqueda) {
      case 'folio': return 'Ej. ABN-2024-001';
      case 'numeroOrden': return 'Ej. 6';
      case 'matricula': return 'Ej. 2024001';
      default: return 'Selecciona un tipo de búsqueda';
    }
  }

  buscar(): void {
    if (!this.tipoBusqueda || !this.terminoBusqueda) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'Selecciona un tipo de búsqueda e ingresa un término' });
      return;
    }

    this.loading = true;
    this.ordenSeleccionada = null;
    this.mostrarResultados = false;

    const params: any = {};

    switch (this.tipoBusqueda) {
      case 'folio': params.folio = this.terminoBusqueda; break;
      case 'numeroOrden': params.orderId = Number(this.terminoBusqueda); break;
      case 'matricula': params.registrationNumber = this.terminoBusqueda; break;
    }

    this.orderService.searchOrders(params).subscribe({
      next: (data) => {
        this.loading = false;
        this.resultados = data.map((o: any) => ({
          id: o.orderId,
          matricula: o.registrationNumber,
          nombre: o.fullName,
          grupo: o.group,
          totalOrden: o.totalOrder,
          abonado: o.paidAmount,
          saldoPendiente: o.pendingBalance
        }));

        this.mostrarResultados = true;

        if (this.resultados.length === 1) {
          this.ordenSeleccionada = this.resultados[0];
          this.mostrarDialogConfirmacion = true;
        } else if (this.resultados.length === 0) {
          this.messageService.add({ severity: 'info', summary: 'Sin resultados', detail: 'No se encontraron órdenes' });
        }
      },
      error: () => {
        this.loading = false;
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al buscar órdenes' });
      }
    });
  }

  onOrdenSelect(event: any): void {
    this.mostrarDialogConfirmacion = true;
  }

  cancelarSeleccion(): void {
    this.ordenSeleccionada = null;
    this.mostrarDialogConfirmacion = false;
  }

  continuarAOrden(): void {
    this.searchState.tipoBusqueda = this.tipoBusqueda;
    this.searchState.terminoBusqueda = this.terminoBusqueda;
    this.searchState.resultados = this.resultados;
    this.searchState.mostrarResultados = this.mostrarResultados;
    this.mostrarDialogConfirmacion = false;
    this.router.navigate(['/app/orders-and-payments/order-detail', this.ordenSeleccionada?.id]);
  }

  registrarAbono(): void {
    this.mostrarDialogConfirmacion = false;
    this.searchState.tipoBusqueda = this.tipoBusqueda;
    this.searchState.terminoBusqueda = this.terminoBusqueda;
    this.searchState.resultados = this.resultados;
    this.searchState.mostrarResultados = this.mostrarResultados;

    this.router.navigate(['/app/orders-and-payments/register-payment', this.ordenSeleccionada?.id]);
  }
}