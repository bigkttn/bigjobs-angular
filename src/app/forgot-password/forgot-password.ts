import { ChangeDetectorRef, Component } from '@angular/core';
import { Api } from '../services/api';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
type Step = 'email' | 'otp' | 'success';
@Component({
  selector: 'app-forgot-password',
  imports: [CommonModule, FormsModule],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss',
})
export class ForgotPassword {

  step: Step = 'email';

  // Form fields
  email = '';
  otpCode = '';
  newPassword = '';
  confirmPassword = '';

  // UI state
  isLoading = false;
  errorMsg = '';
  successMsg = '';
  showPassword = false;
  showConfirm = false;

  // OTP countdown
  countdown = 0;
  private countdownInterval: any;

  constructor(private api: Api, private router: Router, private cdr: ChangeDetectorRef) { }


  // ── Step 1: ส่ง OTP ──────────────────────────────────────
  sendOtp() {
    this.errorMsg = '';
    if (!this.email) { this.errorMsg = 'กรุณากรอก Email'; return; }
    if (!this.isValidEmail(this.email)) { this.errorMsg = 'รูปแบบ Email ไม่ถูกต้อง'; return; }

    this.isLoading = true;
    this.api.forgotPassword(this.email).subscribe({
      next: () => {
        this.isLoading = false;   // ✅ ต้อง set ก่อน step
        this.step = 'otp';
        this.startCountdown(300);
        this.cdr.detectChanges();  // ← เพิ่มตรงนี้
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err.error?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่';
      }
    });
  }

  // ── Step 2: ยืนยัน OTP + รีเซ็ตรหัสผ่าน ──────────────────
  resetPassword() {
    this.errorMsg = '';

    if (!this.otpCode) { this.errorMsg = 'กรุณากรอกรหัส OTP'; return; }
    if (!this.newPassword) { this.errorMsg = 'กรุณากรอกรหัสผ่านใหม่'; return; }
    if (this.newPassword.length < 6) { this.errorMsg = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'; return; }
    if (this.newPassword !== this.confirmPassword) { this.errorMsg = 'รหัสผ่านไม่ตรงกัน'; return; }

    this.isLoading = true;
    this.api.resetPassword(this.email, this.otpCode, this.newPassword).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.step = 'success';
        clearInterval(this.countdownInterval);
        this.cdr.detectChanges();  // ← เพิ่มตรงนี้

      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err.error?.message || 'OTP ไม่ถูกต้องหรือหมดอายุ';
      }
    });
  }

  // ── Resend OTP ─────────────────────────────────────────────
  resendOtp() {
    if (this.countdown > 0) return;
    this.errorMsg = '';
    this.isLoading = true;
    this.api.forgotPassword(this.email).subscribe({
      next: () => {
        this.isLoading = false;
        this.startCountdown(300);
        this.successMsg = 'ส่ง OTP ใหม่แล้ว';
        this.cdr.detectChanges();  // ← เพิ่มตรงนี้


        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err.error?.message || 'เกิดข้อผิดพลาด';
      }
    });
  }

  // ── Helpers ────────────────────────────────────────────────
  private startCountdown(seconds: number) {
    clearInterval(this.countdownInterval);
    this.countdown = seconds;
    this.countdownInterval = setInterval(() => {
      if (this.countdown > 0) this.countdown--;
      else clearInterval(this.countdownInterval);
    }, 1000);
  }

  get countdownDisplay(): string {
    const m = Math.floor(this.countdown / 60).toString().padStart(2, '0');
    const s = (this.countdown % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  get passwordStrength(): { label: string; color: string; width: number } {
    const p = this.newPassword;
    if (!p) return { label: '', color: '#e2e8f0', width: 0 };
    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (score <= 1) return { label: 'อ่อนมาก', color: '#ef4444', width: 20 };
    if (score === 2) return { label: 'อ่อน', color: '#f97316', width: 40 };
    if (score === 3) return { label: 'ปานกลาง', color: '#eab308', width: 60 };
    if (score === 4) return { label: 'ดี', color: '#22c55e', width: 80 };
    return { label: 'แข็งแกร่ง', color: '#16a34a', width: 100 };
  }
}
