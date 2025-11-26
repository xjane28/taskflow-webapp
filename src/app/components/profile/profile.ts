import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})
export class ProfileComponent implements OnInit {
  user: any = {};
  profilePicture: string | null = null;
  selectedFile: File | null = null;
  message: string = '';
  messageType: 'success' | 'error' = 'success';
  isUploading: boolean = false;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadUserProfile();
  }

  loadUserProfile() {
    // Mock user data
    this.user = {
      name: 'Test Korisnik',
      email: 'test@example.com',
      createdAt: new Date()
    };
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.message = '';
      
      // Prikaži preview slike prije upload-a
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.profilePicture = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  uploadImage() {
    if (!this.selectedFile) return;

    this.isUploading = true;
    this.message = 'Učitavam sliku...';
    this.messageType = 'success';

    const formData = new FormData();
    formData.append('profilePic', this.selectedFile);

    this.http.post('http://localhost:3001/api/upload-profile', formData)
      .subscribe({
        next: (response: any) => {
          // Ažuriraj profilnu sliku s URL-om s servera
          this.profilePicture = `http://localhost:3001${response.profilePic}`;
          this.message = 'Slika je uspješno učitana!';
          this.messageType = 'success';
          this.selectedFile = null;
          this.isUploading = false;
          
          // Reset file input
          const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
          if (fileInput) {
            fileInput.value = '';
          }
        },
        error: (error) => {
          this.message = 'Greška pri učitavanju slike.';
          this.messageType = 'error';
          this.isUploading = false;
          console.error('Upload error:', error);
        }
      });
  }

  downloadImage() {
    if (this.profilePicture) {
      // Kreiraj download link
      const link = document.createElement('a'); // referenca na kreirani element
      link.href = this.profilePicture;
      link.download = 'profile-picture.jpg';
      link.click(); // automatski pokrece download
    }
  }
}
