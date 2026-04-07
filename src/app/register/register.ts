import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, NgZone } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../services/api';
import { RecaptchaModule } from 'ng-recaptcha';
import { AuthService } from '../services/auth.service';
declare var google: any;
@Component({
  selector: 'app-register',
  imports: [FormsModule, CommonModule, HttpClientModule, RecaptchaModule],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {

  userType: 'seeker' | 'company' = 'seeker'; // ค่าเริ่มต้น

  captchaToken: string = '';

  otpCode: string = '';
  isOtpSent: boolean = false;
  isLoadingOtp: boolean = false;

  private googleClientId = '650997855862-vmn2ukfeu5gfvsfruo9u2k428nk5e1fk.apps.googleusercontent.com';

  onCaptchaResolved(token: string | null) {
    console.log(`Captcha resolved with token: ${token}`);
    this.captchaToken = token || '';
  }

  registerData = {
    email: '',
    password: '',
    confirmPassword: '',
    // Fields ของ Seeker
    fullname: '',
    // Fields ของ Company
    companyName: '',
    businessType: '',
    contactName: '',
    phone: '' // ใช้ร่วมกัน
  };

  constructor(
    private apiService: Api,
    private router: Router,
    private ngZone: NgZone, // 4. เพิ่ม NgZone เพื่อให้ Angular อัปเดต UI เมื่อ Callback ทำงาน
    private authService: AuthService

  ) { }

  ngOnInit(): void {
    // ตรวจสอบว่า Google SDK โหลดเสร็จแล้วหรือยัง
    if (typeof google !== 'undefined') {
      this.initGoogleButton(); // โหลดเสร็จแล้ว: render ปุ่มทันที
    } else {
      // ยังไม่โหลด รอให้ window.onload แล้วค่อย render
      window.onload = () => this.initGoogleButton();
    }
  }

  initGoogleButton() {
    // กำหนดค่า Google One Tap ระบุ Client ID และ Callback เมื่อ Login สำเร็จ
    google.accounts.id.initialize({
      client_id: this.googleClientId,
      callback: (response: any) => this.handleGoogleCredentialResponse(response)
    });


    google.accounts.id.renderButton(
      document.getElementById("google-btn-register-container"),
      {
        // ธีมสีดำ เข้ากับ Glassmorphism
        theme: "filled_black",
        size: "large",
        width: "350",
        shape: "pill",
        text: "signup_with" //ข้อความปุ่มเป็น "Sign up with Google"
      }
    );
  }

  // 6. ฟังก์ชัน Callback เมื่อ User ล็อกอินผ่าน Google สำเร็จ
  handleGoogleCredentialResponse(response: any) {
    console.log("Google Token:", response.credential);

    //  1. ตรวจสอบข้อมูลจำเป็น (Validation) ก่อนส่ง
    // บังคับว่าต้องใส่เบอร์โทรศัพท์เสมอ (ทั้ง Seeker และ Company)
    // if (!this.registerData.phone) {
    //   this.ngZone.run(() => alert('Please enter your Mobile Phone number before signing up with Google.'));
    //   return;
    // }
    //  ย้ายมาเช็คเฉพาะกรณีเป็น Company
    if (this.userType === 'company') {
      // Company ต้องกรอก: ชื่อบริษัท + ประเภทธุรกิจ + เบอร์โทร
      if (!this.registerData.companyName || !this.registerData.businessType || !this.registerData.phone) {
        this.ngZone.run(() => alert('Company Registration requires: Company Name, Business Type, and Phone Number.'));
        return;
      }
    }

    // ถ้าเป็น Company ต้องใส่ชื่อบริษัท และประเภทธุรกิจด้วย
    // if (this.userType === 'company') {
    //   if (!this.registerData.companyName || !this.registerData.businessType) {
    //     this.ngZone.run(() => alert('Please enter Company Name and Business Type.'));
    //     return;
    //   }
    // }
    //  2. เตรียมข้อมูล (Payload) รวมข้อมูลจาก Form + Google Token

    const payload: any = {
      token: response.credential,      // Google Token
      userType: this.userType,         // Role: seeker | company
      // ข้อมูลเพิ่มเติมจากฟอร์มที่อยากให้บันทึกไปด้วย
      mobile_phone: this.registerData.phone,
    };

    if (this.userType === 'seeker') {
      // กรณี Seeker (อาจจะใช้ชื่อจาก Google หรือจากที่กรอกก็ได้)
      // ถ้าในฟอร์มกรอกชื่อมา ให้ใช้ชื่อในฟอร์ม ถ้าไม่กรอก เดี๋ยว Backend ไปแกะจาก Google Token เอา
      if (this.registerData.fullname) {
        payload.fullname = this.registerData.fullname;
      }
    } else {
      // กรณี Company (ส่งข้อมูลบริษัทเพิ่ม)
      payload.company_name = this.registerData.companyName;
      payload.business_type = this.registerData.businessType;
      payload.contact_name = this.registerData.contactName; // ชื่อผู้ติดต่อ
    }

    //  3. ส่งไป Backend
    this.apiService.googleRegister(payload).subscribe({
      next: (res: any) => {
        this.ngZone.run(() => {
          alert(`Registration Successful! Welcome ${res.user.name}`);

          // บันทึก User ลง LocalStorage
          // localStorage.setItem('currentUser', JSON.stringify(res.user)); // แก้เป็น currentUser ให้เหมือนหน้า Login
          this.authService.login(res.user);

          // Redirect ไปหน้า Home ตาม Role
          if (res.user.role === 'seeker') {
            this.router.navigate(['/userhome']);
          } else {
            this.router.navigate(['/companyhome']);
          }
        });
      },
      error: (err) => {
        this.ngZone.run(() => {
          console.error('Google Sign-up Error:', err);
          alert('Google Sign-up Failed: ' + (err.error?.message || 'Server Error'));
        });
      }
    });
  }


  requestOtp() {
    if (!this.registerData.email) {
      alert('กรุณากรอกอีเมลก่อนขอรหัส OTP');
      return;
    }

    this.isLoadingOtp = true;// เริ่มหมุนติ้วๆ

    this.apiService.requestOtp(this.registerData.email).subscribe({
      next: (res) => {
        this.isLoadingOtp = false;
        this.isOtpSent = true;// เปลี่ยนสถานะเป็นส่งแล้ว
        alert('✅ ส่งรหัส OTP ไปที่อีเมลแล้ว! กรุณาเช็ค ');
      },
      error: (err) => {
        this.isLoadingOtp = false;
        console.error(err);
        alert(' ส่ง OTP ไม่สำเร็จ: ' + (err.error?.message || 'Server Error'));
      }
    });

  }

  onRegister() {
    if (!this.captchaToken) {
      alert('Please complete the CAPTCHA');
      return;
    }
    // 1. ตรวจสอบรหัสผ่าน (ใช้ร่วมกัน)
    if (!this.registerData.email || !this.registerData.password) {
      alert('Please enter email and password');
      return;
    }
    if (this.registerData.password !== this.registerData.confirmPassword) {
      alert('Password and Confirm Password do not match!');
      return;
    }

    //ตรวจสอบ OTP
    if (!this.otpCode || this.otpCode.length !== 6) {
      alert('กรุณากรอกรหัส OTP 6 หลัก ให้ถูกต้อง');
      return;
    }

    // 2. แยกเส้นทางด้วย IF-ELSE
    if (this.userType === 'seeker') {
      // ================= CASE: SEEKER =================
      if (!this.registerData.fullname) {
        alert('Please enter your Full Name');
        return;
      }

      const seekerPayload = {
        email: this.registerData.email,
        password: this.registerData.password,
        fullname: this.registerData.fullname,
        mobile_phone: this.registerData.phone,
        recaptchaToken: this.captchaToken,
        otpCode: this.otpCode
      };

      // เรียก API เส้นที่ 1
      this.apiService.registerSeeker(seekerPayload).subscribe({
        next: (res) => this.handleSuccess(),
        error: (err) => this.handleError(err)
      });

    } else {
      // COMPANY 
      if (!this.registerData.companyName) {
        alert('Please enter Company Name');
        return;
      }

      const companyPayload = {
        email: this.registerData.email,
        password: this.registerData.password,
        company_name: this.registerData.companyName,
        business_type: this.registerData.businessType,
        contact_name: this.registerData.contactName,
        mobile_phone: this.registerData.phone,
        recaptchaToken: this.captchaToken,
        otpCode: this.otpCode
      };

      // เรียก API เส้นที่ 2
      this.apiService.registerCompany(companyPayload).subscribe({
        next: (res) => this.handleSuccess(),
        error: (err) => this.handleError(err)
      });

      console.log('Sending token to backend:', this.captchaToken);
    }

  }

  handleSuccess() {
    alert('Registration Successful! Please login.');
    this.router.navigate(['/login']);
  }

  handleError(err: any) {
    console.error('Register Error:', err);
    alert(err.error || 'Registration failed.');
  }


}
