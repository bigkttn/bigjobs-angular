import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Api } from '../services/api';
import { AuthService } from '../services/auth.service';
import { RecaptchaModule } from 'ng-recaptcha';

declare var google: any;

@Component({
  selector: 'app-login',
  imports: [FormsModule, CommonModule, HttpClientModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  userType: 'seeker' | 'company' = 'seeker';
  private googleClientId = '650997855862-vmn2ukfeu5gfvsfruo9u2k428nk5e1fk.apps.googleusercontent.com';

  loginData = {
    email: '',
    password: ''
  };

  constructor(
    private apiService: Api,
    private router: Router,
    private ngZone: NgZone,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    if (typeof google !== 'undefined') {
      this.initGoogleButton();
    } else {
      window.onload = () => this.initGoogleButton();
    }
  }
  initGoogleButton() {
    google.accounts.id.initialize({
      client_id: this.googleClientId,
      callback: (response: any) => this.handleGoogleLogin(response)
    });

    google.accounts.id.renderButton(
      document.getElementById("google-btn-login-container"),
      {
        // ⚠️ เปลี่ยนจาก 'outline' เป็น 'filled_black' เพื่อให้เข้ากับพื้นหลังสีมืด
        theme: "filled_black",

        size: "large",
        width: "350", // กำหนดความกว้าง (หน่วยเป็น px โดยไม่ต้องใส่หน่วย) หรือปรับตามความกว้าง form
        shape: "pill", // (Optional) ทำเป็นปุ่มมนๆ แบบแคปซูล
        text: "signin_with"
      }
    );
  }

  handleGoogleLogin(response: any) {
    // 1. สร้าง Payload
    const payload = {
      token: response.credential,
      userType: 'seeker' // ⚠️ ต้องใส่ไว้เพื่อไม่ให้ TypeScript แจ้ง Error (แม้ Backend จะไม่ใช้ก็ตาม)
    };

    // 2. เรียก API (⚠️ ใส่ payload ลงในวงเล็บตรงนี้!)
    this.apiService.googleLogin(payload).subscribe({
      next: (res: any) => {
        this.ngZone.run(() => {
          console.log('Google Login Success:', res);
          // 3. เก็บ Session
          this.authService.login(res.user);
          // 4. Redirect ตาม Role
          this.redirectUser(res.user.role);
        });
      },
      error: (err) => {
        this.ngZone.run(() => {
          console.error(err);
          if (err.status === 404) {
            alert('ไม่พบข้อมูลบัญชี Google นี้ กรุณาสมัครสมาชิกก่อน');
            this.router.navigate(['/register']);
          } else {
            alert('เข้าสู่ระบบไม่สำเร็จ: ' + (err.error?.message || err.message));
          }
        });
      }
    });
  }

  onLogin() {
    if (!this.loginData.email || !this.loginData.password) {
      alert('Please enter both email and password.');
      return;
    }

    // ✅ เรียกใช้ API Login ตัวเดียว
    this.apiService.login(this.loginData).subscribe({
      next: (res: any) => {
        console.log('Login Success:', res);

        // 1. เก็บ Session
        this.authService.login(res.user);

        // 2. เช็ค Role แล้วพาไปหน้าบ้านที่ถูกต้อง
        this.redirectUser(res.user.role);
      },
      error: (err) => {
        console.error(err);
        alert(err.error || 'Login failed. Please check your email/password.');
      }
    });
  }

  // ฟังก์ชันช่วย Redirect
  redirectUser(role: string) {
    if (role === 'seeker') {
      this.router.navigate(['/userhome']);
    } else if (role === 'company') {
      this.router.navigate(['/companyhome']);
    } else if (role === 'admin') {
      this.router.navigate(['/admin/home']);
    } else {
      alert('Unknown Role: ' + role);
    }
  }
}
