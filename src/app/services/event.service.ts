import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';

// Interfaces DTOs
export interface PackageDTO {
  packageId?: number;
  eventId?: number;
  packageName?: string;
  price?: number;
  description?: string;
}

export interface EventDTO {
  eventId?: number;
  eventName?: string;
  description?: string;
  eventDate?: Date | string;
  createdDate?: Date | string;
  status?: boolean;
  packages?: PackageDTO[];
}

export interface EventsDTO {
  totalRecords: number;
  totalFiltered: number;
  totalPage: number;
  records: EventDTO[];
}

@Injectable({
  providedIn: 'root'
})
export class EventService {

  constructor() {
    this.initializeDemoData();
  }
  private storageKey = 'events';

  private getStorageEvents(): EventDTO[] {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
  }

  private saveStorageEvents(events: EventDTO[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(events));
  }
  private initializeDemoData(): void {

    if (localStorage.getItem(this.storageKey)) {
      return;
    }

    const demoEvents: EventDTO[] = [
      {
        eventId: 1,
        eventName: 'Graduación Ingeniería',
        description: 'Ceremonia de graduación generación 2026.',
        eventDate: new Date('2026-08-15'),
        createdDate: new Date(),
        status: true,
        packages: [
          {
            packageId: 1,
            eventId: 1,
            packageName: 'Paquete Básico',
            price: 350,
            description: '10 fotografías impresas'
          },
          {
            packageId: 2,
            eventId: 1,
            packageName: 'Paquete Premium',
            price: 750,
            description: 'Álbum + fotografías digitales'
          }
        ]
      },
      {
        eventId: 2,
        eventName: 'Festival Cultural',
        description: 'Presentaciones artísticas y culturales.',
        eventDate: new Date('2026-10-20'),
        createdDate: new Date(),
        status: false,
        packages: [
          {
            packageId: 3,
            eventId: 2,
            packageName: 'Acceso General',
            price: 250,
            description: 'Entrada al evento'
          }
        ]
      },
      {
        eventId: 3,
        eventName: 'Conferencia de Tecnología',
        description: 'Conferencia anual de desarrollo de software.',
        eventDate: new Date('2026-11-12'),
        createdDate: new Date(),
        status: false,
        packages: [
          {
            packageId: 4,
            eventId: 3,
            packageName: 'Pase Completo',
            price: 1200,
            description: 'Acceso a todas las conferencias'
          }
        ]
      }
    ];

    this.saveStorageEvents(demoEvents);
  }
  getEvents(
    offset: number = 0,
    limit: number = 40,
    search: string = '',
    eventDate?: Date,
    status?: boolean

  ): Observable<EventsDTO> {

    let events = this.getStorageEvents();

    console.log(events);
    if (search.trim()) {
      events = events.filter(x =>
        x.eventName?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (status !== undefined && status !== null) {
      events = events.filter(x => x.status === status);
    }

    if (eventDate) {
      const date = eventDate.toISOString().split('T')[0];

      events = events.filter(x => {
        if (!x.eventDate) return false;

        return new Date(x.eventDate).toISOString().split('T')[0] === date;
      });
    }

    const total = events.length;

    const paged = events.slice(offset, offset + limit);

    return of({
      totalRecords: total,
      totalFiltered: total,
      totalPage: Math.ceil(total / limit),
      records: paged
    });

  }
  getEventById(eventId: number): Observable<EventDTO> {

    const event = this.getStorageEvents().find(x => x.eventId === eventId);

    return of(event ?? {});
  }

  getActiveEvent(): Observable<EventDTO> {

    const event = this.getStorageEvents().find(x => x.status === true);

    return of(event ?? {});
  }

  createEvent(event: EventDTO): Observable<any> {

  const events = this.getStorageEvents();

  
  const activeEvent = events.find(x => x.status === true);

  if (activeEvent && event.status === true) {

  return throwError(() => ({
    error: {
      hasActiveEvent: true,
      result: 'Ya existe un evento activo. Debes cerrarlo antes de crear uno nuevo.'
    }
  }));

}


  const newId =
    events.length > 0
      ? Math.max(...events.map(x => x.eventId ?? 0)) + 1
      : 1;


  event.eventId = newId;
  event.createdDate = new Date();


  if (event.status === undefined) {
    event.status = true;
  }


  events.push(event);

  this.saveStorageEvents(events);


  return of({
    success: true,
    data: event
  });
}

  updateEvent(event: EventDTO): Observable<any> {

    const events = this.getStorageEvents();

    const index = events.findIndex(x => x.eventId === event.eventId);

    if (index !== -1) {
      events[index] = event;
      this.saveStorageEvents(events);
    }

    return of(event);
  }

  deleteEvent(eventId: number): Observable<any> {

    const events = this.getStorageEvents()
      .filter(x => x.eventId !== eventId);

    this.saveStorageEvents(events);

    return of(true);
  }
}