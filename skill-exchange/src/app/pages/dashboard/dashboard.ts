import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../services/auth';
import { CreditService } from '../../services/credit';
import { SessionService } from '../../services/session';
import { UserService } from '../../services/user';

interface ActivityItem {
  type: 'request_sent' | 'request_received' | 'confirmed' | 'earned' | 'spent' | 'cancelled';
  title: string;
  sub: string;
  time: Date;
  icon: string;
  colorClass: string;
}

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
  isLoading = true;

  // Stats Card Totals
  upcomingCount = 0;
  completedCount = 0;
  ratingAverage = 0;
  newRequestsCount = 0;

  // Lists
  upcomingSessionsList: any[] = [];
  recentActivitiesList: ActivityItem[] = [];
  recommendedSkillsList: any[] = [];

  constructor(
    private authService: AuthService,
    private creditService: CreditService,
    private sessionService: SessionService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.user = this.authService.getUser();
    this.ratingAverage = this.user?.rating || 0;
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.isLoading = true;
    const currentUserId = this.user?._id || this.user?.id || '';

    forkJoin({
      credits: this.creditService.getMyCredits(),
      sessions: this.sessionService.getMySessions(),
      history: this.creditService.getCreditHistory(),
      users: this.userService.getAllUsers()
    }).subscribe({
      next: ({ credits, sessions, history, users }) => {
        this.credits = credits.credits;

        // 1. Compile Stats
        this.upcomingCount = sessions.filter((s: any) => s.status === 'confirmed').length;
        this.completedCount = sessions.filter((s: any) => s.status === 'completed').length;
        
        // New requests are pending requests where the current user is the teacher
        this.newRequestsCount = sessions.filter((s: any) => 
          s.status === 'pending' && s.teacherId?._id === currentUserId
        ).length;

        // 2. Upcoming Sessions List (confirmed ones, max 3)
        this.upcomingSessionsList = sessions
          .filter((s: any) => s.status === 'confirmed')
          .slice(0, 3);

        // 3. Dynamic Recent Activity Timeline
        this.compileActivityFeed(sessions, history, currentUserId);

        // 4. Dynamic Recommended Skills (Filter other users, pick a couple of their skills Have)
        this.compileRecommendations(users, currentUserId);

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

  private compileActivityFeed(sessions: any[], history: any[], currentUserId: string) {
    const activities: ActivityItem[] = [];

    // Map credit transactions
    history.forEach((tx: any) => {
      const isEarned = tx.toUserId?._id === currentUserId || tx.toUserId === currentUserId;
      const otherPerson = isEarned ? tx.fromUserId?.name : tx.toUserId?.name;
      
      if (isEarned) {
        activities.push({
          type: 'earned',
          title: `Credits earned from teaching`,
          sub: `+${tx.amount} Credits earned from session with ${otherPerson || 'Learner'}`,
          time: new Date(tx.createdAt),
          icon: '🪙',
          colorClass: 'earned'
        });
      } else {
        activities.push({
          type: 'spent',
          title: `Credits spent on learning`,
          sub: `-${tx.amount} Credits spent on session with ${otherPerson || 'Teacher'}`,
          time: new Date(tx.createdAt),
          icon: '💳',
          colorClass: 'spent'
        });
      }
    });

    // Map important session changes
    sessions.forEach((s: any) => {
      const isLearner = s.learnerId?._id === currentUserId;
      const partnerName = isLearner ? s.teacherId?.name : s.learnerId?.name;

      if (s.status === 'pending') {
        if (isLearner) {
          activities.push({
            type: 'request_sent',
            title: 'Requested a new session',
            sub: `Sent session request for "${s.skill}" to ${partnerName}`,
            time: new Date(s.createdAt),
            icon: '✉️',
            colorClass: 'pending'
          });
        } else {
          activities.push({
            type: 'request_received',
            title: 'Received session request',
            sub: `${partnerName} requested to learn "${s.skill}" from you`,
            time: new Date(s.createdAt),
            icon: '🔔',
            colorClass: 'new'
          });
        }
      } else if (s.status === 'confirmed') {
        activities.push({
          type: 'confirmed',
          title: 'Session confirmed & scheduled',
          sub: `Session for "${s.skill}" scheduled with ${partnerName}`,
          time: new Date(s.updatedAt),
          icon: '📅',
          colorClass: 'confirmed'
        });
      } else if (s.status === 'cancelled') {
        activities.push({
          type: 'cancelled',
          title: 'Session cancelled',
          sub: `Session request for "${s.skill}" was cancelled`,
          time: new Date(s.updatedAt),
          icon: '❌',
          colorClass: 'cancelled'
        });
      }
    });

    // Sort descending by date, slice to top 5
    this.recentActivitiesList = activities
      .sort((a, b) => b.time.getTime() - a.time.getTime())
      .slice(0, 5);
  }

  private compileRecommendations(users: any[], currentUserId: string) {
    const recommendations: any[] = [];

    // Filter out current user and grab people with skills
    const otherUsers = users.filter((u: any) => u._id !== currentUserId && u.id !== currentUserId);

    otherUsers.forEach((u: any) => {
      if (u.skillsHave && u.skillsHave.length > 0) {
        u.skillsHave.forEach((skill: string) => {
          recommendations.push({
            skillName: skill,
            teacherName: u.name,
            teacherPhoto: u.photo,
            teacherId: u._id,
            rating: u.rating || 4.5,
            reviewsCount: 12 + Math.floor(Math.random() * 20), // mock clean review counts
            credits: 1
          });
        });
      }
    });

    // Default mock recommendations in case database is empty
    if (recommendations.length === 0) {
      this.recommendedSkillsList = [
        { skillName: 'JavaScript Basics', teacherName: 'Ali Raza', rating: 4.7, reviewsCount: 32, credits: 1 },
        { skillName: 'React.js Development', teacherName: 'Ahmed Ali', rating: 4.8, reviewsCount: 28, credits: 1 },
        { skillName: 'UI/UX Design in Figma', teacherName: 'Fatima Zahra', rating: 4.9, reviewsCount: 45, credits: 1 },
        { skillName: 'Python Fundamentals', teacherName: 'Usman K.', rating: 4.6, reviewsCount: 30, credits: 1 }
      ];
    } else {
      // Pick up to 6 recommended skills randomly to make it dynamic
      this.recommendedSkillsList = recommendations
        .sort(() => 0.5 - Math.random())
        .slice(0, 6);
    }
  }

  getPartnerName(session: any): string {
    const currentUserId = this.user?._id || this.user?.id || '';
    if (session.teacherId?._id === currentUserId) {
      return session.learnerId?.name || 'Learner';
    }
    return session.teacherId?.name || 'Teacher';
  }

  getPartnerPhoto(session: any): string {
    const currentUserId = this.user?._id || this.user?.id || '';
    const BACKEND_URL = 'http://localhost:5000';
    const photo = session.teacherId?._id === currentUserId
      ? session.learnerId?.photo
      : session.teacherId?.photo;

    if (!photo) return '';
    return photo.startsWith('http') || photo.startsWith('data:')
      ? photo
      : `${BACKEND_URL}${photo}`;
  }

  getSkillRecommendationIcon(skillName: string): string {
    const name = skillName.toLowerCase();
    if (name.includes('js') || name.includes('javascript') || name.includes('node') || name.includes('web')) {
      return '💻';
    }
    if (name.includes('design') || name.includes('figma') || name.includes('ui') || name.includes('paint') || name.includes('art')) {
      return '🎨';
    }
    if (name.includes('python') || name.includes('code') || name.includes('programming')) {
      return '🐍';
    }
    if (name.includes('guitar') || name.includes('music') || name.includes('piano') || name.includes('sing')) {
      return '🎵';
    }
    if (name.includes('spanish') || name.includes('english') || name.includes('speak') || name.includes('lang')) {
      return '🗣️';
    }
    return '💡';
  }

  formatActivityTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) {
      return `${diffMins || 1}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else {
      return `${diffDays}d ago`;
    }
  }
}

