import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { User } from '../models/user';
import { DataService } from './data.service';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  // Now point to Node.js middleware instead of Spring Boot
  private readonly usersUrl = 'http://localhost:3031/spring/users';
  private readonly baseUrl = 'http://localhost:3031/spring';
  private users: User[] = [];
  private usersLoaded = new BehaviorSubject<boolean>(false);
  private loginStatusSubject: BehaviorSubject<{ email: string, isLoggedIn: boolean }>;

  constructor(private http: HttpClient, private dataService: DataService) {
    this.loginStatusSubject = new BehaviorSubject<{ email: string, isLoggedIn: boolean }>({ email: '', isLoggedIn: false });
  }

  getLoginStatus() {
    return this.loginStatusSubject.asObservable();
  }

  getLoginStatusValue() {
    return this.loginStatusSubject.getValue();
  }

  loadUsers(): Observable<User[]> {
    console.log('ClientService: GET', this.usersUrl);
    return this.http.get<User[]>(this.usersUrl).pipe(
      tap(users => {
        console.log('ClientService: loaded users', users);
        this.users = users;
        this.usersLoaded.next(true);
      })
    );
  }

  usersLoaded$() {
    return this.usersLoaded.asObservable();
  }

  findUserByEmail(email: string): User | undefined {
    return this.users.find(
      user => user.email.toLowerCase() === email.toLowerCase()
    );
  }

  validateUser(email: string, password: string): boolean {
    return this.users.some(
      user =>
        user.email.toLowerCase() === email.toLowerCase() &&
        user.password === password
    );
  }

  checkEmailExists(email: string): Observable<User[]> {
    const normalized = email ? encodeURIComponent(email.trim().toLowerCase()) : '';
    const url = `${this.usersUrl}?email=${normalized}`;
    console.log('ClientService: checking email via', url);
    return this.http.get<User[]>(url);
  }

  getUserDataByEmail(email: string): Observable<any[]> {
    const normalized = email ? email.trim().toLowerCase() : '';
    return this.dataService.getUserDataByEmail(normalized);
  }

  register(registrationData: any): Observable<any> {
    console.log('ClientService: delegating register to DataService via Node middleware', registrationData);
    return this.dataService.registerClient(registrationData);
  }

  updateLoginStatus(email: string, isLoggedIn: boolean): void {
    const status = { email, isLoggedIn };
    this.loginStatusSubject.next(status);
  }

  logout(clientId: string) {
    this.http.post(`${this.baseUrl}/logout`, { clientId }, { responseType: 'text' }).subscribe({
      next: () => {
        console.log('Logged out successfully via Node middleware');
        this.updateLoginStatus('', false);
      },
      error: (err) => console.error('Logout failed via Node middleware', err)
    });
  }

  updateUserBalance(clientId: string, amount: number): Observable<any> {
    const url = `${this.usersUrl}/${clientId}/balance`;
    console.log(`ClientService: updating balance via Node middleware for clientId ${clientId} with amount ${amount}`);
    return this.http.patch(url, { amount }, { responseType: 'json' });
  }
}