import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class SessionService {
  private apiUrl = 'http://localhost:5000/api/sessions';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getHeaders() {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });
  }

  createSession(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data, {
      headers: this.getHeaders()
    });
  }

  getMySessions(): Observable<any> {
    return this.http.get(`${this.apiUrl}/my`, {
      headers: this.getHeaders()
    });
  }

  confirmSession(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/confirm`, data, {
      headers: this.getHeaders()
    });
  }

  completeSession(id: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/complete`, {}, {
      headers: this.getHeaders()
    });
  }

  cancelSession(id: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/cancel`, {}, {
      headers: this.getHeaders()
    });
  }

  updateMeetingLink(id: string, meetingLink: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/link`, { meetingLink }, {
      headers: this.getHeaders()
    });
  }
}