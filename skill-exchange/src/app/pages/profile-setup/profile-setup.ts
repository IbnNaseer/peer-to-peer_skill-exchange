import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { UserService } from '../../services/user';
import { UploadService } from '../../services/upload';

@Component({
  selector: 'app-profile-setup',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile-setup.html',
  styleUrl: './profile-setup.scss',
  encapsulation: ViewEncapsulation.None
})
export class ProfileSetup implements OnInit {
  name = '';
  bio = '';
  skillsHave = '';
  skillsWant = '';
  previewUrl: string | null = null;
  selectedFile: File | null = null;
  isLoading = false;
  successMessage = '';
  errorMessage = '';
  userId = '';

  private readonly BACKEND_URL = 'http://localhost:5000';

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private uploadService: UploadService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const user = this.authService.getUser();
    if (user) {
      this.userId = user._id || user.id || '';
      this.name = user.name || '';
      this.bio = user.bio || '';
      this.skillsHave = Array.isArray(user.skillsHave) ? user.skillsHave.join(', ') : '';
      this.skillsWant = Array.isArray(user.skillsWant) ? user.skillsWant.join(', ') : '';

      // Resolve existing photo URL
      if (user.photo) {
        this.previewUrl = user.photo.startsWith('http') || user.photo.startsWith('data:')
          ? user.photo
          : `${this.BACKEND_URL}${user.photo}`;
      }
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Validate file size on the client side (5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = 'Image must be smaller than 5MB.';
        this.cdr.detectChanges();
        return;
      }

      this.selectedFile = file;

      // Show a local preview while uploading
      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl = reader.result as string;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  saveProfile() {
    if (!this.userId) {
      this.errorMessage = 'User not found. Please logout and login again.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.selectedFile) {
      // Step 1: upload the file, then save profile with the returned URL
      this.uploadService.uploadPhoto(this.selectedFile).subscribe({
        next: (res) => {
          this.updateProfile(res.photoUrl);
        },
        error: (err) => {
          console.error('Upload error:', err);
          this.errorMessage = err?.error?.message || 'Photo upload failed. Try again.';
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      // No new photo selected — just update the profile text fields
      this.updateProfile(null);
    }
  }

  private updateProfile(photoUrl: string | null) {
    const updateData: any = {
      name: this.name,
      bio: this.bio,
      skillsHave: this.skillsHave,
      skillsWant: this.skillsWant,
    };

    if (photoUrl) {
      updateData.photo = photoUrl;
    }

    this.userService.updateUser(this.userId, updateData).subscribe({
      next: (res: any) => {
        this.authService.saveUser(res);
        this.selectedFile = null;
        // Update preview to full URL
        if (res.photo && !res.photo.startsWith('data:')) {
          this.previewUrl = `${this.BACKEND_URL}${res.photo}`;
        }
        this.successMessage = 'Profile updated successfully! ✅';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error:', err);
        this.errorMessage = 'Failed to update profile. Try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}