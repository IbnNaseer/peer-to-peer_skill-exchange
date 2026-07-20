import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user';
import { AuthService } from '../../services/auth';
@Component({
  selector: 'app-browse-skills',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './browse-skills.html',
  styleUrl: './browse-skills.scss',
  encapsulation: ViewEncapsulation.None
})
export class BrowseSkills implements OnInit {
  searchQuery = '';
  activeFilter = 'all';
  allUsers: any[] = [];
  filteredUsers: any[] = [];
  isLoading = true;

  constructor(
  private userService: UserService,
  private authService: AuthService,
  private cdr: ChangeDetectorRef
) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
  this.isLoading = true;
  const currentUser = this.authService.getUser();
  this.userService.getAllUsers().subscribe({
    next: (users: any[]) => {
      this.allUsers = users.filter((u: any) => 
        u._id !== (currentUser?._id || currentUser?.id)
      );
      this.filteredUsers = this.allUsers;
      this.isLoading = false;
      this.cdr.detectChanges();
    },
    error: (err: any) => {
      console.error(err);
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  });
}

  search() {
    this.applyFilters();
  }

  setFilter(filter: string) {
    this.activeFilter = filter;
    this.applyFilters();
  }

  applyFilters() {
    this.filteredUsers = this.allUsers.filter(user => {
      const matchesSearch = this.searchQuery === '' ||
        user.skillsHave?.some((s: string) => s.toLowerCase().includes(this.searchQuery.toLowerCase())) ||
        user.skillsWant?.some((s: string) => s.toLowerCase().includes(this.searchQuery.toLowerCase())) ||
        user.name?.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchesSearch;
    });
    this.cdr.detectChanges();
  }
}