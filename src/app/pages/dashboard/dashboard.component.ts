import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MenuModule } from 'primeng/menu';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { ProgressBarModule } from 'primeng/progressbar';

@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        CardModule,
        ChartModule,
        ButtonModule,
        TableModule,
        TagModule,
        MenuModule,
        AvatarModule,
        BadgeModule,
        ProgressBarModule
    ],
})
export class Dashboard implements OnInit {
    chartData: any;
    chartOptions: any;
    periodo: string = 'mes';
    menu: any = null;

    pieChartData: any;
    pieChartOptions: any;

    menuItems = [
        { label: 'Exportar Reporte', icon: 'pi pi-fw pi-download' },
        { label: 'Ver Detalles', icon: 'pi pi-fw pi-eye' }
    ];

    citas = [
        {
            hora: '09:00',
            periodo: 'AM',
            cliente: 'Jorge Méndez',
            servicio: 'Instalación de Calentador',
            direccion: 'Col. Contry',
            estado: 'Confirmada'
        },
        {
            hora: '11:30',
            periodo: 'AM',
            cliente: 'Patricia Soto',
            servicio: 'Reparación de Fuga',
            direccion: 'Av. Lincoln',
            estado: 'Confirmada'
        },
        {
            hora: '02:00',
            periodo: 'PM',
            cliente: 'Fernando Ruiz',
            servicio: 'Destape de Drenaje',
            direccion: 'Col. Obispado',
            estado: 'Pendiente'
        },
        {
            hora: '04:30',
            periodo: 'PM',
            cliente: 'Sandra López',
            servicio: 'Mantenimiento Preventivo',
            direccion: 'Residencial Cumbres',
            estado: 'Confirmada'
        },
        {
            hora: '06:00',
            periodo: 'PM',
            cliente: 'Ricardo Torres',
            servicio: 'Instalación de Lavabo',
            direccion: 'Col. Del Valle',
            estado: 'Pendiente'
        }
    ];
    ordenes = [
        {
            numero: 'ORD-2458',
            cliente: 'María González',
            direccion: 'Av. Constitución 234',
            servicio: 'Fuga de agua',
            tecnico: 'Juan Pérez',
            monto: '1,250',
            estado: 'En Progreso'
        },
        {
            numero: 'ORD-2457',
            cliente: 'Carlos Ramírez',
            direccion: 'Calle Morelos 567',
            servicio: 'Instalación WC',
            tecnico: 'Pedro López',
            monto: '2,800',
            estado: 'Completado'
        },
        {
            numero: 'ORD-2456',
            cliente: 'Ana Martínez',
            direccion: 'Blvd. Díaz Ordaz 890',
            servicio: 'Destape drenaje',
            tecnico: 'Luis García',
            monto: '850',
            estado: 'Completado'
        },
        {
            numero: 'ORD-2455',
            cliente: 'Roberto Silva',
            direccion: 'Col. Del Valle 123',
            servicio: 'Emergencia - Inundación',
            tecnico: 'Juan Pérez',
            monto: '3,500',
            estado: 'Urgente'
        },
        {
            numero: 'ORD-2454',
            cliente: 'Laura Hernández',
            direccion: 'Residencial Los Pinos',
            servicio: 'Mantenimiento calentador',
            tecnico: 'Pedro López',
            monto: '1,100',
            estado: 'Pendiente'
        }
    ];

    servicios = [
        {
            nombre: 'Reparación de Fugas',
            categoria: 'Reparaciones',
            cantidad: 145,
            porcentaje: 72,
            color: 'text-blue-500',
            barColor: 'bg-blue-500'
        },
        {
            nombre: 'Destape de Drenajes',
            categoria: 'Mantenimiento',
            cantidad: 98,
            porcentaje: 49,
            color: 'text-cyan-500',
            barColor: 'bg-cyan-500'
        },
        {
            nombre: 'Instalación de WC',
            categoria: 'Instalaciones',
            cantidad: 87,
            porcentaje: 44,
            color: 'text-green-500',
            barColor: 'bg-green-500'
        },
        {
            nombre: 'Reparación Calentador',
            categoria: 'Reparaciones',
            cantidad: 76,
            porcentaje: 38,
            color: 'text-orange-500',
            barColor: 'bg-orange-500'
        },
        {
            nombre: 'Cambio de Tuberías',
            categoria: 'Instalaciones',
            cantidad: 54,
            porcentaje: 27,
            color: 'text-purple-500',
            barColor: 'bg-purple-500'
        },
        {
            nombre: 'Atención Emergencias',
            categoria: 'Urgencias',
            cantidad: 42,
            porcentaje: 21,
            color: 'text-red-500',
            barColor: 'bg-red-500'
        }
    ];

    tecnicos = [
        {
            nombre: 'Juan Pérez',
            iniciales: 'JP',
            avatarColor: '#3B82F6',
            ubicacion: 'Zona Centro',
            disponible: false,
            estado: 'En Servicio',
            ordenesHoy: 4
        },
        {
            nombre: 'Pedro López',
            iniciales: 'PL',
            avatarColor: '#10B981',
            ubicacion: 'San Pedro',
            disponible: true,
            estado: 'Disponible',
            ordenesHoy: 3
        },
        {
            nombre: 'Luis García',
            iniciales: 'LG',
            avatarColor: '#F59E0B',
            ubicacion: 'Guadalupe',
            disponible: false,
            estado: 'En Servicio',
            ordenesHoy: 5
        },
        {
            nombre: 'Miguel Torres',
            iniciales: 'MT',
            avatarColor: '#8B5CF6',
            ubicacion: 'Apodaca',
            disponible: true,
            estado: 'Disponible',
            ordenesHoy: 2
        },
        {
            nombre: 'Roberto Ruiz',
            iniciales: 'RR',
            avatarColor: '#EF4444',
            ubicacion: 'Escobedo',
            disponible: false,
            estado: 'En Descanso',
            ordenesHoy: 6
        }
    ];

