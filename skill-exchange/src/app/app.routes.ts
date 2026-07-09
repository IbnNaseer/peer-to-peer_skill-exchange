import { Routes } from '@angular/router';
import { authGuard, publicGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Public-only routes (redirect to dashboard if already logged in)
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then(m => m.Login),
    canActivate: [publicGuard]
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register').then(m => m.Register),
    canActivate: [publicGuard]
  },

  // Protected routes (redirect to login if not authenticated)
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [authGuard]
  },
  {
    path: 'profile-setup',
    loadComponent: () => import('./pages/profile-setup/profile-setup').then(m => m.ProfileSetup),
    canActivate: [authGuard]
  },
  {
    path: 'profile/:id',
    loadComponent: () => import('./pages/public-profile/public-profile').then(m => m.PublicProfile),
    canActivate: [authGuard]
  },
  {
    path: 'browse',
    loadComponent: () => import('./pages/browse-skills/browse-skills').then(m => m.BrowseSkills),
    canActivate: [authGuard]
  },
  {
    path: 'user/:id',
    loadComponent: () => import('./pages/user-detail/user-detail').then(m => m.UserDetail),
    canActivate: [authGuard]
  },
  {
    path: 'session-request/:id',
    loadComponent: () => import('./pages/session-request/session-request').then(m => m.SessionRequest),
    canActivate: [authGuard]
  },
  {
    path: 'my-sessions',
    loadComponent: () => import('./pages/my-sessions/my-sessions').then(m => m.MySessions),
    canActivate: [authGuard]
  },
  {
    path: 'session-room/:id',
    loadComponent: () => import('./pages/session-room/session-room').then(m => m.SessionRoom),
    canActivate: [authGuard]
  },
  {
    path: 'review/:sessionId',
    loadComponent: () => import('./pages/leave-review/leave-review').then(m => m.LeaveReview),
    canActivate: [authGuard]
  },
];
