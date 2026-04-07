import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Api } from '../../services/api';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-feedbacks',
  imports: [CommonModule],
  templateUrl: './feedbacks.html',
  styleUrl: './feedbacks.scss',
})
export class Feedbacks implements OnInit {
  feedbacks: any[] = [];
  isLoading: boolean = true;

  constructor(private api: Api, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.loadFeedbacks();
  }

  loadFeedbacks() {
    this.isLoading = true;

    this.api.getAllFeedbacks().subscribe({
      next: (res: any) => {
        console.log(res); // ของเดิมที่คุณน่าจะเขียนไว้ดูข้อมูล

        // 🌟 2 บรรทัดนี้สำคัญมาก! ต้องมีเพื่อให้อัปเดตหน้า UI
        this.feedbacks = res;      // 1. เอาข้อมูลที่ได้มาใส่ตัวแปร
        this.isLoading = false;    // 2. ปิดสถานะกำลังโหลด
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error:', err);
        this.isLoading = false; // ถ้า Error ก็ต้องปิดโหลดด้วยนะครับ ไม่งั้นค้าง
      }
    });
  }
  // เพิ่มฟังก์ชันนี้ต่อท้ายฟังก์ชัน loadFeedbacks() ในไฟล์เดิมได้เลย
  deleteFeedback(id: number) {
    // แจ้งเตือนถามความแน่ใจก่อนลบ
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อเสนอแนะนี้? (ลบแล้วกู้คืนไม่ได้นะ)')) {

      this.api.deleteFeedback(id).subscribe({
        next: (res: any) => {
          alert('ลบข้อเสนอแนะเรียบร้อยแล้ว 🗑️');

          // 🌟 ทริค: อัปเดตตารางทันทีโดยไม่ต้องยิง API โหลดข้อมูลใหม่ทั้งหมด
          this.feedbacks = this.feedbacks.filter(item => item.feedback_id !== id);
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error deleting feedback:', err);
          alert('เกิดข้อผิดพลาดในการลบ กรุณาลองใหม่อีกครั้ง');
        }
      });

    }
  }
}