    productos = [
        {
            nombre: 'Tubería PVC 1/2"',
            categoria: 'Tuberías',
            icono: 'pi pi-circle',
            stockActual: 45,
            stockMinimo: 100,
            nivelPorcentaje: 45,
            estado: 'Stock Bajo'
        },
        {
            nombre: 'WC Standard Blanco',
            categoria: 'Sanitarios',
            icono: 'pi pi-box',
            stockActual: 8,
            stockMinimo: 15,
            nivelPorcentaje: 53,
            estado: 'Stock Bajo'
        },
        {
            nombre: 'Llave de Paso 1/2"',
            categoria: 'Accesorios',
            icono: 'pi pi-cog',
            stockActual: 150,
            stockMinimo: 50,
            nivelPorcentaje: 100,
            estado: 'Óptimo'
        },
        {
            nombre: 'Codo PVC 90° 3/4"',
            categoria: 'Conexiones',
            icono: 'pi pi-angle-right',
            stockActual: 280,
            stockMinimo: 200,
            nivelPorcentaje: 100,
            estado: 'Óptimo'
        },
        {
            nombre: 'Soldadura PVC',
            categoria: 'Adhesivos',
            icono: 'pi pi-bolt',
            stockActual: 12,
            stockMinimo: 30,
            nivelPorcentaje: 40,
            estado: 'Stock Bajo'
        },
        {
            nombre: 'Teflón para Rosca',
            categoria: 'Selladores',
            icono: 'pi pi-sync',
            stockActual: 85,
            stockMinimo: 50,
            nivelPorcentaje: 100,
            estado: 'Óptimo'
        },
        {
            nombre: 'Lavabo con Pedestal',
            categoria: 'Sanitarios',
            icono: 'pi pi-inbox',
            stockActual: 3,
            stockMinimo: 10,
            nivelPorcentaje: 30,
            estado: 'Crítico'
        },
        {
            nombre: 'Flexibles para Lavabo',
            categoria: 'Accesorios',
            icono: 'pi pi-link',
            stockActual: 95,
            stockMinimo: 60,
            nivelPorcentaje: 100,
            estado: 'Óptimo'
        }
    ];

    ngOnInit() {
        this.actualizarDatos();

        this.chartOptions = {
            maintainAspectRatio: false,
            aspectRatio: 0.8,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom'
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#495057'
                    },
                    grid: {
                        color: '#ebedef'
                    }
                },
                y: {
                    ticks: {
                        color: '#495057',
                        callback: function (value: any) {
                            return '$' + value.toLocaleString();
                        }
                    },
                    grid: {
                        color: '#ebedef'
                    }
                }
            }
        };

        this.pieChartData = {
            labels: ['Reparaciones', 'Instalaciones', 'Mantenimiento', 'Emergencias'],
            datasets: [
                {
                    data: [221, 163, 133, 73],
                    backgroundColor: [
                        '#42A5F5',
                        '#66BB6A',
                        '#FFA726',
                        '#EF5350'
                    ],
                    hoverBackgroundColor: [
                        '#64B5F6',
                        '#81C784',
                        '#FFB74D',
                        '#E57373'
                    ]
                }
            ]
        };

        this.pieChartOptions = {
            maintainAspectRatio: false,
            aspectRatio: 1,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        color: '#495057',
                        usePointStyle: true,
                        padding: 15
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context: any) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} servicios (${percentage}%)`;
                        }
                    }
                }
            }
        };
    }

    actualizarDatos() {
        this.chartData = {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'Reparaciones',
                    backgroundColor: '#42A5F5',
                    data: [12500, 15200, 13800, 16400, 14900, 18200]
                },
                {
                    label: 'Instalaciones',
                    backgroundColor: '#66BB6A',
                    data: [8200, 9500, 11200, 10800, 12400, 13600]
                },
                {
                    label: 'Mantenimiento',
                    backgroundColor: '#FFA726',
                    data: [5400, 6100, 5800, 7200, 6900, 7800]
                },
                {
                    label: 'Emergencias',
                    backgroundColor: '#EF5350',
                    data: [3200, 4100, 3800, 4500, 5200, 5680]
                }
            ]
        };
    }

    getEstadoOrdenSeverity(estado: string): string {
        switch (estado) {
            case 'Completado':
                return 'success';
            case 'En Progreso':
                return 'info';
            case 'Pendiente':
                return 'warning';
            case 'Urgente':
                return 'danger';
            default:
                return 'secondary';
        }
    }

    getEstadoTecnicoSeverity(estado: string): string {
        switch (estado) {
            case 'Disponible':
                return 'success';
            case 'En Servicio':
                return 'info';
            case 'En Descanso':
                return 'warning';
            default:
                return 'secondary';
        }
    }

    getEstadoInventarioSeverity(estado: string): string {
        switch (estado) {
            case 'Óptimo':
                return 'success';
            case 'Stock Bajo':
                return 'warning';
            case 'Crítico':
                return 'danger';
            default:
                return 'secondary';
        }
    }
    getCitaSeverity(estado: string): string {
        switch (estado) {
            case 'Confirmada':
                return 'success';
            case 'Pendiente':
                return 'warning';
            case 'Cancelada':
                return 'danger';
            default:
                return 'info';
        }
    }
}