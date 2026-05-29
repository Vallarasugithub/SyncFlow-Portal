import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  userId = localStorage.getItem('userId');
  role = localStorage.getItem('role');

  users = [
    { userId: 'admin', role: 'Admin' },
    { userId: 'user1', role: 'General User' }
  ];

  records = [
    {
      id: 1,
      name: 'Finance Report',
      accessLevel: 'Public'
    },
    {
      id: 2,
      name: 'HR Report',
      accessLevel: 'Restricted'
    },
    {
      id: 3,
      name: 'Marketing Data',
      accessLevel: 'Public'
    },
    {
      id: 4,
      name: 'Employee Records',
      accessLevel: 'Restricted'
    }
  ];

}