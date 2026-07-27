import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UserDataService {
  private users: any[] = [];

  constructor() {
    const savedUsers = localStorage.getItem('users');
    if (savedUsers) {
      this.users = JSON.parse(savedUsers);
    }
  }

  addUser(user: any): void {
    this.users.push(user);
    this.saveToLocalStorage();
  }

  getUsers(): any[] {
    return this.users;
  }

  private saveToLocalStorage(): void {
    localStorage.setItem('users', JSON.stringify(this.users));
  }
}
