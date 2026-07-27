import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';


export interface GuestDTO {
  guestId?: number;           
  fullName?: string;         
  relationship?: string;      
  cost?: number;             
  studentId?: number;        
}

export interface StudentDTO {
  studentId?: number;         
  registrationNumber?: string; 
  fullName?: string;          
  group?: string;             
  totalOrder?: number;        
  paidAmount?: number;       
  pendingBalance?: number;    
  status?: boolean;           
  eventId?: number;           
  packageId?: number;         
  packageName?: string;       
  guests?: GuestDTO[];        
}

export interface StudentsDTO {
  totalRecords: number;
  totalFiltered: number;
  totalPage: number;
  records: StudentDTO[];
}

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private apiUrl = `${environment.apiUrl}/student`;

  constructor(private http: HttpClient) { }

getStudents(
  eventId?: number, 
  offset: number = 0,
  limit: number = 40,
  search: string = '',
  registrationNumber?: string,
  fullName?: string,
  group?: string,
  status?: boolean
): Observable<StudentsDTO> {
  let params = new HttpParams()
    .set('offset', offset.toString())
    .set('limit', limit.toString());

  if (eventId && eventId > 0) {
    params = params.set('eventId', eventId.toString());
  }

  if (search?.trim()) {
    params = params.set('search', search.trim());
  }

  if (registrationNumber?.trim()) {
    params = params.set('registrationNumber', registrationNumber.trim());
  }

  if (fullName?.trim()) {
    params = params.set('fullName', fullName.trim());
  }

  if (group?.trim()) {
    params = params.set('group', group.trim());
  }

  if (status !== null && status !== undefined) {
    params = params.set('status', status.toString());
  }

  return this.http.get<StudentsDTO>(this.apiUrl, { params });
}
  getStudentById(studentId: number): Observable<StudentDTO> {
    return this.http.get<StudentDTO>(`${this.apiUrl}/${studentId}`);
  }

  createStudent(student: StudentDTO): Observable<any> {
    return this.http.post(this.apiUrl, student);
  }

  updateStudent(student: StudentDTO): Observable<any> {
    return this.http.put(this.apiUrl, student);
  }

  deleteStudent(studentId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${studentId}`);
  }
}