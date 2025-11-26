import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Task {
  _id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date;
}

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.scss'
})
export class TasksComponent implements OnInit {
  tasks: Task[] = [];
  newTask = { title: '', description: '' };
  message: string = '';
  messageType: 'success' | 'error' = 'success';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadTasks();
  }

  // Load all tasks
  loadTasks() {
    this.http.get('http://localhost:3001/api/tasks').subscribe({
      next: (response: any) => {
        this.tasks = response.tasks || [];
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
        this.showMessage('Greška pri učitavanju zadataka', 'error');
      }
    });
  }

  // Add new task
  addTask() {
    if (!this.newTask.title.trim()) {
      this.showMessage('Molimo unesite naslov zadatka', 'error');
      return;
    }

    this.http.post('http://localhost:3001/api/tasks', this.newTask).subscribe({
      next: (response: any) => {
        this.showMessage('Zadatak uspješno dodan!', 'success');
        this.newTask = { title: '', description: '' };
        this.loadTasks();
      },
      error: (error) => {
        console.error('Error adding task:', error);
        this.showMessage('Greška pri dodavanju zadatka', 'error');
      }
    });
  }

  // Toggle task completion
  toggleTask(task: Task) {
    this.http.put(`http://localhost:3001/api/tasks/${task._id}`, {
      ...task,
      completed: !task.completed
    }).subscribe({
      next: (response: any) => {
        this.showMessage('Zadatak ažuriran!', 'success');
        this.loadTasks();
      },
      error: (error) => {
        console.error('Error updating task:', error);
        this.showMessage('Greška pri ažuriranju zadatka', 'error');
      }
    });
  }

  // Delete task
  deleteTask(task: Task) {
    if (confirm('Jeste li sigurni da želite obrisati ovaj zadatak?')) {
      this.http.delete(`http://localhost:3001/api/tasks/${task._id}`).subscribe({
        next: (response: any) => {
          this.showMessage('Zadatak uspješno obrisan!', 'success');
          this.loadTasks();
        },
        error: (error) => {
          console.error('Error deleting task:', error);
          this.showMessage('Greška pri brisanju zadatka', 'error');
        }
      });
    }
  }

  // Show message
  showMessage(text: string, type: 'success' | 'error') {
    this.message = text;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 3000);
  }
}