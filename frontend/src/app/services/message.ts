import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private apiUrl = 'http://localhost:5000/api/messages';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getHeaders() {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });
  }

  getMessages(sessionId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${sessionId}`, {
      headers: this.getHeaders()
    });
  }

  sendMessage(sessionId: string, data: { content?: string; fileUrl?: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/${sessionId}`, data, {
      headers: this.getHeaders()
    });
  }
}
