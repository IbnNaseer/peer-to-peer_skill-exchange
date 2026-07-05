import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { SessionService } from '../../services/session';
import { UserService } from '../../services/user';

@Component({
  selector: 'app-session-request',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './session-request.html',
  styleUrl: './session-request.scss',
  encapsulation: ViewEncapsulation.None
})
export class SessionRequest implements OnInit {
  teacher: any = null;
  selectedSkill = '';
  message = '';
  isLoading = false;
  errorMessage = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private sessionService: SessionService,
    private userService: UserService
  ) {}

  ngOnInit() {
    const teacherId = this.route.snapshot.paramMap.get('id');
    if (teacherId) {
      this.userService.getUserById(teacherId).subscribe({
        next: (user: any) => {
          this.teacher = user;
        },
        error: (err: any) => console.error(err)
      });
    }
  }

  sendRequest() {
    if (!this.selectedSkill) {
      this.errorMessage = 'Please select a skill.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.sessionService.createSession({
      teacherId: this.teacher._id,
      skill: this.selectedSkill,
      message: this.message
    }).subscribe({
      next: () => {
        alert('Session request sent successfully! 🎉');
        this.router.navigate(['/my-sessions']);
      },
      error: (err: any) => {
        this.errorMessage = err.error?.message || 'Failed to send request.';
        this.isLoading = false;
      }
    });
  }
}