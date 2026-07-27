import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';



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


  constructor() {
    this.initializeDemoData();
  }
  private storageKey = 'students';

  private getStorageStudents(): StudentDTO[] {
    const data = localStorage.getItem(this.storageKey);

    return data ? JSON.parse(data) : [];
  }

  private saveStorageStudents(students: StudentDTO[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(students));
  }
  private initializeDemoData(): void {

  if (localStorage.getItem(this.storageKey)) {
    return;
  }

  const students: StudentDTO[] = [
    {
      studentId: 1,
      registrationNumber: 'A001',
      fullName: 'Juan Pérez',
      group: '8A',
      totalOrder: 500,
      paidAmount: 300,
      pendingBalance: 200,
      status: true,
      eventId: 1,
      packageId: 1,
      packageName: 'Paquete Básico',
      guests: []
    },
    {
      studentId: 2,
      registrationNumber: 'A002',
      fullName: 'María López',
      group: '8A',
      totalOrder: 750,
      paidAmount: 750,
      pendingBalance: 0,
      status: true,
      eventId: 1,
      packageId: 2,
      packageName: 'Paquete Premium',
      guests: []
    },
    {
      studentId: 3,
      registrationNumber: 'A003',
      fullName: 'Carlos Ramírez',
      group: '7B',
      totalOrder: 350,
      paidAmount: 100,
      pendingBalance: 250,
      status: true,
      eventId: 1,
      packageId: 1,
      packageName: 'Paquete Básico',
      guests: []
    }
  ];

  this.saveStorageStudents(students);
}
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

    let students = this.getStorageStudents();


    
    if (eventId && eventId > 0) {
      students = students.filter(x => x.eventId === eventId);
    }


    
    if (search.trim()) {
      students = students.filter(x =>
        x.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        x.registrationNumber?.toLowerCase().includes(search.toLowerCase())
      );
    }


    
    if (registrationNumber?.trim()) {
      students = students.filter(x =>
        x.registrationNumber?.toLowerCase()
          .includes(registrationNumber.toLowerCase())
      );
    }


    
    if (fullName?.trim()) {
      students = students.filter(x =>
        x.fullName?.toLowerCase()
          .includes(fullName.toLowerCase())
      );
    }


    
    if (group?.trim()) {
      students = students.filter(x =>
        x.group?.toLowerCase()
          .includes(group.toLowerCase())
      );
    }


    
    if (status !== undefined && status !== null) {
      students = students.filter(x =>
        x.status === status
      );
    }


    const total = students.length;


    const records = students.slice(
      offset,
      offset + limit
    );


    return of({
      totalRecords: total,
      totalFiltered: total,
      totalPage: Math.ceil(total / limit),
      records
    });
  }
  getStudentById(studentId: number): Observable<StudentDTO> {

    const student = this.getStorageStudents()
      .find(x => x.studentId === studentId);

    return of(student ?? {});
  }

  createStudent(student: StudentDTO): Observable<any> {

    const students = this.getStorageStudents();

    const newId =
      students.length > 0
        ? Math.max(...students.map(x => x.studentId ?? 0)) + 1
        : 1;

    student.studentId = newId;

    student.pendingBalance =
      (student.totalOrder ?? 0) - (student.paidAmount ?? 0);

    student.guests ??= [];

    students.push(student);

    this.saveStorageStudents(students);

    return of(student);
  }

  updateStudent(student: StudentDTO): Observable<any> {

    const students = this.getStorageStudents();

    const index = students.findIndex(x => x.studentId === student.studentId);

    if (index !== -1) {

      student.pendingBalance =
        (student.totalOrder ?? 0) - (student.paidAmount ?? 0);

      students[index] = student;

      this.saveStorageStudents(students);
    }

    return of(student);
  }

  deleteStudent(studentId: number): Observable<any> {

    const students = this.getStorageStudents()
      .filter(x => x.studentId !== studentId);

    this.saveStorageStudents(students);

    return of(true);
  }
}