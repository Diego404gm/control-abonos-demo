import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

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
  private apiUrl = `${environment.apiUrl}/event`;

  constructor(private http: HttpClient) { }

  getEvents(offset: number = 0, limit: number = 40, search: string = '', eventDate?: Date, status?: boolean): Observable<EventsDTO> {
    let params = new HttpParams()
      .set('offset', offset.toString())
      .set('limit', limit.toString());

    if (search?.trim()) {
      params = params.set('search', search.trim());
    }

    if (eventDate) {
      params = params.set('eventDate', eventDate.toISOString());
    }

    if (status !== null && status !== undefined) {
      params = params.set('status', status.toString());
    }

    return this.http.get<EventsDTO>(this.apiUrl, { params });
  }

  getEventById(eventId: number): Observable<EventDTO> {
    return this.http.get<EventDTO>(`${this.apiUrl}/${eventId}`);
  }
  getActiveEvent(): Observable<EventDTO> {
    return this.http.get<EventDTO>(`${this.apiUrl}/active`);
  }
  createEvent(event: EventDTO): Observable<any> {
    return this.http.post(this.apiUrl, event);
  }

  updateEvent(event: EventDTO): Observable<any> {
    return this.http.put(this.apiUrl, event);
  }

  deleteEvent(eventId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${eventId}`);
  }
}