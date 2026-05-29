import { Router } from '@angular/router';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  constructor(private router: Router) {}

  userId = '';
  password = '';
  role = 'General User';

  login() {

    if (
      this.userId === 'admin' &&
      this.password === 'admin123' &&
      this.role === 'Admin'
    ) {
      localStorage.setItem('userId', this.userId);
      localStorage.setItem('role', this.role);

      this.router.navigate(['/dashboard']);
    }

    else if (
      this.userId === 'user1' &&
      this.password === 'user123' &&
      this.role === 'General User'
    ) {
      localStorage.setItem('userId', this.userId);
      localStorage.setItem('role', this.role);

      this.router.navigate(['/dashboard']);
    }

    else {
      alert('Invalid Credentials');
    }
  }
}