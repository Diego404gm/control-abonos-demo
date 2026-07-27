import { Component, OnInit, OnDestroy } from '@angular/core'; 
import { Router, ActivatedRoute } from '@angular/router';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { Subject, Subscription } from 'rxjs'; 
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { StudentService, StudentDTO } from '../../../services/student.service';
import { EventService } from '../../../services/event.service';
import { OrderService } from '../../../services/order.service';
import { SearchStateService } from '../../../services/searchstate.service';

interface Estudiante {
  studentId?: number;
  registrationNumber: string;
  fullName: string;
  group: string;
  totalOrder: number;
  paidAmount: number;
  pendingBalance: number;
  status: boolean;
  packageName?: string;
}

@Component({
  selector: 'app-event-student-list',
  imports: [
    ButtonModule,
    FormsModule,
    InputTextModule,
    SelectModule,
    CommonModule,
    TableModule,
    CardModule,
    TooltipModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './event-student-list.component.html',
  styleUrls: ['./event-student-list.component.scss']
})
export class EventStudentListComponent implements OnInit {
  eventoId: number = 0;
  eventoNombre: string = '';

  filtroMatricula: string = '';
  filtroNombre: string = '';
  filtroGrupo: string = '';
  filtroEstado: boolean | null = null;

  estados = [
    { label: 'Todos', value: null },
    { label: 'Liquidado', value: true },
    { label: 'Con saldo', value: false }
  ];

  estudiantes: Estudiante[] = [];
  loading: boolean = false;
  totalRecords: number = 0;
  currentPage: number = 0;
  pageSize: number = 10;
  private searchSubject = new Subject<void>();
  private searchSubscription!: Subscription;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private studentService: StudentService,
    private eventService: EventService,
    private orderService: OrderService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private searchState: SearchStateService
  ) { }

  ngOnInit(): void {
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(400), // Espera 1 segundo de inactividad
      //distinctUntilChanged() // Opcional: evita buscar si el valor no cambió (requeriría pasar el valor, aquí lo hacemos simple)
    ).subscribe(() => {
      this.buscarEstudiantes();
    });

    this.route.params.subscribe(params => {
      const id = params['eventId'];
      if (id) {
        this.eventoId = +id;
      } else {
        this.loadActiveEvent();
      }
    });
  }

  // 2. Método que será llamado con cada tecla (keyup)
  onSearchInput(): void {
    this.searchSubject.next();
  }

  // 3. Método para cuando cambia el select de estado (búsqueda inmediata o con debounce, tú decides. Aquí la hacemos con el subject para usar el debounce, o directo)
  onEstadoChange(): void {
    this.buscarEstudiantes(); // Si quieres que sea inmediato al cambiar el select
    // this.searchSubject.next(); // Si prefieres que también pase por el debounce
  }

  // 4. Limpiar la suscripción para evitar memory leaks
  ngOnDestroy(): void {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
  }

  loadActiveEvent(): void {
    this.loading = true;
    this.eventService.getActiveEvent().subscribe({
      next: (event) => {
        this.eventoId = event.eventId || 0;
        this.eventoNombre = event.eventName || '';

        if (this.eventoId > 0) {
          this.loadEstudiantes();
        }
      },
      error: (error) => {
        this.loading = false;
        this.messageService.add({
          severity: 'warn',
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

  loadEstudiantes(): void {
    if (!this.eventoId || this.eventoId <= 0) {
      return;
    }

    this.loading = true;

    const offset = this.currentPage * this.pageSize;

    this.studentService.getStudents(
      this.eventoId,
      offset,
      this.pageSize,
      '',
      this.filtroMatricula || undefined,
      this.filtroNombre || undefined,
      this.filtroGrupo || undefined,
      this.filtroEstado ?? undefined
    ).subscribe({
      next: (response) => {
        this.estudiantes = response.records.map(student => ({
          studentId: student.studentId,
          registrationNumber: student.registrationNumber || '',
          fullName: student.fullName || '',
          group: student.group || '',
          totalOrder: student.totalOrder || 0,
          paidAmount: student.paidAmount || 0,
          pendingBalance: student.pendingBalance || 0,
          status: student.status ?? true,
          packageName: student.packageName
        }));

        this.totalRecords = response.totalRecords;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;

        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los estudiantes'
        });
      }
    });
  }

  buscarEstudiantes(): void {
    this.currentPage = 0;
    this.loadEstudiantes();
  }

  limpiarFiltros(): void {
    this.filtroMatricula = '';
    this.filtroNombre = '';
    this.filtroGrupo = '';
    this.filtroEstado = null;
    this.currentPage = 0;
    this.loadEstudiantes();
  }

  registrarEstudiante(): void {
    if (this.eventoId > 0) {
      this.router.navigate(['/app/students/register-student']);
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Atención',
        detail: 'No hay un evento activo para registrar estudiantes'
      });
    }
  }

  verOrden(estudiante: Estudiante): void {
    
    this.searchState.tipoBusqueda = '';
    this.searchState.terminoBusqueda = '';
    this.searchState.resultados = [];
    this.searchState.mostrarResultados = false;

    this.searchState.filtroMatricula = this.filtroMatricula;
    this.searchState.filtroNombre = this.filtroNombre;
    this.searchState.filtroGrupo = this.filtroGrupo;
    this.searchState.filtroEstado = this.filtroEstado;
    this.searchState.currentPage = this.currentPage;

    this.orderService.getOrderByStudent(estudiante.studentId!).subscribe({
      next: (data) => {
        this.router.navigate(['/app/orders-and-payments/order-detail', data.orderId]);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo obtener la orden' });
      }
    });
  }

  editarEstudiante(estudiante: Estudiante): void {
    this.router.navigate(['/app/students/register-student', this.eventoId, estudiante.studentId]);
  }

  eliminarEstudiante(estudiante: Estudiante): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar al estudiante "${estudiante.fullName}"?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      accept: () => {
        if (estudiante.studentId) {
          this.studentService.deleteStudent(estudiante.studentId).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Eliminado',
                detail: 'El estudiante ha sido eliminado correctamente'
              });
              this.loadEstudiantes();
            },
            error: (error) => {
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'No se pudo eliminar el estudiante'
              });
            }
          });
        }
      }
    });
  }

  exportarGeneral(): void {
    this.messageService.add({
      severity: 'info',
      summary: 'Exportar',
      detail: 'Función en desarrollo'
    });
  }

  exportarPorGrupo(): void {
    this.messageService.add({
      severity: 'info',
      summary: 'Exportar',
      detail: 'Función en desarrollo'
    });
  }

getEstadoSeverity(estudiante: Estudiante): "success" | "warning" | "danger" | "info" | "secondary" | "contrast" | undefined {
    return estudiante.pendingBalance === 0 ? 'success' : 'danger';
}

  getEstadoLabel(estudiante: Estudiante): string {
    return estudiante.pendingBalance === 0 ? 'Liquidado' : 'Con saldo';
  }

  onPageChange(event: any): void {
    this.currentPage = event.first / event.rows;
    this.pageSize = event.rows;
    this.loadEstudiantes();
  }
}