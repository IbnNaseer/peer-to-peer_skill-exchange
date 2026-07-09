import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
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
  isLoading = true;

  constructor(
    private authService: AuthService,
    private creditService: CreditService,
    private sessionService: SessionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.user = this.authService.getUser();
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.isLoading = true;

    forkJoin({
      credits: this.creditService.getMyCredits(),
      sessions: this.sessionService.getMySessions()
    }).subscribe({
      next: ({ credits, sessions }) => {
        this.credits = credits.credits;
        this.sessions = sessions;
        this.pendingSessions = sessions.filter((s: any) => s.status === 'pending').length;
        this.completedSessions = sessions.filter((s: any) => s.status === 'completed').length;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Dashboard load error:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
