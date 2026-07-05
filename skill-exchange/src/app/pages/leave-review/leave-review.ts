import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ReviewService } from '../../services/review';
import { SessionService } from '../../services/session';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-leave-review',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './leave-review.html',
  styleUrl: './leave-review.scss',
  encapsulation: ViewEncapsulation.None
})
export class LeaveReview implements OnInit {
  session: any = null;
  stars = [1, 2, 3, 4, 5];
  selectedRating = 0;
  comment = '';
  isLoading = false;
  errorMessage = '';

  ratingLabels: { [key: number]: string } = {
    0: 'Click a star to rate',
    1: '⭐ Poor',
    2: '⭐⭐ Fair',
    3: '⭐⭐⭐ Good',
    4: '⭐⭐⭐⭐ Very Good',
    5: '⭐⭐⭐⭐⭐ Excellent!'
  };

  get ratingLabel(): string {
    return this.ratingLabels[this.selectedRating];
  }

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private reviewService: ReviewService,
    private sessionService: SessionService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const sessionId = this.route.snapshot.paramMap.get('sessionId');
    if (sessionId) {
      this.sessionService.getMySessions().subscribe({
        next: (sessions: any[]) => {
          this.session = sessions.find((s: any) => s._id === sessionId);
        },
        error: (err: any) => console.error(err)
      });
    }
  }

  setRating(rating: number) {
    this.selectedRating = rating;
  }

  submitReview() {
    if (this.selectedRating === 0) {
      this.errorMessage = 'Please select a rating.';
      return;
    }
    if (this.comment.trim() === '') {
      this.errorMessage = 'Please write a review.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const currentUser = this.authService.getUser();
    const revieweeId = this.session?.teacherId?._id === (currentUser?._id || currentUser?.id)
      ? this.session?.learnerId?._id
      : this.session?.teacherId?._id;

    this.reviewService.submitReview({
      sessionId: this.session._id,
      revieweeId: revieweeId,
      rating: this.selectedRating,
      comment: this.comment
    }).subscribe({
      next: () => {
        alert('Review submitted successfully! 🎉');
        this.router.navigate(['/dashboard']);
      },
      error: (err: any) => {
        this.errorMessage = err.error?.message || 'Failed to submit review.';
        this.isLoading = false;
      }
    });
  }
}