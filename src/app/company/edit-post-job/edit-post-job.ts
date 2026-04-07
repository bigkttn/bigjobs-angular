import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { Api } from '../../services/api';
import { AuthService } from '../../services/auth.service';
import { CommonModule, Location } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-edit-post-job',
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule],
  templateUrl: './edit-post-job.html',
  styleUrl: './edit-post-job.scss',
})
export class EditPostJob implements OnInit {
  postId: string | null = null;
  isLoading = false;
  // postData: any = {}; // 👈 สำคัญ: ต้องใส่ = {} ไว้กัน Error ฝั่ง HTML
  postData: any = {
    company_id: '', job_position: '', job_type: '', work_location: '',
    salary_range: '', vacancy: null, age_range: '', application_dates: '',
    job_description: '', preferred_qualifications: '', Benefits: '',
    how_to_apply: '', contact: ''
  };

  constructor(
    private api: Api,
    private router: Router,
    private route: ActivatedRoute, // ✅ ใช้ดึง ID จาก URL
    private authService: AuthService,
    private location: Location,
    private cdr: ChangeDetectorRef // 👈 เพิ่มบรรทัดนี้

  ) { }

  ngOnInit() {
    // 1. เช็คสิทธิ์ User
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || currentUser.role !== 'company') {
      alert('ไม่มีสิทธิ์เข้าถึง');
      this.router.navigate(['/']);
      return;
    }

    // 2. ดึง ID โพสต์จาก URL (เช่น /edit-post/5)
    this.postId = this.route.snapshot.paramMap.get('id');

    if (this.postId) {
      this.loadExistingPost(this.postId);
    }
  }

  // ฟังก์ชันดึงข้อมูลโพสต์เดิม
  loadExistingPost(id: string) {
    this.isLoading = true;

    this.api.getPostById(id).subscribe({
      next: (res: any) => {
        console.log('Data from API:', res);

        // 1. เช็คว่าเป็น Array ไหม ถ้าใช่ให้เอาตัวแรก (res[0])
        let data = Array.isArray(res) && res.length > 0 ? res[0] : res;

        // 2. จัดการ Format วันที่ให้ตรงกับ Timezone ของเครื่อง (แก้ปัญหาเวลาหายไป 7 ชม.)
        if (data.application_dates) {
          const dateObj = new Date(data.application_dates);
          // คำนวณความต่างของเวลาไทยกับ UTC
          const tzOffset = dateObj.getTimezoneOffset() * 60000;
          // ชดเชยเวลาให้กลับมาตรงกับที่เราบันทึกไว้ และตัดให้เหลือ YYYY-MM-DDTHH:mm
          const localISOTime = new Date(dateObj.getTime() - tzOffset).toISOString().slice(0, 16);

          data.application_dates = localISOTime;
        }

        // 3. เอาข้อมูลใส่ postData
        this.postData = data;
        this.isLoading = false;

        // 4. บังคับอัปเดตหน้าจอ
        if (this.cdr) {
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        if (this.cdr) this.cdr.detectChanges();
      }
    });
  }

  // ฟังก์ชันบันทึกการแก้ไข 
  onSubmitPost() {
    // ตรวจสอบว่ามี ID โพสต์หรือไม่
    if (!this.postId) {
      alert('ไม่พบรหัสโพสต์ที่ต้องการแก้ไข');
      return;
    }

    // ตรวจสอบค่าว่าง 
    if (!this.postData.job_position || !this.postData.job_description) {
      alert('กรุณากรอกข้อมูลสำคัญให้ครบถ้วน');
      return;
    }

    this.isLoading = true;

    // เรียกใช้ API (มั่นใจได้แล้วว่า this.postId ไม่ใช่ null แน่นอน)
    this.api.updatePost(this.postId, this.postData).subscribe({
      next: (res: any) => {
        alert('อัปเดตโพสต์สำเร็จ!');
        this.router.navigate(['/company/profile']);
      },
      error: (err) => {
        alert('เกิดข้อผิดพลาดในการอัปเดตข้อมูล');
        this.isLoading = false;
      }
    });
  }
  goBack() {
    // console.log('sdfsdfds');
    this.location.back();
  }
  goToEditQuestions() {
    // เช็คก่อนว่ามี ID โพสต์หรือไม่
    const postId = this.postData?.post_id; // หรืออาจจะเป็น id, job_id ขึ้นอยู่กับโมเดลของคุณ

    if (postId) {
      // นำทางไปยังหน้าสร้าง/แก้ไขคำถาม โดยส่ง ID ของโพสต์ไปด้วย
      // (เปลี่ยน path '/company/create-quiz' ให้ตรงกับ routing จริงของคุณ)
      this.router.navigate(['/company/create-questions', postId]);
    } else {
      alert('กรุณาบันทึกโพสต์ให้เสร็จสิ้นก่อนแก้ไขคำถาม');
    }
  }
}
