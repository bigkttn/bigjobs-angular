import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Api } from '../../services/api';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-post-job',
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule],
  templateUrl: './post-job.html',
  styleUrl: './post-job.scss',
})
export class PostJob implements OnInit {
  // สร้างตัวแปรมารับค่าจากหน้าฟอร์ม
  postData = {
    company_id: '',
    job_position: '',      // ✅ เพิ่มตำแหน่ง
    job_type: '',          // ✅ เพิ่มประเภทงาน
    work_location: '',
    salary_range: '',
    vacancy: null,
    age_range: '',         // ✅ เพิ่มช่วงอายุ
    application_dates: '',
    job_description: '',
    preferred_qualifications: '',
    benefits: '',
    how_to_apply: '',      // ✅ แก้ให้ตรงกับ DB
    contact: ''            // ✅ ตรงกับ DB แล้ว
  };
  isLoading = false;
  // 🟢 1. สร้างตัวแปรมาเก็บสถานะ Verification
  isVerified = false;

  constructor(private api: Api,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    const currentUser = this.authService.getCurrentUser();

    // ตรวจสอบว่ามี User ล็อกอินอยู่ และเป็น Role 'company' จริงๆ
    if (currentUser && currentUser.role === 'company') {
      // เซ็ต company_id (เช็คดูว่าใน currentUser ของคุณเก็บ id บริษัทไว้ในฟิลด์ไหน เช่น id หรือ company_id)
      this.postData.company_id = currentUser.id || currentUser.company_id;
      // 🟢 2. เรียกฟังก์ชันเช็คสถานะทันทีที่โหลดหน้า
      this.checkCompanyVerificationStatus(this.postData.company_id);
    } else {
      alert('คุณไม่มีสิทธิ์เข้าถึงหน้านี้ หรือยังไม่ได้เข้าสู่ระบบในฐานะบริษัท');
      // this.router.navigate(['/login']); // เด้งกลับไปหน้าล็อกอิน
    }
  }

  // 🟢 3. ฟังก์ชันดึงข้อมูลจากตาราง company_verification
  checkCompanyVerificationStatus(companyId: string) {
    // หมายเหตุ: เปลี่ยนชื่อฟังก์ชัน getVerificationStatus ให้ตรงกับใน api.ts ของคุณ
    this.api.getVerificationStatus(companyId).subscribe({
      next: (res: any) => {
        console.log('Verification Status:', res);
        // สมมติว่าถ้าผ่าน แอดมินจะปรับ status เป็น 'APPROVED' (แก้คำให้ตรงกับฐานข้อมูลคุณนะครับ เช่น 'PASS', 'VERIFIED')
        if (res && res.status === 'APPROVED') {
          this.isVerified = true;

        } else {
          this.isVerified = false;
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching verification status', err);
        this.isVerified = false;
      }
    });
  }

  // ฟังก์ชันนี้จะถูกเรียกเมื่อกดปุ่ม Next
  onSubmitPost() {
    // 1. ตรวจสอบข้อมูลเบื้องต้น
    console.log('ข้อมูลที่จะส่งไป:', this.postData);

    // job_position: '',      // ✅ เพิ่มตำแหน่ง
    // job_type: '',          // ✅ เพิ่มประเภทงาน
    // work_location: '',
    // salary_range: '',
    // vacancy: null,
    // age_range: '',         // ✅ เพิ่มช่วงอายุ
    // application_dates: '',
    // job_description: '',
    // preferred_qualifications: '',
    // benefits: '',
    // how_to_apply: '',      // ✅ แก้ให้ตรงกับ DB
    // contact: ''   

    // อัปเดตการเช็คค่าว่าง 
    if (!this.postData.job_position || !this.postData.job_description || !this.postData.job_type || !this.postData.work_location
      || !this.postData.salary_range || !this.postData.vacancy || !this.postData.age_range || !this.postData.application_dates
      || !this.postData.preferred_qualifications || !this.postData.benefits || !this.postData.contact || !this.postData.how_to_apply) {
      alert('กรุณากรอกรายละเอียดงาน ให้ครบถ้วน');
      return;
    }

    this.isLoading = true;

    // 2. เรียกใช้ API
    this.api.createPost(this.postData).subscribe({
      next: (res: any) => {
        alert('สร้างโพสต์งานสำเร็จ!');
        console.log('Response:', res);

        // // เซฟเสร็จแล้ว อาจจะเด้งกลับไปหน้า Dashboard หรือหน้ารายการโพสต์
        // this.router.navigate(['/company/profile']);

        // this.isLoading = false;
        console.log('Response:', res);
        this.isLoading = false;
        this.cdr.detectChanges();
        // ส่ง post_id ไปหน้า create-questions
        this.router.navigate(['/company/create-questions', res.post_id]);
      },
      error: (err) => {
        console.error('Error creating post:', err);
        alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
        this.isLoading = false;
      }
    });
  }
}
