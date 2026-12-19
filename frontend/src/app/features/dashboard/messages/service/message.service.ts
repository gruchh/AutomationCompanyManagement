import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { UserMessage } from '../../notifications/service/generated/model/userMessage';

@Injectable({
  providedIn: 'root',
})
export class MessageService {
  private apiUrl = `${environment.api.notificationServiceUrl}/api/notifications/messages`;
  private employeeApiUrl = `${environment.api.employeeServiceUrl}/api/employees`;

  private http = inject(HttpClient);

  getMessages(): Observable<UserMessage[]> {
    return this.http.get<UserMessage[]>(this.apiUrl);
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

  sendMessage(
    recipientId: number,
    dto: {
      subject: string;
      content: string;
      category: string;
      priority: string;
    },
  ): Observable<void> {
    return this.http.post<void>(`${this.employeeApiUrl}/${recipientId}/messages`, dto);
  }
}
