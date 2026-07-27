import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { TagModule } from 'primeng/tag';
import { ReportService } from '../../../services/report.service';
import { EventService } from '../../../services/event.service';

interface DatoPorGrupo {
  matricula: string;
  nombre: string;
  paquetes: string;
  total: number;
  abonado: number;
  saldo: number;
  estatus: string;
}

interface DatoGeneral {
  matricula: string;
  nombre: string;
  grupo: string;
  total: number;
  abonado: number;
  saldo: number;
  fechaLiquidacion: Date | null;
}

@Component({
  selector: 'app-reports-general-group',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    SelectModule,
    TableModule,
    TabViewModule,
    TagModule
  ],
  templateUrl: './reports-general-group.component.html',
  styleUrls: ['./reports-general-group.component.scss']
})
export class ReportsGeneralGroupComponent implements OnInit {
  eventoId: number = 0;
  nombreEvento: string = 'Graduación Julio 2024';
  
  grupoSeleccionado: string = '';
  descargandoGrupo: boolean = false;
  descargandoGeneral: boolean = false;
  loadingGrupos: boolean = false;

  grupos: any[] = [];

  private todosLosDatos: DatoGeneral[] = [
    {
      matricula: '2024001',
      nombre: 'Juan Pérez García',
      grupo: '6A',
      total: 2500.00,
      abonado: 2500.00,
      saldo: 0.00,
      fechaLiquidacion: new Date('2024-03-15')
    },
    {
      matricula: '2024003',
      nombre: 'Carlos Rodríguez Martínez',
      grupo: '6B',
      total: 1500.00,
      abonado: 1500.00,
      saldo: 0.00,
      fechaLiquidacion: new Date('2024-03-10')
    },
    {
      matricula: '2024005',
      nombre: 'Luis González Ramírez',
      grupo: '6C',
      total: 4000.00,
      abonado: 4000.00,
      saldo: 0.00,
      fechaLiquidacion: new Date('2024-03-20')
    },
    {
      matricula: '2024009',
      nombre: 'Roberto Morales Ruiz',
      grupo: '6A',
      total: 1500.00,
      abonado: 800.00,
      saldo: 700.00,
      fechaLiquidacion: null
    },
    {
      matricula: '2024011',
      nombre: 'Jorge Ramírez Soto',
      grupo: '6A',
      total: 2500.00,
      abonado: 1200.00,
      saldo: 1300.00,
      fechaLiquidacion: null
    },
    {
      matricula: '2024002',
      nombre: 'María López Hernández',
      grupo: '6A',
      total: 3500.00,
      abonado: 2000.00,
      saldo: 1500.00,
      fechaLiquidacion: null
    },
    {
      matricula: '2024004',
      nombre: 'Ana Martínez Sánchez',
      grupo: '6B',
      total: 2500.00,
      abonado: 1000.00,
      saldo: 1500.00,
      fechaLiquidacion: null
    },
    {
      matricula: '2024006',
      nombre: 'Carmen Díaz Torres',
      grupo: '6C',
      total: 2000.00,
      abonado: 500.00,
      saldo: 1500.00,
      fechaLiquidacion: null
    },
    {
      matricula: '2024014',
      nombre: 'Gabriela Reyes Luna',
      grupo: '6D',
      total: 4000.00,
      abonado: 2500.00,
      saldo: 1500.00,
      fechaLiquidacion: null
    },
    {
      matricula: '2024008',
      nombre: 'Laura Vargas Castro',
      grupo: '6D',
      total: 5000.00,
      abonado: 3000.00,
      saldo: 2000.00,
      fechaLiquidacion: null
    }
  ];

