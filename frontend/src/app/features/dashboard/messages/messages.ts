import { Component, OnInit, OnDestroy, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UserMessage } from '../notifications/service/generated/model/userMessage';
import { MessageService } from './service/message.service';
import {
  EmployeeDirectoryApi,
  EmployeeDirectoryEntry,
} from '../employees/service/employee-directory-api.service';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './messages.html',
})
export class Messages implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  notifications = signal<UserMessage[]>([]);
  employees = signal<EmployeeDirectoryEntry[]>([]);
  filter = signal<'all' | 'unread' | 'system' | 'users'>('all');
  searchQuery = signal<string>('');

  isComposeModalOpen = signal<boolean>(false);
  composeForm!: FormGroup;

  private fb = inject(FormBuilder);
  private employeeDirectoryApi = inject(EmployeeDirectoryApi);
  messageService = inject(MessageService);

  categories = Object.values(UserMessage.CategoryEnum);
  priorities = ['LOW', 'MEDIUM', 'HIGH'];

  unreadCount = computed(() => this.notifications().filter((n) => !n.read).length);

  filteredNotifications = computed(() => {
    const query = this.searchQuery().toLowerCase();
    return this.notifications().filter((n) => {
      const matchesFilter =
        this.filter() === 'all' ||
        (this.filter() === 'unread' && !n.read) ||
        (this.filter() === 'system' && n.category === UserMessage.CategoryEnum.Alert) ||
        (this.filter() === 'users' && n.category !== UserMessage.CategoryEnum.Alert);

      const matchesSearch =
        (n.subject?.toLowerCase().includes(query) ?? false) ||
        (n.content?.toLowerCase().includes(query) ?? false) ||
        (n.recipientEmail?.toLowerCase().includes(query) ?? false);

      return matchesFilter && matchesSearch;
    });
  });

  ngOnInit(): void {
    this.initForm();
    this.loadMessages();
    this.loadEmployees();
    this.requestNotificationPermission();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initForm(): void {
    this.composeForm = this.fb.group({
      recipientId: [null, Validators.required],
      subject: ['', [Validators.required, Validators.maxLength(100)]],
      content: ['', [Validators.required, Validators.maxLength(1000)]],
      category: [UserMessage.CategoryEnum.General, Validators.required],
      priority: ['MEDIUM', Validators.required],
    });
  }

  openComposeModal(): void {
    this.composeForm.reset({
      category: UserMessage.CategoryEnum.General,
      priority: 'MEDIUM',
    });
    this.isComposeModalOpen.set(true);
  }

  closeComposeModal(): void {
    this.isComposeModalOpen.set(false);
  }

  sendMessage(): void {
    if (this.composeForm.invalid) {
      this.composeForm.markAllAsTouched();
      return;
    }

    const { recipientId, ...dto } = this.composeForm.value;

    this.messageService
      .sendMessage(recipientId, dto)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.closeComposeModal();
          console.log('Message sent successfully!');
        },
        error: (err) => {
          console.error('Failed to send message', err);
        },
      });
  }

  loadMessages(): void {
    this.messageService
      .getMessages()
      .pipe(takeUntil(this.destroy$))
      .subscribe((messages) => {
        this.notifications.set(messages);
      });
  }

  loadEmployees(): void {
    this.employeeDirectoryApi
      .getEmployees()
      .pipe(takeUntil(this.destroy$))
      .subscribe((emps) => {
        this.employees.set(emps);
      });
  }

  markAsRead(id?: string): void {
    if (!id) return;
    this.messageService
      .markAsRead(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.notifications.update((messages) =>
          messages.map((m) => (m.id === id ? { ...m, read: true } : m)),
        );
      });
  }

  markAllAsRead(): void {
    this.messageService
      .markAllAsRead()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.notifications.update((messages) => messages.map((m) => ({ ...m, read: true })));
      });
  }

  deleteNotification(id?: string): void {
    if (!id) return;
    this.messageService
      .deleteMessage(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.notifications.update((messages) => messages.filter((m) => m.id !== id));
      });
  }

  getCategoryColor(category?: UserMessage.CategoryEnum): string {
    if (!category) return 'bg-gray-500';
    const colors: Record<UserMessage.CategoryEnum, string> = {
      [UserMessage.CategoryEnum.Campaign]: 'bg-blue-500',
      [UserMessage.CategoryEnum.Analytics]: 'bg-green-500',
      [UserMessage.CategoryEnum.Alert]: 'bg-red-500',
      [UserMessage.CategoryEnum.Budget]: 'bg-yellow-500',
      [UserMessage.CategoryEnum.Reminder]: 'bg-purple-500',
      [UserMessage.CategoryEnum.Leads]: 'bg-teal-500',
      [UserMessage.CategoryEnum.Expiring]: 'bg-orange-500',
      [UserMessage.CategoryEnum.General]: 'bg-gray-500',
    };
    return colors[category] ?? 'bg-gray-500';
  }

  getCategoryIcon(category?: UserMessage.CategoryEnum): string {
    if (!category) return '💬';
    const icons: Record<UserMessage.CategoryEnum, string> = {
      [UserMessage.CategoryEnum.Campaign]: '📧',
      [UserMessage.CategoryEnum.Analytics]: '📈',
      [UserMessage.CategoryEnum.Alert]: '⚠️',
      [UserMessage.CategoryEnum.Budget]: '💰',
      [UserMessage.CategoryEnum.Reminder]: '📅',
      [UserMessage.CategoryEnum.Leads]: '👥',
      [UserMessage.CategoryEnum.Expiring]: '📦',
      [UserMessage.CategoryEnum.General]: '💬',
    };
    return icons[category] ?? '💬';
  }

  getInitials(name?: string): string {
    if (!name) return 'SY';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  setFilter(filter: 'all' | 'unread' | 'system' | 'users'): void {
    this.filter.set(filter);
  }

  updateSearchQuery(query: string): void {
    this.searchQuery.set(query);
  }

  formatTime(dateString?: string): string {
    if (!dateString) return 'Unknown time';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;
    if (diffMins < 1440) {
      const hours = Math.floor(diffMins / 60);
      return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    }

    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  showNotificationToast(message: UserMessage): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(message.subject || 'New message', {
        body: message.content || '',
        icon: '/assets/icons/notification.png',
      });
    }
  }

  requestNotificationPermission(): void {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  getFilterCount(filter: 'all' | 'unread' | 'system' | 'users'): number {
    if (filter === 'all') return this.notifications().length;
    if (filter === 'unread') return this.unreadCount();
    if (filter === 'system')
      return this.notifications().filter((n) => n.category === UserMessage.CategoryEnum.Alert)
        .length;
    if (filter === 'users')
      return this.notifications().filter((n) => n.category !== UserMessage.CategoryEnum.Alert)
        .length;
    return 0;
  }
}
