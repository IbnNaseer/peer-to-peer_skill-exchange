import { Component, OnInit, ChangeDetectorRef, HostListener } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { AuthService } from './services/auth';
import { ThemeService } from './services/theme';
import { SessionService } from './services/session';
import { CreditService } from './services/credit';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    @if (isLoggedIn()) {
      <div class="dashboard-layout">
        <!-- Sidebar Backdrop Overlay -->
        <div class="sidebar-overlay" [class.show]="isSidebarOpen" (click)="closeSidebar()"></div>

        <!-- Sidebar Navigation (Pop-up Drawer) -->
        <aside class="sidebar" [class.open]="isSidebarOpen">
          <div class="sidebar-brand">
            <span class="logo-icon icon icon-lg"><svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></span>
            <h2>SkillExchange</h2>
          </div>
          
          <nav class="sidebar-menu">
            <a routerLink="/dashboard" routerLinkActive="active" class="menu-item" (click)="closeSidebar()">
              <span class="item-icon icon icon-md"><svg viewBox="0 0 24 24"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg></span>
              <span class="item-text">Dashboard</span>
            </a>
            
            <a routerLink="/browse" routerLinkActive="active" class="menu-item" (click)="closeSidebar()">
              <span class="item-icon icon icon-md"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg></span>
              <span class="item-text">Browse Skills</span>
            </a>

            <a routerLink="/my-sessions" routerLinkActive="active" class="menu-item" (click)="closeSidebar()">
              <span class="item-icon icon icon-md"><svg viewBox="0 0 24 24"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg></span>
              <span class="item-text">My Sessions</span>
            </a>

            <a routerLink="/profile-setup" routerLinkActive="active" class="menu-item" (click)="closeSidebar()">
              <span class="item-icon icon icon-md"><svg viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span>
              <span class="item-text">Profile</span>
            </a>

            <!-- Dynamic Navigation Items Sourced to Real Modals -->
            <a (click)="openWallet(); closeSidebar()" class="menu-item">
              <span class="item-icon icon icon-md"><svg viewBox="0 0 24 24"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg></span>
              <span class="item-text">Credits</span>
            </a>

            <a (click)="openMessages(); closeSidebar()" class="menu-item">
              <span class="item-icon icon icon-md"><svg viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg></span>
              <span class="item-text">Messages</span>
            </a>

            <a (click)="openSettings(); closeSidebar()" class="menu-item">
              <span class="item-icon icon icon-md"><svg viewBox="0 0 24 24"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg></span>
              <span class="item-text">Settings</span>
            </a>
          </nav>

          <div class="sidebar-footer">
            <button class="btn-logout" (click)="logout()">
              <span class="item-icon icon icon-md"><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg></span>
              <span class="item-text">Logout</span>
            </button>
          </div>
        </aside>

        <!-- Main Content Area -->
        <div class="main-content">
          <!-- Top Header Bar -->
          <header class="top-header">
            <div class="header-left">
              <button class="hamburger-btn" (click)="toggleSidebar($event)" aria-label="Toggle Sidebar" title="Navigation Menu">
                <span class="icon icon-lg"><svg viewBox="0 0 24 24"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg></span>
              </button>
              <button class="btn-back" (click)="goBack()" title="Go Back" aria-label="Go Back">
                <span class="icon icon-md"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></span>
              </button>
              <div class="search-bar">
                <span class="search-icon icon icon-sm"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg></span>
                <input 
                  type="text" 
                  placeholder="Search skills, users..." 
                  (keyup.enter)="onSearch($event)"
                />
              </div>
            </div>
            
            <div class="header-right">
              <!-- Theme Toggle -->
              <button 
                class="theme-toggle-btn" 
                (click)="themeService.toggleTheme()" 
                [title]="themeService.isDark() ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
              >
                <span class="icon icon-md">
                  @if (themeService.isDark()) {
                    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
                  } @else {
                    <svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
                  }
                </span>
              </button>

              <!-- Notifications Bell & Dropdown -->
              <div class="notifications-container">
                <button class="notifications-bell" (click)="toggleNotifications($event)" [attr.aria-expanded]="showNotifications">
                  <span class="icon icon-md"><svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></span>
                  @if (unreadCount > 0) {
                    <span class="bell-badge">{{ unreadCount }}</span>
                  }
                </button>

                @if (showNotifications) {
                  <div class="notifications-dropdown" (click)="$event.stopPropagation()">
                    <div class="dropdown-header">
                      <h3>Notifications</h3>
                      @if (unreadCount > 0) {
                        <button class="btn-clear" (click)="markAllRead()">Mark all read</button>
                      }
                    </div>
                    <div class="dropdown-body">
                      @for (notif of notifications; track notif.id) {
                        <div class="notif-item" [class.unread]="!notif.read" (click)="onNotifClick(notif)">
                          <span class="notif-icon icon icon-md" [innerHTML]="notif.icon"></span>
                          <div class="notif-info">
                            <span class="notif-title">{{ notif.title }}</span>
                            <p class="notif-msg">{{ notif.message }}</p>
                            <span class="notif-time">{{ notif.time | date:'shortTime' }}</span>
                          </div>
                        </div>
                      }
                      @if (notifications.length === 0) {
                        <div class="empty-notifications">
                          <span class="icon icon-2xl" style="color:var(--text-muted)"><svg viewBox="0 0 24 24"><path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5"/><path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><line x1="2" x2="22" y1="2" y2="22"/></svg></span>
                          <p>You're all caught up!</p>
                        </div>
                      }
                    </div>
                  </div>
                }
              </div>

              <!-- Profile Quickview -->
              <div class="profile-quickview" routerLink="/profile-setup">
                <div class="avatar-small">
                  @if (userPhoto) {
                    <img [src]="userPhoto" alt="Avatar" />
                  } @else {
                    <span class="icon icon-md" style="color:var(--text-muted)"><svg viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span>
                  }
                </div>
                <div class="profile-names">
                  <span class="name">{{ userName }}</span>
                  <span class="sub">View Profile</span>
                </div>
              </div>
            </div>
          </header>

          <!-- Dynamic Page Outlet -->
          <main class="content-body">
            <router-outlet></router-outlet>
          </main>
        </div>

        <!-- ─── Dynamic Modal Overlays ─── -->

        <!-- Wallet Modal -->
        @if (showWallet) {
          <div class="modal-overlay" (click)="closeAllModals()">
            <div class="modal-card" (click)="$event.stopPropagation()">
              <div class="modal-header">
                <h2>Credits</h2>
                <button class="btn-close-modal" (click)="closeAllModals()">&times;</button>
              </div>
              <div class="modal-body">
                <div class="wallet-balance-box">
                  <span class="label">Available Credits</span>
                  <span class="value">{{ credits }}</span>
                </div>
                
                <h3 class="history-title">Transaction Ledger</h3>
                <div class="tx-history-list">
                  @for (tx of transactionsList; track tx._id) {
                    <div class="tx-history-item">
                      <div class="tx-left">
                        <span class="tx-badge icon icon-sm">
                          @if (isTxEarned(tx)) {
                            <svg viewBox="0 0 24 24" style="color:var(--success)"><path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="M21 12h-6"/><path d="M21 8h-4"/><path d="M21 16h-8"/></svg>
                          } @else {
                            <svg viewBox="0 0 24 24" style="color:var(--error)"><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/><path d="M21 12h-6"/><path d="M21 8h-4"/><path d="M21 16h-8"/></svg>
                          }
                        </span>
                        <div class="tx-details">
                          <span class="tx-name">{{ getTxPartnerName(tx) }}</span>
                          <span class="tx-desc">{{ isTxEarned(tx) ? 'Earned from teaching' : 'Spent on learning' }}</span>
                          <span class="tx-date">{{ tx.createdAt | date:'mediumDate' }}</span>
                        </div>
                      </div>
                      <span class="tx-amount" [class.earned]="isTxEarned(tx)">
                        {{ isTxEarned(tx) ? '+' : '-' }}{{ tx.amount }} Credits
                      </span>
                    </div>
                  }
                  @if (transactionsList.length === 0) {
                    <p class="empty-notifications">No transactions logged yet.</p>
                  }
                </div>
              </div>
            </div>
          </div>
        }

        <!-- Messages Modal -->
        @if (showMessages) {
          <div class="modal-overlay" (click)="closeAllModals()">
            <div class="modal-card" (click)="$event.stopPropagation()">
              <div class="modal-header">
                <h2>Recent Conversations</h2>
                <button class="btn-close-modal" (click)="closeAllModals()">&times;</button>
              </div>
              <div class="modal-body">
                <div class="conversations-list">
                  @for (conv of conversationsList; track conv._id) {
                    <div class="conversation-item">
                      <div class="conv-left">
                        <span class="conv-avatar icon icon-md"><svg viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg></span>
                        <div class="conv-details">
                          <span class="conv-name">{{ getConvPartnerName(conv) }}</span>
                          <span class="conv-skill">Subject: {{ conv.skill }}</span>
                        </div>
                      </div>
                      <button class="btn-open-chat" (click)="openChatRoom(conv._id)">Chat</button>
                    </div>
                  }
                  @if (conversationsList.length === 0) {
                    <div class="empty-notifications">
                      <span class="icon icon-2xl" style="color:var(--text-muted)"><svg viewBox="0 0 24 24"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg></span>
                      <p>No active scheduled sessions with chatrooms.</p>
                      <a routerLink="/browse" (click)="closeAllModals()" class="btn-clear" style="margin-top:8px;">Find Session Partners</a>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>
        }

        <!-- Settings Modal -->
        @if (showSettings) {
          <div class="modal-overlay" (click)="closeAllModals()">
            <div class="modal-card" (click)="$event.stopPropagation()">
              <div class="modal-header">
                <h2>Account Settings</h2>
                <button class="btn-close-modal" (click)="closeAllModals()">&times;</button>
              </div>
              <div class="modal-body">
                <div class="settings-list">
                  <div class="setting-item">
                    <div class="setting-info">
                      <span class="setting-title">Display Theme</span>
                      <p class="setting-desc">Switch between Dark and Light color schemes.</p>
                    </div>
                    <button class="btn-setting-toggle" (click)="themeService.toggleTheme()">
                      @if (themeService.isDark()) {
                        <span class="icon icon-sm"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg></span> Light
                      } @else {
                        <span class="icon icon-sm"><svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg></span> Dark
                      }
                    </button>
                  </div>

                  <div class="setting-item">
                    <div class="setting-info">
                      <span class="setting-title">Notification Cache</span>
                      <p class="setting-desc">Clear locally cached notification read state history.</p>
                    </div>
                    <button class="btn-setting-action" (click)="clearNotificationsCache()">Clear Cache</button>
                  </div>

                  <div class="setting-item border-none">
                    <div class="setting-info">
                      <span class="setting-title">Account Holder</span>
                      <p class="setting-desc">Logged in user: <strong>{{ userName }}</strong></p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        }

      </div>
    } @else {
      <!-- Clean Login / Register Canvas -->
      <div class="auth-layout">
        <router-outlet></router-outlet>
      </div>
    }
  `,
  styles: [`
    // Sidebar Structure & Design
    .sidebar {
      width: 260px;
      background-color: var(--sidebar-bg);
      color: var(--sidebar-text);
      display: flex;
      flex-direction: column;
      height: 100vh;
      position: fixed;
      top: 0;
      left: -280px; /* Hidden offscreen by default */
      padding: 24px 16px;
      box-shadow: 4px 0 16px rgba(0,0,0,0.3);
      z-index: 1100;
      transition: left 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      &.open {
        left: 0; /* Slide in drawer */
      }
    }

    .sidebar-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background-color: rgba(0, 0, 0, 0.5);
      z-index: 1050;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.3s ease, visibility 0.3s ease;
      backdrop-filter: blur(2px);

      &.show {
        opacity: 1;
        visibility: visible;
      }
    }
    
    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 12px 28px 12px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      margin-bottom: 24px;
    }
    
    .logo-icon {
      color: var(--sidebar-text-active);
    }
    
    .sidebar-brand h2 {
      font-size: 1.3rem;
      font-weight: 700;
      color: var(--sidebar-text-active);
    }
    
    .sidebar-menu {
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex-grow: 1;
    }
    
    .menu-item {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 16px;
      border-radius: 8px;
      font-size: 0.95rem;
      font-weight: 500;
      cursor: pointer;
      color: var(--sidebar-text);
      transition: all 0.2s ease;
    }
    
    .menu-item:hover, .mock-item:hover {
      background-color: var(--sidebar-hover);
      color: var(--sidebar-text-active);
    }
    
    .menu-item.active {
      background-color: var(--sidebar-active);
      color: var(--sidebar-text-active);
      font-weight: 600;
    }
    
    .item-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      color: inherit;
    }
    
    .mock-item {
      opacity: 0.85;
    }
    
    .sidebar-footer {
      border-top: 1px solid rgba(255,255,255,0.08);
      padding-top: 16px;
    }
    
    .btn-logout {
      width: 100%;
      background: none;
      border: none;
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 16px;
      border-radius: 8px;
      font-size: 0.95rem;
      font-weight: 500;
      cursor: pointer;
      color: var(--sidebar-text);
      text-align: left;
      transition: all 0.2s ease;
    }
    
    .btn-logout:hover {
      background-color: rgba(239, 68, 68, 0.15);
      color: #ef4444;
    }

    // Top Header Styles
    .top-header {
      height: 70px;
      background-color: var(--surface);
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 32px;
      position: sticky;
      top: 0;
      z-index: 90;
      box-shadow: var(--shadow);
    }
    
    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-grow: 1;
      max-width: 540px;
    }

    .btn-back {
      width: 38px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: var(--surface-raised);
      border: 1px solid var(--border);
      color: var(--text-primary);
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.2s ease;
      flex-shrink: 0;

      &:hover {
        background-color: var(--accent-dim);
        color: var(--accent);
        border-color: var(--accent-border);
      }
    }
    
    .hamburger-btn {
      width: 38px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: var(--surface-raised);
      border: 1px solid var(--border);
      color: var(--text-primary);
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.2s ease;
      flex-shrink: 0;

      &:hover {
        background-color: var(--accent-dim);
        color: var(--accent);
        border-color: var(--accent-border);
      }
    }
    
    .search-bar {
      position: relative;
      width: 100%;
    }
    
    .search-icon {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    
    .search-bar input {
      width: 100%;
      padding: 10px 16px 10px 42px;
      border-radius: 20px;
      border: 1px solid var(--border);
      background-color: var(--bg);
      color: var(--text-primary);
      outline: none;
      font-size: 0.9rem;
      transition: all 0.2s ease;
    }
    
    .search-bar input:focus {
      border-color: var(--accent);
      background-color: var(--surface);
      box-shadow: 0 0 0 3px var(--accent-dim);
    }
    
    .header-right {
      display: flex;
      align-items: center;
      gap: 24px;
    }
    
    .theme-toggle-btn {
      background: none;
      border: none;
      font-size: 1.25rem;
      cursor: pointer;
      padding: 4px;
      border-radius: 50%;
      transition: background-color 0.2s;
    }
    
    .theme-toggle-btn:hover {
      background-color: var(--accent-dim);
    }
    
    .notifications-container {
      position: relative;
    }
    
    .notifications-bell {
      background: none;
      border: none;
      font-size: 1.3rem;
      cursor: pointer;
      position: relative;
      padding: 6px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-primary);
      transition: background-color 0.2s;
    }
    
    .notifications-bell:hover {
      background-color: var(--accent-dim);
    }
    
    .bell-badge {
      position: absolute;
      top: -2px;
      right: -2px;
      background-color: var(--error);
      color: white;
      font-size: 0.7rem;
      font-weight: 700;
      padding: 2px 5px;
      border-radius: 10px;
      line-height: 1;
    }
    
    .notifications-dropdown {
      position: absolute;
      top: 45px;
      right: 0;
      width: 320px;
      background-color: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      box-shadow: var(--shadow);
      z-index: 1000;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: fadeIn 0.2s ease-out;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-5px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    .dropdown-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 16px;
      border-bottom: 1px solid var(--border);
      background-color: var(--surface-raised);
    }
    
    .dropdown-header h3 {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    
    .btn-clear {
      background: none;
      border: none;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--accent);
      cursor: pointer;
    }
    
    .btn-clear:hover {
      text-decoration: underline;
    }
    
    .dropdown-body {
      max-height: 350px;
      overflow-y: auto;
    }
    
    .notif-item {
      display: flex;
      gap: 12px;
      padding: 14px 16px;
      border-bottom: 1px solid var(--border-subtle);
      cursor: pointer;
      text-align: left;
      transition: background-color 0.2s;
    }
    
    .notif-item:hover {
      background-color: var(--surface-raised);
    }
    
    .notif-item.unread {
      background-color: var(--accent-dim);
      border-left: 3px solid var(--accent);
    }
    
    .notif-icon {
      font-size: 1.25rem;
      margin-top: 2px;
      display: flex;
      align-items: center;
    }
    
    .notif-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    
    .notif-title {
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    
    .notif-msg {
      font-size: 0.8rem;
      color: var(--text-secondary);
      line-height: 1.3;
      white-space: normal;
      word-break: break-word;
    }
    
    .notif-time {
      font-size: 0.72rem;
      color: var(--text-muted);
      margin-top: 4px;
    }
    
    .empty-notifications {
      padding: 32px 16px;
      text-align: center;
      color: var(--text-muted);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    
    .empty-notifications span {
      font-size: 2rem;
    }
    
    .empty-notifications p {
      font-size: 0.85rem;
    }
    
    .profile-quickview {
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
    }
    
    .avatar-small {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background-color: var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      overflow: hidden;
      border: 1px solid var(--border);
    }
    
    .avatar-small img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .profile-names {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
    }
    
    .profile-names .name {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    
    .profile-names .sub {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    // Modal Overlays Styles
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background-color: rgba(0, 0, 0, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
      backdrop-filter: blur(4px);
      animation: fadeInOverlay 0.2s ease;
    }
    
    @keyframes fadeInOverlay {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    .modal-card {
      background-color: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      width: 100%;
      max-width: 460px;
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: scaleInModal 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    
    @keyframes scaleInModal {
      from { transform: scale(0.95); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    
    .modal-header {
      padding: 16px 24px;
      border-bottom: 1px solid var(--border);
      background-color: var(--surface-raised);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .modal-header h2 {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    
    .btn-close-modal {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: var(--text-secondary);
      line-height: 1;
      padding: 4px;
      transition: color 0.2s;
    }
    
    .btn-close-modal:hover {
      color: var(--text-primary);
    }
    
    .modal-body {
      padding: 24px;
      max-height: 480px;
      overflow-y: auto;
    }

    // Modal Specific Bodies
    .wallet-balance-box {
      background: linear-gradient(135deg, var(--accent) 0%, var(--accent-hover) 100%);
      color: white;
      border-radius: 12px;
      padding: 20px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-bottom: 20px;
    }
    
    .wallet-balance-box .label {
      font-size: 0.85rem;
      opacity: 0.9;
    }
    
    .wallet-balance-box .value {
      font-size: 2.2rem;
      font-weight: 805;
    }
    
    .history-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 12px;
    }
    
    .tx-history-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    
    .tx-history-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px;
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      background-color: var(--surface-raised);
    }
    
    .tx-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    
    .tx-badge {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background-color: var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.95rem;
      flex-shrink: 0;
    }
    
    .tx-details {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    
    .tx-name {
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .tx-desc {
      font-size: 0.76rem;
      color: var(--text-secondary);
    }
    
    .tx-date {
      font-size: 0.72rem;
      color: var(--text-muted);
    }
    
    .tx-amount {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--error);
      flex-shrink: 0;
    }
    
    .tx-amount.earned {
      color: var(--success);
    }

    // Conversations lists styles
    .conversations-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    
    .conversation-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px;
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      background-color: var(--surface-raised);
    }
    
    .conv-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    
    .conv-avatar {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background-color: var(--accent-dim);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
      flex-shrink: 0;
    }
    
    .conv-details {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    
    .conv-name {
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .conv-skill {
      font-size: 0.78rem;
      color: var(--text-secondary);
    }
    
    .btn-open-chat {
      background-color: var(--accent);
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 0.78rem;
      font-weight: 600;
      padding: 6px 12px;
      cursor: pointer;
      transition: background-color 0.2s;
    }
    
    .btn-open-chat:hover {
      background-color: var(--accent-hover);
    }

    // Settings elements styles
    .settings-list {
      display: flex;
      flex-direction: column;
    }
    
    .setting-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 0;
      border-bottom: 1px solid var(--border);
    }
    
    .setting-item.border-none {
      border-bottom: none;
    }
    
    .setting-info {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding-right: 12px;
    }
    
    .setting-title {
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    
    .setting-desc {
      font-size: 0.78rem;
      color: var(--text-secondary);
      line-height: 1.3;
    }
    
    .btn-setting-toggle, .btn-setting-action {
      background-color: var(--surface-raised);
      border: 1px solid var(--border);
      border-radius: 6px;
      font-size: 0.78rem;
      font-weight: 600;
      padding: 8px 12px;
      cursor: pointer;
      color: var(--text-primary);
      transition: all 0.2s ease;
      white-space: nowrap;
    }
    
    .btn-setting-toggle:hover {
      background-color: var(--border);
    }
    
    .btn-setting-action {
      background-color: var(--error-bg);
      color: var(--error);
      border-color: rgba(239, 68, 68, 0.2);
    }
    
    .btn-setting-action:hover {
      background-color: var(--error);
      color: white;
    }
  `]
})
export class App implements OnInit {
  userName = '';
  userPhoto = '';
  showNotifications = false;
  notifications: any[] = [];
  unreadCount = 0;
  currentUserId = '';
  isSidebarOpen = false;

  // Modal Control Flags
  showWallet = false;
  showMessages = false;
  showSettings = false;

  // Modal lists
  transactionsList: any[] = [];
  conversationsList: any[] = [];
  credits = 0;

  private readonly BACKEND_URL = 'http://localhost:5000';

  constructor(
    private authService: AuthService,
    private router: Router,
    public themeService: ThemeService,
    private sessionService: SessionService,
    private creditService: CreditService,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer,
    private location: Location
  ) {}

  ngOnInit() {
    // Watch for user data changes
    this.authService.currentUser$.subscribe(() => {
      this.updateUserDetails();
    });

    // Watch for route/user modifications to fetch notifications/credits
    this.router.events.subscribe(() => {
      this.updateUserDetails();
    });
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  updateUserDetails() {
    if (this.isLoggedIn()) {
      const user = this.authService.getUser();
      if (user) {
        this.userName = user.name || 'Nasir';
        this.currentUserId = user._id || user.id || '';
        if (user.photo) {
          this.userPhoto = user.photo.startsWith('http') || user.photo.startsWith('data:')
            ? user.photo
            : `${this.BACKEND_URL}${user.photo}`;
        } else {
          this.userPhoto = '';
        }

        // Fetch actual sessions to build notifications list
        this.sessionService.getMySessions().subscribe({
          next: (sessions: any[]) => {
            this.compileNotifications(sessions, this.currentUserId);
          },
          error: (err) => console.error('Notification sessions load error:', err)
        });

        // Pre-fetch wallet credits
        this.creditService.getMyCredits().subscribe({
          next: (res) => {
            this.credits = res.credits;
          },
          error: (err) => console.error(err)
        });
      }
      this.cdr.detectChanges();
    }
  }

  private compileNotifications(sessions: any[], currentUserId: string) {
    const list: any[] = [];
    const storageKey = `read_notif_ids_${currentUserId}`;
    const readIds = JSON.parse(localStorage.getItem(storageKey) || '[]');

    sessions.forEach((s: any) => {
      const isTeacher = s.teacherId?._id === currentUserId;
      const partnerName = isTeacher ? s.learnerId?.name : s.teacherId?.name;

      if (s.status === 'pending') {
        if (!isTeacher) {
          list.push({
            id: s._id + '_pending',
            icon: this.sanitizer.bypassSecurityTrustHtml('<svg viewBox="0 0 24 24"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>'),
            title: 'Request Sent',
            message: `You requested to learn "${s.skill}" from ${partnerName || 'Teacher'}.`,
            time: new Date(s.createdAt),
            read: readIds.includes(s._id + '_pending'),
            link: ['/my-sessions']
          });
        } else {
          list.push({
            id: s._id + '_pending',
            icon: this.sanitizer.bypassSecurityTrustHtml('<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>'),
            title: 'New Session Request',
            message: `${partnerName || 'Learner'} wants to learn "${s.skill}" from you.`,
            time: new Date(s.createdAt),
            read: readIds.includes(s._id + '_pending'),
            link: ['/my-sessions']
          });
        }
      } else if (s.status === 'confirmed') {
        if (!isTeacher) {
          list.push({
            id: s._id + '_confirmed',
            icon: this.sanitizer.bypassSecurityTrustHtml('<svg viewBox="0 0 24 24"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>'),
            title: 'Session Scheduled',
            message: `Session for "${s.skill}" with ${partnerName || 'Partner'} is confirmed.`,
            time: new Date(s.updatedAt),
            read: readIds.includes(s._id + '_confirmed'),
            link: ['/session-room', s._id]
          });
        }
      } else if (s.status === 'completed') {
        list.push({
          id: s._id + '_completed',
          icon: this.sanitizer.bypassSecurityTrustHtml('<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>'),
          title: 'Session Completed',
          message: `Session for "${s.skill}" with ${partnerName || 'Partner'} completed. Leave a review!`,
          time: new Date(s.updatedAt),
          read: readIds.includes(s._id + '_completed'),
          link: ['/review', s._id]
        });
      }
    });

    // Sort by time descending
    this.notifications = list.sort((a, b) => b.time.getTime() - a.time.getTime());
    this.unreadCount = this.notifications.filter(n => !n.read).length;
    this.cdr.detectChanges();
  }

  // Wallet overlays triggers
  openWallet() {
    this.showWallet = true;
    this.showMessages = false;
    this.showSettings = false;
    this.showNotifications = false;

    this.creditService.getCreditHistory().subscribe({
      next: (txs: any[]) => {
        this.transactionsList = txs;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  isTxEarned(tx: any): boolean {
    return tx.toUserId?._id === this.currentUserId || tx.toUserId === this.currentUserId;
  }

  getTxPartnerName(tx: any): string {
    const isEarned = this.isTxEarned(tx);
    return isEarned ? tx.fromUserId?.name : tx.toUserId?.name;
  }

  // Messages overlay triggers
  openMessages() {
    this.showMessages = true;
    this.showWallet = false;
    this.showSettings = false;
    this.showNotifications = false;

    this.sessionService.getMySessions().subscribe({
      next: (sessions: any[]) => {
        // filter confirmed sessions that represent active conversation chat rooms
        this.conversationsList = sessions.filter(s => s.status === 'confirmed');
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  getConvPartnerName(conv: any): string {
    const isTeacher = conv.teacherId?._id === this.currentUserId;
    return isTeacher ? conv.learnerId?.name : conv.teacherId?.name;
  }

  openChatRoom(sessionId: string) {
    this.closeAllModals();
    this.router.navigate(['/session-room', sessionId]);
  }

  // Settings overlay triggers
  openSettings() {
    this.showSettings = true;
    this.showWallet = false;
    this.showMessages = false;
    this.showNotifications = false;
  }

  clearNotificationsCache() {
    localStorage.removeItem(`read_notif_ids_${this.currentUserId}`);
    this.updateUserDetails();
    alert('Local notifications read states cache cleared successfully. Recalculating totals.');
  }

  closeAllModals() {
    this.showWallet = false;
    this.showMessages = false;
    this.showSettings = false;
  }

  toggleNotifications(event: Event) {
    event.stopPropagation();
    this.showNotifications = !this.showNotifications;
    this.closeAllModals();
  }

  markAllRead() {
    const storageKey = `read_notif_ids_${this.currentUserId}`;
    const readIds = JSON.parse(localStorage.getItem(storageKey) || '[]');
    this.notifications.forEach(n => {
      if (!readIds.includes(n.id)) {
        readIds.push(n.id);
      }
      n.read = true;
    });
    localStorage.setItem(storageKey, JSON.stringify(readIds));
    this.unreadCount = 0;
    this.cdr.detectChanges();
  }

  onNotifClick(notif: any) {
    const storageKey = `read_notif_ids_${this.currentUserId}`;
    const readIds = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!readIds.includes(notif.id)) {
      readIds.push(notif.id);
      notif.read = true;
    }
    localStorage.setItem(storageKey, JSON.stringify(readIds));
    this.unreadCount = this.notifications.filter(n => !n.read).length;
    this.showNotifications = false;
    this.router.navigate(notif.link);
  }

  @HostListener('document:click')
  closeNotifications() {
    this.showNotifications = false;
  }

  onSearch(event: any) {
    const value = event.target.value;
    if (value && value.trim()) {
      this.router.navigate(['/browse'], { queryParams: { q: value.trim() } });
      event.target.value = '';
    }
  }

  toggleSidebar(event?: Event) {
    if (event) event.stopPropagation();
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar() {
    this.isSidebarOpen = false;
  }

  goBack() {
    this.location.back();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  mockAction(featureName: string) {
    alert(`"${featureName}" dashboard widget is currently integrated under premium view configurations.`);
  }
}