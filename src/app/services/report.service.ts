import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = `${environment.apiUrl}/report`;

  constructor(private http: HttpClient) { }

  getGroups(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/groups`);
  }
  
  downloadGroupReport(eventId: number, group: string): Observable<Blob> {
    let params = new HttpParams()
      .set('eventId', eventId.toString())
      .set('group', group);

    return this.http.get(`${this.apiUrl}/download/group`, {
      params: params,
      responseType: 'blob'
    });
  }

  downloadGeneralReport(eventId: number): Observable<Blob> {
    let params = new HttpParams()
        .set('eventId', eventId.toString());
  
    return this.http.get(`${this.apiUrl}/download/general`, {
      params: params,
      responseType: 'blob'
    });
  }
}