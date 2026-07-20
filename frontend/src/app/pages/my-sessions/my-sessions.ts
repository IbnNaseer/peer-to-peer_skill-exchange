import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SessionService } from '../../services/session';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-my-sessions',
  standalone: true,
  imports: [RouterLink, DatePipe, FormsModule],
  templateUrl: './my-sessions.html',
  styleUrl: './my-sessions.scss',
  encapsulation: ViewEncapsulation.None
})
export class MySessions implements OnInit {
  activeTab = 'pending';
  allSessions: any[] = [];
  filteredSessions: any[] = [];
  isLoading = true;
  currentUserId = '';

  // Confirmation form state
  sessionToConfirm: any = null;
  confirmDate = '';
  confirmTime = '';
  confirmLink = '';
  confirmError = '';

  constructor(
    private sessionService: SessionService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const user = this.authService.getUser();
    this.currentUserId = user?._id || user?.id || '';
    this.loadSessions();
  }

  loadSessions() {
    this.isLoading = true;
    this.sessionService.getMySessions().subscribe({
      next: (sessions: any[]) => {
        this.allSessions = sessions;
        this.filterByTab(this.activeTab);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  setTab(tab: string) {
    this.activeTab = tab;
    this.filterByTab(tab);
    this.cdr.detectChanges();
  }

  filterByTab(tab: string) {
    this.filteredSessions = this.allSessions.filter(s => s.status === tab);
    this.cdr.detectChanges();
  }

  getOtherPerson(session: any) {
    if (session.teacherId?._id === this.currentUserId) {
      return { name: session.learnerId?.name, role: 'Teaching' };
    }
    return { name: session.teacherId?.name, role: 'Learning from' };
  }

  openConfirmModal(session: any) {
    this.sessionToConfirm = session;
    this.confirmDate = '';
    this.confirmTime = '';
    this.confirmLink = '';
    this.confirmError = '';
  }

  cancelConfirm() {
    this.sessionToConfirm = null;
  }

  confirmSession() {
    if (!this.confirmDate || !this.confirmTime) {
      this.confirmError = 'Please fill in date and time.';
      return;
    }

    const meetingDateTime = new Date(`${this.confirmDate}T${this.confirmTime}`);

    this.sessionService.confirmSession(this.sessionToConfirm._id, {
      meetingDate: meetingDateTime,
      meetingLink: this.confirmLink
    }).subscribe({
      next: () => {
        this.sessionToConfirm = null;
        this.loadSessions();
      },
      error: (err: any) => console.error(err)
    });
  }

  cancelSession(id: string) {
    this.sessionService.cancelSession(id).subscribe({
      next: () => this.loadSessions(),
      error: (err: any) => console.error(err)
    });
  }

  completeSession(id: string) {
    this.sessionService.completeSession(id).subscribe({
      next: () => this.loadSessions(),
      error: (err: any) => console.error(err)
    });
  }
}