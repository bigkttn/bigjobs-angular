import { ChangeDetectorRef, Component } from '@angular/core';
import { Api } from '../../services/api';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-company-verification',
  imports: [CommonModule, FormsModule],
  templateUrl: './company-verification.html',
  styleUrl: './company-verification.scss',
})
export class CompanyVerification {
  pendingCompanies: any[] = [];

  // 🌟 ตัวแปรสำหรับควบคุม Modal 🌟
  showModal: boolean = false;
  modalAction: 'APPROVED' | 'REJECTED' | '' = '';
  currentVerificationId: number | null = null;
  commentText: string = ''; // ข้อความที่แอดมินพิมพ์

  constructor(
    private api: Api,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.api.getPendingVerifications().subscribe({
      next: (res: any) => {
        this.pendingCompanies = res;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  // 🌟 เมื่อกดปุ่มในตาราง ให้เปิด Modal
  onApprove(verificationId: number) {
    this.modalAction = 'APPROVED';
    this.currentVerificationId = verificationId;
    this.commentText = ''; // ล้างข้อความเก่า
    this.showModal = true;
  }

  onReject(verificationId: number) {
    this.modalAction = 'REJECTED';
    this.currentVerificationId = verificationId;
    this.commentText = ''; // ล้างข้อความเก่า
    this.showModal = true;
  }

  // 🌟 ปิด Modal ถ้าเปลี่ยนใจไม่ทำอะไร
  closeModal() {
    this.showModal = false;
    this.currentVerificationId = null;
    this.modalAction = '';
  }

  // 🌟 กดยืนยันใน Modal เพื่อส่ง API ไปที่ Backend
  confirmAction() {
    if (this.currentVerificationId === null) return;

    // เรียก API ส่งสถานะและคอมเมนต์
    this.api.updateVerificationStatus(this.currentVerificationId, this.modalAction, this.commentText).subscribe({
      next: () => {
        alert(this.modalAction === 'APPROVED' ? 'อนุมัติสำเร็จ!' : 'ปฏิเสธสำเร็จ!');
        // เอารายการนี้ออกจากหน้าจอ
        this.pendingCompanies = this.pendingCompanies.filter(c => c.verification_id !== this.currentVerificationId);
        this.closeModal(); // ปิด Modal
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        alert('เกิดข้อผิดพลาด กรุณาลองใหม่');
      }
    });
  }
}
