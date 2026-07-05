import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Dashboard } from './pages/dashboard/dashboard';
import { ProfileSetup } from './pages/profile-setup/profile-setup';
import { PublicProfile } from './pages/public-profile/public-profile';
import { BrowseSkills } from './pages/browse-skills/browse-skills';
import { UserDetail } from './pages/user-detail/user-detail';
import { SessionRequest } from './pages/session-request/session-request';
import { MySessions } from './pages/my-sessions/my-sessions';
import { SessionRoom } from './pages/session-room/session-room';
import { LeaveReview } from './pages/leave-review/leave-review';
import { authGuard, publicGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Public-only routes (redirect to dashboard if already logged in)
  { path: 'login', component: Login, canActivate: [publicGuard] },
  { path: 'register', component: Register, canActivate: [publicGuard] },

  // Protected routes (redirect to login if not authenticated)
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'profile-setup', component: ProfileSetup, canActivate: [authGuard] },
  { path: 'profile/:id', component: PublicProfile, canActivate: [authGuard] },
  { path: 'browse', component: BrowseSkills, canActivate: [authGuard] },
  { path: 'user/:id', component: UserDetail, canActivate: [authGuard] },
  { path: 'session-request/:id', component: SessionRequest, canActivate: [authGuard] },
  { path: 'my-sessions', component: MySessions, canActivate: [authGuard] },
  { path: 'session-room/:id', component: SessionRoom, canActivate: [authGuard] },
  { path: 'review/:sessionId', component: LeaveReview, canActivate: [authGuard] },
];