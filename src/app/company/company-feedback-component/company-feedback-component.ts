import { ChangeDetectorRef, Component } from '@angular/core';
import { Api } from '../../services/api';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-company-feedback-component',
  imports: [CommonModule, FormsModule],
  templateUrl: './company-feedback-component.html',
  styleUrl: './company-feedback-component.scss',
})
export class CompanyFeedbackComponent {
  feedbackMessage: string = '';
  isSubmitting: boolean = false;

  constructor(private api: Api, private cdr: ChangeDetectorRef, public authService: AuthService) { }

  submitFeedback() {
    // 1. เช็คว่ากรอกข้อความหรือยัง
    if (!this.feedbackMessage.trim()) {
      alert('กรุณากรอกข้อเสนอแนะของบริษัทก่อนกดส่งครับ');
      return;
    }

    this.isSubmitting = true;
    const currentUser = this.authService.getCurrentUser();
    // 2. เตรียมข้อมูลส่งไป Backend
    const payload = {
      message: this.feedbackMessage,
      sender_type: 'company', // ✅ ระบุว่าส่งในนามบริษัท
      user_id: null,          // ✅ ไม่เกี่ยวกับ user ทั่วไป ให้เป็น null
      company_id: currentUser.user_id || currentUser.id,          // ⚠️ เปลี่ยนเป็น ID ของบริษัทที่ Login อยู่ตามจริง
    };

    // 3. ยิง API ส่งข้อมูล (ใช้ endpoint เดียวกันกับของ User ได้เลย)
    this.api.postFeedback(payload).subscribe({
      next: (res: any) => {
        alert('ส่ง Feedback สำเร็จ! ขอบคุณที่ช่วยเราพัฒนาเว็บไซต์ครับ 🎉');
        this.feedbackMessage = ''; // เคลียร์ช่องข้อความ
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error sending feedback:', err);
        alert('เกิดข้อผิดพลาดในการส่ง กรุณาลองใหม่');
      },
      complete: () => {
        this.isSubmitting = false; // ปลดล็อคปุ่มเสมอไม่ว่าจะสำเร็จหรือพัง
      }
    });
  }
}
