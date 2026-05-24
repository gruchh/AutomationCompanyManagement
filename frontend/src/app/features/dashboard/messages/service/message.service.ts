import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { UserMessage } from '../../notifications/service/generated/model/userMessage';

@Injectable({
  providedIn: 'root',
})
export class MessageService {
  private apiUrl = `${environment.api.baseUrl}/messages`;
  private wsUrl = environment.api.baseUrl.replace('http', 'ws').replace('/api', '');
  private messageSubject = new Subject<UserMessage>();
  private webSocket?: WebSocket;

  http = inject(HttpClient);

  constructor() {
    this.initializeWebSocket();
  }

  private initializeWebSocket(): void {
    this.webSocket = new WebSocket(`${this.wsUrl}/ws/messages`);

    this.webSocket.onmessage = (event) => {
      const message: UserMessage = JSON.parse(event.data);
      this.messageSubject.next(message);
    };

    this.webSocket.onerror = (error) => console.error('WebSocket error:', error);

    this.webSocket.onclose = () => {
      console.log('WebSocket connection closed');
      setTimeout(() => this.initializeWebSocket(), 5000);
    };
  }

  getMessages(): Observable<UserMessage[]> {
    return this.http.get<UserMessage[]>(this.apiUrl);
  }

  getMessageStream(): Observable<UserMessage> {
    return this.messageSubject.asObservable();
  }

  markAsRead(id: string): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/read`, {});
  }

  markAllAsRead(): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/read-all`, {});
  }

  deleteMessage(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  sendMessage(params: {
    recipientEmail: string;
    subject: string;
    content: string;
    category: string;
    priority: string;
  }): Observable<any> {
    return this.http.post(this.apiUrl, params);
  }

  disconnect(): void {
    this.webSocket?.close();
  }
}