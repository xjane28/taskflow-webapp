import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home';
import { ProfileComponent } from './components/profile/profile';
import { AboutComponent } from './components/about/about';
import { AdminComponent } from './components/admin/admin.component';
import { TasksComponent } from './components/tasks/tasks.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'tasks', component: TasksComponent },
  { path: 'admin', component: AdminComponent },
  { path: 'about', component: AboutComponent }
];
