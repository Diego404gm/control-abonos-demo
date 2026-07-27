import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { Calendar, CalendarModule } from 'primeng/calendar';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';

import { EventService } from '../../../services/event.service';
import { debounceTime, Subject, Subscription } from 'rxjs';

interface Evento {
  eventId?: number;
  eventName: string;
  createdDate: Date | string;
  status: boolean;
  eventDate?: Date | string;
  description?: string;
}

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [
    ButtonModule,
    FormsModule,
    InputTextModule,
    SelectModule,
    CommonModule,
    TableModule,
    CalendarModule,
    CardModule,
    TooltipModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.scss']
})
export class EventListComponent implements OnInit {
  @ViewChild('calFecha') calFecha?: Calendar;

  filtroNombre: string = '';
  filtroEstado: boolean | null = null;
  fechaEvento: Date | null = null;

  renderCalendar = true;

  estados = [
    { label: 'Todos', value: null },
    { label: 'Activo', value: true },
    { label: 'Cerrado', value: false }
  ];

  eventos: Evento[] = [];
  loading = false;
  totalRecords = 0;
  currentPage = 0;
  pageSize = 10;

  private searchSubject = new Subject<void>();
  private searchSubscription!: Subscription;

  constructor(
    private router: Router,
    private eventService: EventService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.searchSubscription = this.searchSubject.pipe(
        debounceTime(400)
    ).subscribe(() => {
        this.buscarEventos();
    });
}
onSearchInput(): void {
    this.searchSubject.next();
}

onEstadoChange(): void {
    this.buscarEventos();
}

ngOnDestroy(): void {
    if (this.searchSubscription) {
        this.searchSubscription.unsubscribe();
    }
}

  private cerrarOverlayFecha(): void {
    try {
      const calendarAny = this.calFecha as any;
      if (!calendarAny) return;

      if (typeof calendarAny.hideOverlay === 'function') {
        calendarAny.hideOverlay();
      } else if (typeof calendarAny.overlayVisible !== 'undefined') {
        calendarAny.overlayVisible = false;
      }
    } catch {
    }
  }

  private recrearCalendar(): void {
    this.renderCalendar = false;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.renderCalendar = true;
      this.cdr.detectChanges();
    }, 0);
  }

  loadEventos(): void {
    this.loading = true;
    const offset = this.currentPage * this.pageSize;

    this.eventService
      .getEvents(
        offset,
        this.pageSize,
        this.filtroNombre,
        this.fechaEvento ?? undefined,
        this.filtroEstado ?? undefined
      )
      .subscribe({
        next: (response) => {
          this.eventos = response.records.map((event: any) => ({
            eventId: event.eventId,
            eventName: event.eventName || '',
            createdDate: event.createdDate || new Date(),
            status: event.status ?? true,
            eventDate: event.eventDate,
            description: event.description
          }));

          this.totalRecords = response.totalRecords ?? 0;
          this.loading = false;

          // Reset del overlay del calendario para evitar desalineación
          this.recrearCalendar();
        },
        error: (error) => {
          console.error('Error al cargar eventos:', error);
          this.loading = false;

          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los eventos'
          });

          // También recrear en error por si el overlay quedó abierto/desincronizado
          this.recrearCalendar();
        }
      });
  }

  buscarEventos(): void {
    this.cerrarOverlayFecha();
    this.currentPage = 0;

    // Espera un tick para que cierre overlay antes de refrescar layout/tabla
    setTimeout(() => {
      this.loadEventos();
    }, 0);
  }

  limpiarFiltros(): void {
    this.cerrarOverlayFecha();

    this.filtroNombre = '';
    this.filtroEstado = null;
    this.fechaEvento = null;
    this.currentPage = 0;

    setTimeout(() => {
      this.loadEventos();
    }, 0);
  }

  crearEvento(): void {
    this.router.navigate(['/app/events/create-event']);
  }

  entrarEvento(evento: Evento): void {
    this.router.navigate(['/app/events/create-event', evento.eventId]);
  }

  eliminarEvento(evento: Evento): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar el evento "${evento.eventName}"? Esta acción también eliminará todos sus paquetes.`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      accept: () => {
        if (!evento.eventId) return;

        this.eventService.deleteEvent(evento.eventId).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminado',
              detail: 'El evento ha sido eliminado correctamente'
            });

            this.loadEventos();
          },
          error: (error) => {
            console.error('Error al eliminar evento:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: error?.error?.result ?? 'No se pudo eliminar el evento'
            });
          }
        });
      }
    });
  }

  getEstadoSeverity(
    status: boolean
  ): 'success' | 'secondary' | 'info' | 'warning' | 'danger' | 'contrast' | undefined {
    return status ? 'success' : 'danger';
  }

  getEstadoLabel(status: boolean): string {
    return status ? 'Activo' : 'Cerrado';
  }

  onPageChange(event: any): void {
    this.currentPage = Math.floor((event.first || 0) / (event.rows || this.pageSize));
    this.pageSize = event.rows || this.pageSize;
    this.loadEventos();
  }
}