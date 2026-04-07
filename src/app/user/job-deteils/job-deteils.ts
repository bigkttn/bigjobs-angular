import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Api } from '../../services/api';

@Component({
  selector: 'app-job-deteils',
  imports: [CommonModule, RouterModule],
  templateUrl: './job-deteils.html',
  styleUrl: './job-deteils.scss',
})
export class JobDeteils implements OnInit {
  postData: any = {}; // 👈 ตัวแปรสำหรับเก็บข้อมูลที่จะเอาไปแสดงใน HTML
  isLoading: boolean = false;
  constructor(
    private route: ActivatedRoute,
    private location: Location,
    private api: Api,
    private cdr: ChangeDetectorRef
  ) { }
  ngOnInit(): void {
    // 1. ดึง ID งานจาก URL ทันทีที่เปิดหน้านี้
    const id = this.route.snapshot.paramMap.get('id');

    // 2. ถ้ามี ID ให้ไปเรียกฟังก์ชันดึงข้อมูล
    if (id) {
      this.loadJobDetails(id);
    }
  }

  loadJobDetails(id: string) {
    this.isLoading = true;

    // 🛑 หมายเหตุ: เปลี่ยน getPostById เป็นชื่อฟังก์ชัน API ของคุณถ้าชื่อไม่ตรงกันนะครับ
    this.api.getcompanyAndPostByPostId(id).subscribe({
      next: (res: any) => {
        console.log('Job Details Data:', res);

        // เช็คเผื่อหลังบ้านส่งมาเป็น Array เหมือนหน้า Edit (เอาตัวแรกมาใช้)
        let data = Array.isArray(res) && res.length > 0 ? res[0] : res;

        // เอาข้อมูลใส่ตัวแปร
        this.postData = data;
        this.isLoading = false;

        // บังคับอัปเดตหน้าจอให้ข้อมูลโผล่
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching job details:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
  goBack() {
    this.location.back();
  }
}
