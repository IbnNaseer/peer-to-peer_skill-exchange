import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { UserService } from '../../services/user';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './user-detail.html',
  styleUrl: './user-detail.scss',
  encapsulation: ViewEncapsulation.None
})
export class UserDetail implements OnInit {
  user: any = null;
  reviews: any[] = [];
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const userId = this.route.snapshot.paramMap.get('id');
    if (userId) {
      this.userService.getUserById(userId).subscribe({
        next: (user: any) => {
          this.user = user;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error(err);
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });

      this.userService.getUserReviews(userId).subscribe({
        next: (reviews: any[]) => {
          this.reviews = reviews;
          this.cdr.detectChanges();
        },
        error: (err: any) => console.error(err)
      });
    }
  }
}