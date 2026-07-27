import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TooltipModule } from 'primeng/tooltip';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { StudentService, StudentDTO } from '../../../services/student.service';
import { EventService, PackageDTO } from '../../../services/event.service';

interface Paquete {
  id: number;
  nombre: string;
  precio: number;
  descripcion: string;
}

interface Invitado {
  guestId?: number;
  nombre: string;
  parentesco: string;
  costo: number;
}

interface Estudiante {
  matricula: string;
  nombreCompleto: string;
  grupo: string;
}

@Component({
  selector: 'app-register-student',
  standalone: true,
  imports: [
    ButtonModule,
    FormsModule,
    InputTextModule,
    SelectModule,
    CommonModule,
    TableModule,
    CardModule,
    TooltipModule,
    InputNumberModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './register-student.component.html',
  styleUrls: ['./register-student.component.scss']
})
export class RegisterStudentComponent implements OnInit {
  eventoId: number = 0;
  eventoNombre: string = '';
  isEditMode: boolean = false;
  studentId?: number;

  estudiante: Estudiante = {
    matricula: '',
    nombreCompleto: '',
    grupo: ''
  };

  paquetesDisponibles: Paquete[] = [];

  paqueteSeleccionado: Paquete | null = null;

  invitados: Invitado[] = [];

  totalInvitados: number = 0;
  totalOrden: number = 0;
  loading: boolean = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private studentService: StudentService,
    private eventService: EventService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const eventId = params['eventId'];
      const studentId = params['studentId'];

      if (eventId) {
        this.eventoId = +eventId;

        if (studentId) {
          this.isEditMode = true;
          this.studentId = +studentId;
        }

        this.loadEventoData();
      } else {
        this.loadActiveEvent();
      }
    });
  }

  loadActiveEvent(): void {
    this.loading = true;

    this.eventService.getActiveEvent().subscribe({
      next: (event) => {
        this.eventoId = event.eventId || 0;
        this.eventoNombre = event.eventName || '';

        if (this.eventoId > 0) {
          this.loadEventoData();
        }
      },
      error: (error) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Sin Evento Activo',
          detail: 'No hay eventos activos. Por favor, crea o activa un evento primero.',
          sticky: true
        });

        setTimeout(() => {
          this.router.navigate(['/app/events/event-list']);
        }, 3000);
      }
    });
  }

  loadEventoData(): void {
    this.loading = true;

    this.eventService.getEventById(this.eventoId).subscribe({
      next: (event) => {
        this.eventoNombre = event.eventName || '';

        if (event.packages && event.packages.length > 0) {
          this.paquetesDisponibles = event.packages.map(pkg => ({
            id: pkg.packageId || 0,
            nombre: pkg.packageName || '',
            precio: pkg.price || 0,
            descripcion: pkg.description || ''
          }));
        }

        if (this.isEditMode && this.studentId) {
          this.loadStudentData(this.studentId);
        } else {
          this.loading = false;
        }
      },
      error: (error) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar el evento'
        });
      }
    });
  }

  loadStudentData(studentId: number): void {
    this.studentService.getStudentById(studentId).subscribe({
      next: (student) => {
        this.estudiante = {
          matricula: student.registrationNumber || '',
          nombreCompleto: student.fullName || '',
          grupo: student.group || ''
        };

        if (student.packageId) {
          this.paqueteSeleccionado = this.paquetesDisponibles.find(p => p.id === student.packageId) || null;
        }

        if (student.guests && student.guests.length > 0) {
          this.invitados = student.guests.map(g => ({
            guestId: g.guestId,
            nombre: g.fullName || '',
            parentesco: g.relationship || '',
            costo: g.cost || 0
          }));
        }

        this.calcularTotal();
        this.loading = false;

        this.messageService.add({
          severity: 'info',
          summary: 'Modo Edición',
          detail: 'Editando estudiante existente'
        });
      },
      error: (error) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar el estudiante'
        });
        this.router.navigate(['/app/students/event-student-list', this.eventoId]);
      }
    });
  }

  onPaqueteChange(): void {
    this.calcularTotal();
  }

  agregarInvitado(): void {
    this.invitados.push({
      nombre: '',
      parentesco: '',
      costo: 500.00
    });
    this.calcularTotal();
  }

  eliminarInvitado(index: number): void {
    this.invitados.splice(index, 1);
    this.calcularTotal();
  }

  calcularTotal(): void {
    this.totalInvitados = this.invitados.reduce((sum, inv) => sum + (inv.costo || 0), 0);
    const precioPaquete = this.paqueteSeleccionado?.precio || 0;
    this.totalOrden = precioPaquete + this.totalInvitados;
  }

  guardarEstudiante(): void {
    if (!this.estudiante.matricula || !this.estudiante.matricula.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Campo Obligatorio',
        detail: 'La matrícula es obligatoria'
      });
      return;
    }

    if (this.estudiante.matricula.trim().length < 3) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Matrícula Inválida',
        detail: 'La matrícula debe tener al menos 3 caracteres'
      });
      return;
    }

    if (!/^\d+$/.test(this.estudiante.matricula.trim())) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Matrícula Inválida',
        detail: 'La matrícula solo puede contener números'
      });
      return;
    }

    if (!this.estudiante.nombreCompleto || !this.estudiante.nombreCompleto.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Campo Obligatorio',
        detail: 'El nombre completo es obligatorio'
      });
      return;
    }

    if (this.estudiante.nombreCompleto.trim().length < 3) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Nombre Inválido',
        detail: 'El nombre debe tener al menos 3 caracteres'
      });
      return;
    }

    if (!this.estudiante.grupo || !this.estudiante.grupo.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Campo Obligatorio',
        detail: 'El grupo es obligatorio'
      });
      return;
    }

    if (!this.paqueteSeleccionado) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Paquete Requerido',
        detail: 'Debe seleccionar un paquete'
      });
      return;
    }

    for (let i = 0; i < this.invitados.length; i++) {
      const inv = this.invitados[i];

      if (!inv.nombre || !inv.nombre.trim()) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Invitado Incompleto',
          detail: `El invitado #${i + 1} debe tener un nombre`
        });
        return;
      }

      if (!inv.parentesco || !inv.parentesco.trim()) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Invitado Incompleto',
          detail: `El invitado #${i + 1} debe tener un parentesco`
        });
        return;
      }

      if (!inv.costo || inv.costo <= 0) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Costo Inválido',
          detail: `El costo del invitado #${i + 1} debe ser mayor a 0`
        });
        return;
      }
    }

    if (this.totalOrden <= 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Total Inválido',
        detail: 'El total de la orden debe ser mayor a 0'
      });
      return;
    }

    const payload: StudentDTO = {
      studentId: this.studentId,
      registrationNumber: this.estudiante.matricula.trim(),
      fullName: this.estudiante.nombreCompleto.trim(),
      group: this.estudiante.grupo.trim(),
      eventId: this.eventoId,
      packageId: this.paqueteSeleccionado.id,
      totalOrder: this.totalOrden,
      paidAmount: 0,
      status: true,
      guests: this.invitados.map(inv => ({
        guestId: inv.guestId,
        fullName: inv.nombre.trim(),
        relationship: inv.parentesco.trim(),
        cost: inv.costo
      }))
    };

    this.loading = true;

    const request = this.isEditMode
      ? this.studentService.updateStudent(payload)
      : this.studentService.createStudent(payload);

    request.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: this.isEditMode
            ? 'El estudiante ha sido actualizado correctamente'
            : 'El estudiante ha sido registrado correctamente'
        });

        setTimeout(() => {
          this.router.navigate(['/app/students/event-student-list', this.eventoId]);
        }, 1500);
      },
      error: (error) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.error?.result ?? 'Ocurrió un error al guardar el estudiante'
        });
      }
    });
  }

  soloNumeros(event: KeyboardEvent): boolean {
    return /[0-9]/.test(event.key);
  }

  cancelar(): void {
    this.router.navigate(['/app/students/event-student-list', this.eventoId]);
  }
}