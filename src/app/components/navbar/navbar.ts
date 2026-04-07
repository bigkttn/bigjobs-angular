import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService, UserRole } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar implements OnInit {
  userRole: string = 'guest';
  userName: string = '';
  isMenuOpen: boolean = false;

  constructor(private router: Router, private authService: AuthService) { }

  ngOnInit() {
    this.authService.currentRole$.subscribe(role => {
      this.userRole = role;
      if (role !== 'guest') {
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        this.userName = user.fullname || user.company_name || 'User';
      }
    });
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu() {
    this.isMenuOpen = false;
  }

  onLogout() {
    const confirmLogout = confirm("Are you sure you want to logout?");
    if (!confirmLogout) return;

    this.authService.logout();
    this.closeMenu();
    this.router.navigate(['/login']);
  }
  get dashboardRoute(): string {
    switch (this.userRole) {
      case 'company':
        return '/companyhome';
      case 'admin':
        return '/admin/home'; // หรือ path ที่คุณตั้งไว้สำหรับ admin
      case 'seeker':
        return '/userhome';
      case 'guest':
      default:
        return '/userhome'; // ตามที่คุณต้องการ (guest ไป userhome)
    }
  }
}
