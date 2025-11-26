import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss'
})
export class AdminComponent implements OnInit {
  users: any[] = [];
  newUser = { name: '', email: '' };
  message: string = '';
  messageType: 'success' | 'error' = 'success';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadUsers();
  }

  // Users CRUD
  loadUsers() {
    this.http.get('http://localhost:3001/api/users').subscribe({
      next: (response: any) => {
        this.users = response || [];
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.showMessage('Greška pri učitavanju korisnika', 'error');
      }
    });
  }

  addUser() {
    if (!this.newUser.name || !this.newUser.email) {
      this.showMessage('Molimo unesite sve podatke', 'error');
      return;
    }

    this.http.post('http://localhost:3001/api/users', this.newUser).subscribe({
      next: (response: any) => {
        this.showMessage('Korisnik uspješno dodan!', 'success');
        this.newUser = { name: '', email: '' };
        this.loadUsers();
      },
      error: (error) => {
        console.error('Error adding user:', error);
        this.showMessage('Greška pri dodavanju korisnika', 'error');
      }
    });
  }

  updateUser(user: any) {
    const newName = prompt('Novo ime:', user.name);
    const newEmail = prompt('Novi email:', user.email);
    
    if (newName && newEmail && (newName !== user.name || newEmail !== user.email)) {
      this.http.put(`http://localhost:3001/api/users/${user._id}`, {
        name: newName,
        email: newEmail
      }).subscribe({
        next: (response: any) => {
          this.showMessage('Korisnik uspješno ažuriran!', 'success');
          this.loadUsers();
        },
        error: (error) => {
          console.error('Error updating user:', error);
          this.showMessage('Greška pri ažuriranju korisnika', 'error');
        }
      });
    }
  }

  deleteUser(userId: string) {
    if (confirm('Jeste li sigurni da želite obrisati ovog korisnika?')) {
      this.http.delete(`http://localhost:3001/api/users/${userId}`).subscribe({
        next: (response: any) => {
          this.showMessage('Korisnik uspješno obrisan!', 'success');
          this.loadUsers();
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          this.showMessage('Greška pri brisanju korisnika', 'error');
        }
      });
    }
  }

  showMessage(text: string, type: 'success' | 'error') {
    this.message = text;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 3000);
  }
}