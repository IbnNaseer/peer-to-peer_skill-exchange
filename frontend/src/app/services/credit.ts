import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class CreditService {
  private apiUrl = 'http://localhost:5000/api/credits';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getHeaders() {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });
  }

  getMyCredits(): Observable<any> {
    return this.http.get(`${this.apiUrl}/my`, {
      headers: this.getHeaders()
    });
  }

  getCreditHistory(): Observable<any> {
    return this.http.get(`${this.apiUrl}/history`, {
      headers: this.getHeaders()
    });
  }
}