  constructor(
    private route: ActivatedRoute,
    private reportService: ReportService,
    private eventService: EventService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    
    if (idParam) {
        this.eventoId = Number(idParam);
        this.cargarGrupos();
    } else {
        this.eventService.getActiveEvent().subscribe({
            next: (eventoActivo) => {
                this.eventoId = eventoActivo.eventId!;
                this.nombreEvento = eventoActivo.eventName!;
                this.cargarGrupos();
            },
            error: (err) => console.error('No hay evento activo', err)
        });
    }

    //this.eventoId = Number(this.route.snapshot.paramMap.get('id'));
    /*
    this.route.params.subscribe(params => {
      const id = params['id'];

      if (id) {
        this.eventoId = +id;
        //this.cargarGrupos(this.eventoId);
      } else {
        this.eventoId = 1;
      }
    });
    */
    
    //this.cargarGrupos();
    // this.cargarNombreEvento();
  }

  cargarGrupos(): void {
    this.loadingGrupos = true;
    
    this.reportService.getGroups().subscribe({
      next: (data: string[]) => {
        this.grupos = data.map(grupo => ({
            label: grupo,
            value: grupo
        }));
        this.loadingGrupos = false;
      },
      error: (err) => {
        console.error('Error cargando grupos', err);
        this.loadingGrupos = false;
      }
    });
  }

  getDatosPorGrupo(): DatoPorGrupo[] {
    if (!this.grupoSeleccionado) {
      return [];
    }

    const datosFiltrados = this.todosLosDatos.filter(
      dato => dato.grupo === this.grupoSeleccionado
    );

    return datosFiltrados.map(dato => ({
      matricula: dato.matricula,
      nombre: dato.nombre,
      paquetes: this.obtenerPaquetesDetallados(dato),
      total: dato.total,
      abonado: dato.abonado,
      saldo: dato.saldo,
      estatus: dato.saldo === 0 ? 'Liquidado' : 'Con saldo'
    }));
  }

  getDatosGenerales(): DatoGeneral[] {
    return this.todosLosDatos;
  }

  obtenerPaquetesDetallados(dato: DatoGeneral): string {
    if (dato.total >= 5000) {
      return 'Paquete VIP + 2 invitados';
    } else if (dato.total >= 3500) {
      return 'Paquete Oro + 1 invitado';
    } else if (dato.total >= 2500) {
      return 'Paquete Premium';
    } else {
      return 'Paquete Básico';
    }
  }

  private obtenerFechaFormateada(): string {
    const fecha = new Date();
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    
    return `${year}${month}${day}`;
  }

  descargarReportePorGrupo(): void {
    if (!this.grupoSeleccionado) {
      alert('Por favor selecciona un grupo');
      return;
    }

    this.descargandoGrupo = true;
    console.log("eventoId: " + this.eventoId + ", grupoSeleccionado: " + this.grupoSeleccionado);
    this.reportService.downloadGroupReport(this.eventoId, this.grupoSeleccionado)
      .subscribe({
        next: (blob: Blob) => {
          const url = window.URL.createObjectURL(blob);
          
          const a = document.createElement('a');
          a.href = url;
          
          const fechaActual = this.obtenerFechaFormateada();
          a.download = `Reporte_Grupo_${this.grupoSeleccionado}_${fechaActual}.xlsx`;
          
          document.body.appendChild(a);
          a.click();
          
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
          
          this.descargandoGrupo = false;
        },
        error: (err) => {
          console.error('Error descargando reporte', err);
          alert('Hubo un error al generar el archivo');
          this.descargandoGrupo = false;
        }
      });
  }

  descargarReporteGeneral(): void {
    if (!this.eventoId || this.eventoId === 0) {
      alert('No se ha detectado un evento válido para generar el reporte.');
      return;
    }
  
    this.descargandoGeneral = true;
  
    this.reportService.downloadGeneralReport(this.eventoId)
      .subscribe({
        next: (blob: Blob) => {
          const url = window.URL.createObjectURL(blob);
          
          const a = document.createElement('a');
          a.href = url;
          
          const fechaActual = this.obtenerFechaFormateada();
          a.download = `Reporte_General_${fechaActual}.xlsx`;

          document.body.appendChild(a);
          a.click();
          
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
          
          this.descargandoGeneral = false;
        },
        error: (err) => {
          console.error('Error descargando reporte general', err);
          alert('Hubo un error al generar el archivo general.');
          this.descargandoGeneral = false;
        }
      });
  }
}