import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { CreditService } from '../../services/credit';
import { SessionService } from '../../services/session';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  encapsulation: ViewEncapsulation.None
})
export class Dashboard implements OnInit {
  user: any = null;
  credits: number = 0;
  sessions: any[] = [];
  pendingSessions: number = 0;
  completedSessions: number = 0;

  constructor(
    private authService: AuthService,
    private creditService: CreditService,
    private sessionService: SessionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.user = this.authService.getUser();
    this.loadCredits();
    this.loadSessions();
  }

  loadCredits() {
    this.creditService.getMyCredits().subscribe({
      next: (res) => {
        this.credits = res.credits;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  loadSessions() {
    this.sessionService.getMySessions().subscribe({
      next: (res) => {
        this.sessions = res;
        this.pendingSessions = res.filter((s: any) => s.status === 'pending').length;
        this.completedSessions = res.filter((s: any) => s.status === 'completed').length;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }
}