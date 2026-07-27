import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { CalendarModule } from 'primeng/calendar';
import { TextareaModule } from 'primeng/textarea';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { TooltipModule } from 'primeng/tooltip';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { EventService, EventDTO, PackageDTO } from '../../../services/event.service';

interface Paquete {
  packageId?: number;
  packageName: string;
  price: number;
  description: string;
}

interface Evento {
  eventName: string;
  eventDate: Date | null;
  description: string;
  status: boolean;
}

@Component({
  selector: 'app-create-event',
  imports: [
    ButtonModule,
    InputTextModule,
    TableModule,
    CalendarModule,
    CardModule,
    TooltipModule,
    DialogModule,
    InputNumberModule,
    TextareaModule,
    FormsModule,
    CommonModule,
    ConfirmDialogModule,
    ToastModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './create-event.component.html',
  styleUrls: ['./create-event.component.scss']
})
export class CreateEventComponent implements OnInit {
  evento: Evento = {
    eventName: '',
    eventDate: null,
    description: '',
    status: true
  };

  paquetes: Paquete[] = [];

  displayPackageDialog: boolean = false;
  isEditingPackage: boolean = false;
  loading: boolean = false;

  currentPackage: Paquete = {
    packageName: '',
    price: 0,
    description: ''
  };

  private editingPackageIndex: number | null = null;

  isEditMode: boolean = false;
  eventId?: number;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private eventService: EventService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];

      if (id) {
        this.isEditMode = true;
        this.eventId = +id;
        this.loadEventData(this.eventId);
      }
    });
  }

  loadEventData(eventId: number): void {
    this.loading = true;

    this.eventService.getEventById(eventId).subscribe({
      next: (event) => {
        this.evento = {
          eventName: event.eventName || '',
          eventDate: event.eventDate ? new Date(event.eventDate) : null,
          description: event.description || '',
          status: event.status ?? true
        };

        if (event.packages && event.packages.length > 0) {
          this.paquetes = event.packages.map(pkg => ({
            packageId: pkg.packageId,
            packageName: pkg.packageName || '',
            price: pkg.price || 0,
            description: pkg.description || ''
          }));
        }

        this.loading = false;

        this.messageService.add({
          severity: 'info',
          summary: 'Modo Edición',
          detail: 'Editando evento existente'
        });
      },
      error: (error) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar el evento'
        });
        this.router.navigate(['/app/events/event-list']);
      }
    });
  }

  openNewPackage(): void {
    this.isEditingPackage = false;
    this.currentPackage = {
      packageName: '',
      price: 0,
      description: ''
    };
    this.displayPackageDialog = true;
  }

  editPackage(paquete: Paquete): void {
    this.isEditingPackage = true;
    this.editingPackageIndex = this.paquetes.indexOf(paquete);
    this.currentPackage = { ...paquete };
    this.displayPackageDialog = true;
  }

  deletePackage(paquete: Paquete): void {
    const index = this.paquetes.indexOf(paquete);
    if (index > -1) {
      this.paquetes.splice(index, 1);
      this.messageService.add({
        severity: 'info',
        summary: 'Paquete eliminado',
        detail: 'El paquete ha sido eliminado de la lista'
      });
    }
  }

  savePackage(): void {
    if (!this.currentPackage.packageName || !this.currentPackage.packageName.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validación',
        detail: 'El nombre del paquete es obligatorio'
      });
      return;
    }

    if (!this.currentPackage.price || this.currentPackage.price <= 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validación',
        detail: 'El precio debe ser mayor a 0'
      });
      return;
    }

    if (this.isEditingPackage && this.editingPackageIndex !== null) {
      this.paquetes[this.editingPackageIndex] = { ...this.currentPackage };
      this.messageService.add({
        severity: 'success',
        summary: 'Paquete actualizado',
        detail: 'El paquete ha sido actualizado correctamente'
      });
    } else {
      this.paquetes.push({ ...this.currentPackage });
      this.messageService.add({
        severity: 'success',
        summary: 'Paquete agregado',
        detail: 'El paquete ha sido agregado a la lista'
      });
    }

    this.closePackageDialog();
  }

  closePackageDialog(): void {
    this.displayPackageDialog = false;
    this.currentPackage = {
      packageName: '',
      price: 0,
      description: ''
    };
    this.editingPackageIndex = null;
  }

  guardarEvento(): void {
    if (!this.evento.eventName || !this.evento.eventName.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validación',
        detail: 'El nombre del evento es obligatorio'
      });
      return;
    }

    if (!this.evento.eventDate) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validación',
        detail: 'La fecha del evento es obligatoria'
      });
      return;
    }

    if (this.paquetes.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe agregar al menos un paquete'
      });
      return;
    }

    const eventData: EventDTO = {
      eventId: this.eventId,
      eventName: this.evento.eventName,
      eventDate: this.evento.eventDate? new Date(this.evento.eventDate + 'Z') : "",
      description: this.evento.description || '',
      status: this.evento.status,
      packages: this.paquetes.map(p => ({
        packageId: p.packageId,
        packageName: p.packageName,
        price: p.price,
        description: p.description,
        eventId: this.eventId
      }))
    };

    this.loading = true;

    const request = this.isEditMode
      ? this.eventService.updateEvent(eventData)
      : this.eventService.createEvent(eventData);

    request.subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: this.isEditMode
            ? 'El evento ha sido actualizado correctamente'
            : 'El evento ha sido creado correctamente'
        });

        setTimeout(() => {
          this.router.navigate(['/app/events/event-list']);
        }, 1500);
      },
      error: (error) => {
        this.loading = false;

        if (error.error?.hasActiveEvent) {
          this.messageService.add({
            severity: 'error',
            summary: 'Evento Activo Existente',
            detail: error.error.result || 'Ya existe un evento activo. Debes cerrar el evento activo para poder crear uno nuevo',
            life: 6000
          });
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: `No se pudo ${this.isEditMode ? 'actualizar' : 'crear'} el evento. Por favor intente nuevamente.`
          });
        }
      }
    });
  }

  cerrarEvento(): void {
    if (!this.evento.status) {
      this.messageService.add({
        severity: 'info',
        summary: 'Información',
        detail: 'Este evento ya está cerrado'
      });
      return;
    }

    this.confirmationService.confirm({
      message: '¿Está seguro de cerrar este evento? Esta acción desactivará el evento.',
      header: 'Confirmar Cierre',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, cerrar',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.ejecutarCierreEvento();
      }
    });
  }

  private ejecutarCierreEvento(): void {
    this.evento.status = false;

    const eventData: EventDTO = {
      eventId: this.eventId,
      eventName: this.evento.eventName,
      eventDate: this.evento.eventDate? new Date(this.evento.eventDate + 'Z') : "",
      description: this.evento.description || '',
      status: false,
      packages: this.paquetes.map(p => ({
        packageId: p.packageId,
        packageName: p.packageName,
        price: p.price,
        description: p.description,
        eventId: this.eventId
      }))
    };

    this.loading = true;

    this.eventService.updateEvent(eventData).subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Evento Cerrado',
          detail: 'El evento ha sido cerrado exitosamente'
        });

        setTimeout(() => {
          this.router.navigate(['/app/events/event-list']);
        }, 1500);
      },
      error: (error) => {
        this.loading = false;
        this.evento.status = true;

        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cerrar el evento'
        });
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/app/events/event-list']);
  }
}