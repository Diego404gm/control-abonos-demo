import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SearchStateService {
    filtroMatricula: string = '';
    filtroNombre: string = '';
    filtroGrupo: string = '';
    filtroEstado: boolean | null = null;
    currentPage: number = 0;

    tipoBusqueda: string = '';
    terminoBusqueda: string = '';
    resultados: any[] = [];
    mostrarResultados: boolean = false;
}