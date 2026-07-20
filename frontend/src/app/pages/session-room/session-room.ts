import { Component, OnInit, OnDestroy, ViewEncapsulation, ChangeDetectorRef, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SessionService } from '../../services/session';
import { AuthService } from '../../services/auth';
import { MessageService } from '../../services/message';
import { UploadService } from '../../services/upload';

@Component({
  selector: 'app-session-room',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './session-room.html',
  styleUrl: './session-room.scss',
  encapsulation: ViewEncapsulation.None
})
export class SessionRoom implements OnInit, OnDestroy, AfterViewChecked {
  session: any = null;
  isTeacher = false;
  currentUserId = '';

  // Chat variables
  messages: any[] = [];
  newMessage = '';
  selectedFile: File | null = null;
  isSending = false;
  
  // Link editing variables
  isEditingLink = false;
  newMeetingLink = '';
  isSavingLink = false;

  private pollInterval: any;
  private shouldScrollToBottom = true;

  @ViewChild('chatContainer') private chatContainer!: ElementRef;

  private readonly BACKEND_URL = 'http://localhost:5000';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private sessionService: SessionService,
    private authService: AuthService,
    private messageService: MessageService,
    private uploadService: UploadService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const user = this.authService.getUser();
    this.currentUserId = user?._id || user?.id || '';

    const sessionId = this.route.snapshot.paramMap.get('id');
    if (sessionId) {
      this.sessionService.getMySessions().subscribe({
        next: (sessions: any[]) => {
          this.session = sessions.find((s: any) => s._id === sessionId);
          if (this.session) {
            this.isTeacher = this.session.teacherId?._id === this.currentUserId;
            this.loadMessages();
            // Start polling every 3 seconds for messages and status checks
            this.pollInterval = setInterval(() => {
              this.loadMessages();
              this.checkSessionStatus();
            }, 3000);
          }
          this.cdr.detectChanges();
        },
        error: (err: any) => console.error(err)
      });
    }
  }

  ngOnDestroy() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  ngAfterViewChecked() {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  scrollToBottom(): void {
    try {
      if (this.chatContainer) {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
      }
    } catch(err) { }
  }

  loadMessages() {
    if (!this.session) return;
    this.messageService.getMessages(this.session._id).subscribe({
      next: (msgs: any[]) => {
        // Only scroll to bottom if new messages arrived
        if (msgs.length > this.messages.length) {
          this.shouldScrollToBottom = true;
        }
        this.messages = msgs;
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error(err)
    });
  }

  checkSessionStatus() {
    if (!this.session) return;
    this.sessionService.getMySessions().subscribe({
      next: (sessions: any[]) => {
        const updated = sessions.find((s: any) => s._id === this.session._id);
        if (updated && updated.status !== this.session.status) {
          this.session.status = updated.status;
          this.cdr.detectChanges();
          
          if (updated.status === 'completed') {
            if (this.pollInterval) clearInterval(this.pollInterval);
            alert('Session has been marked as complete by the teacher! 🎉 Redirecting to reviews.');
            this.router.navigate(['/review', this.session._id]);
          } else if (updated.status === 'cancelled') {
            if (this.pollInterval) clearInterval(this.pollInterval);
            alert('Session has been cancelled.');
            this.router.navigate(['/dashboard']);
          }
        }
      },
      error: (err: any) => console.error('Status check error:', err)
    });
  }

  joinMeeting() {
    if (this.session?.meetingLink) {
      window.open(this.session.meetingLink, '_blank');
    } else {
      alert('No meeting link provided for this session.');
    }
  }

  toggleEditLink() {
    this.isEditingLink = !this.isEditingLink;
    if (this.isEditingLink) {
      this.newMeetingLink = this.session?.meetingLink || '';
    }
  }

  saveMeetingLink() {
    if (!this.session) return;
    this.isSavingLink = true;
    this.sessionService.updateMeetingLink(this.session._id, this.newMeetingLink).subscribe({
      next: (updatedSession) => {
        this.session.meetingLink = updatedSession.meetingLink;
        this.isEditingLink = false;
        this.isSavingLink = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        alert('Failed to update meeting link.');
        this.isSavingLink = false;
        this.cdr.detectChanges();
      }
    });
  }
  
  markComplete() {
    if (!this.session) return;
    this.sessionService.completeSession(this.session._id).subscribe({
      next: () => {
        alert('Session marked as complete! 🎉 Credits have been transferred.');
        this.router.navigate(['/review', this.session._id]);
      },
      error: (err: any) => {
        alert('Failed to complete session. Try again.');
        console.error(err);
      }
    });
  }

  cancelSession() {
    if (!this.session) return;
    const confirmCancel = confirm(
      'Are you sure you want to cancel and quit this session?\n\nWARNING: Since this is a confirmed session, you will lose 1 credit, which will be transferred to the teacher.'
    );
    if (confirmCancel) {
      this.sessionService.cancelSession(this.session._id).subscribe({
        next: () => {
          alert('Session has been cancelled. 1 credit was transferred to the teacher.');
          this.router.navigate(['/dashboard']);
        },
        error: (err: any) => {
          alert('Failed to cancel session. Try again.');
          console.error(err);
        }
      });
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      // 10MB limit
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds 10MB limit.');
        return;
      }
      this.selectedFile = file;
    }
  }

  sendMessage() {
    if (!this.session || (!this.newMessage.trim() && !this.selectedFile)) {
      return;
    }

    this.isSending = true;
    const content = this.newMessage.trim();
    this.newMessage = '';

    if (this.selectedFile) {
      this.uploadService.uploadPhoto(this.selectedFile).subscribe({
        next: (res) => {
          this.postMessageData(content, res.photoUrl);
        },
        error: (err) => {
          console.error(err);
          alert('Failed to upload file.');
          this.isSending = false;
          this.selectedFile = null;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.postMessageData(content);
    }
  }

  private postMessageData(content: string, fileUrl?: string) {
    const payload: any = { content };
    if (fileUrl) {
      payload.fileUrl = fileUrl;
    }

    this.messageService.sendMessage(this.session._id, payload).subscribe({
      next: (msg) => {
        this.selectedFile = null;
        this.isSending = false;
        this.messages.push(msg);
        this.shouldScrollToBottom = true;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.isSending = false;
        alert('Failed to send message.');
        this.cdr.detectChanges();
      }
    });
  }

  getFullUrl(path: string): string {
    if (!path) return '';
    return path.startsWith('http') || path.startsWith('data:') ? path : `${this.BACKEND_URL}${path}`;
  }

  isImage(url: string): boolean {
    if (!url) return false;
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
  }

  getFileName(url: string): string {
    if (!url) return 'Download File';
    const parts = url.split('/');
    return parts[parts.length - 1] || 'Download File';
  }
}