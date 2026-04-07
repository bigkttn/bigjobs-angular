import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Api } from '../../services/api';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { map } from 'rxjs';

@Component({
  selector: 'app-user-feedback-component',
  imports: [CommonModule, FormsModule],
  templateUrl: './user-feedback-component.html',
  styleUrl: './user-feedback-component.scss',
})
export class UserFeedbackComponent implements OnInit {
  feedbackMessage: string = '';
  isSubmitting: boolean = false;
  isSeeker: any = [];
  constructor(private api: Api, private cdr: ChangeDetectorRef, public authService: AuthService) { }
  ngOnInit(): void {

  }

  submitFeedback() {
    // 1. เช็คว่ากรอกข้อความหรือยัง
    if (!this.feedbackMessage.trim()) {
      alert('กรุณากรอกข้อเสนอแนะของคุณก่อนกดส่งครับ');
      return;
    }
    const currentUser = this.authService.getCurrentUser();
    this.isSubmitting = true;

    // 2. เตรียมข้อมูลส่งไป Backend
    const payload = {
      message: this.feedbackMessage,
      sender_type: 'user',
      user_id: currentUser.user_id || currentUser.id,
      company_id: null // ✅ ไม่ระบุบริษัท = ส่งให้ Admin ดูแลเว็บ
    };

    // 3. ยิง API ส่งข้อมูล
    this.api.postFeedback(payload).subscribe({
      next: (res: any) => {
        alert('ส่ง Feedback สำเร็จ! ขอบคุณที่ช่วยเราพัฒนาเว็บไซต์ให้ดียิ่งขึ้นครับ 🎉');
        this.feedbackMessage = ''; // เคลียร์ช่องข้อความ
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error sending feedback:', err);
        alert('เกิดข้อผิดพลาดในการส่ง กรุณาลองใหม่');
        this.isSubmitting = false;
      }
    });
  }
}
