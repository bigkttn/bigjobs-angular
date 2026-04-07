import { CommonModule, Location } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Api } from '../../services/api';
import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Pipe({ name: 'safeUrl', standalone: true })
export class SafeUrlPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) { }
  transform(url: string) {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}
@Component({
  selector: 'app-profile-user',
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule, SafeUrlPipe],
  templateUrl: './profile-user.html',
  styleUrl: './profile-user.scss',
})
export class ProfileUser implements OnInit {
  userId: string | null = null;
  skillslist: any[] = [];
  educationlist: any[] = [];
  publicUsers: any = null;
  jobtitleslist: any[] = [];
  typingSpeedslist: any[] = [];
  experienceslist: any[] = [];
  languageProficiencieslist: any[] = [];
  filesList: any[] = [];

  // ── File Preview Modal ──
  previewFile: any = null;

  constructor(
    private route: ActivatedRoute,
    private location: Location,
    private api: Api,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.userId = this.route.snapshot.paramMap.get('id');
    console.log('ID ที่ส่งมาคือ:', this.userId);
    this.loadUser();
    this.loadEducation();
    this.loadSkills();
    this.loadJobtitles();
    this.loadTypingSpeeds();
    this.loadExperience();
    this.loadLanguageProficiencies();
    this.loadFiles();
  }

  loadUser() {
    if (this.userId !== null) {
      this.api.getUserProfile(this.userId).subscribe({
        next: (res: any) => {
          console.log('ข้อมูลจาก API:', res);
          this.publicUsers = res;
          this.cdr.detectChanges();
        },
        error: (err) => { console.error('ดึงข้อมูลไม่สำเร็จ:', err); }
      });
    } else {
      console.error('ไม่มี ID ผู้ใช้ใน URL');
    }
  }

  loadEducation() {
    if (!this.userId) return;
    this.api.getEducations(this.userId).subscribe({
      next: (res: any) => { this.educationlist = res; this.cdr.detectChanges(); },
      error: (err) => { console.error('ดึงข้อมูลการศึกษาไม่สำเร็จ:', err); }
    });
  }

  loadSkills() {
    if (!this.userId) return;
    this.api.getSkills(this.userId).subscribe({
      next: (res: any) => { this.skillslist = res; this.cdr.detectChanges(); },
      error: (err) => { console.error('ดึงข้อมูล skills ไม่สำเร็จ:', err); }
    });
  }

  loadJobtitles() {
    if (!this.userId) return;
    this.api.getJobtitles(this.userId).subscribe({
      next: (res: any) => { this.jobtitleslist = res; this.cdr.detectChanges(); },
      error: (err) => { console.error('ดึงข้อมูล jobtitles ไม่สำเร็จ:', err); }
    });
  }

  loadTypingSpeeds() {
    if (!this.userId) return;
    this.api.getTypingSpeed(this.userId).subscribe({
      next: (res: any) => { this.typingSpeedslist = res; this.cdr.detectChanges(); },
      error: (err) => { console.error('ดึงข้อมูล typing speeds ไม่สำเร็จ:', err); }
    });
  }

  loadExperience() {
    if (!this.userId) return;
    this.api.getExperiences(this.userId).subscribe({
      next: (res: any) => { this.experienceslist = res; this.cdr.detectChanges(); },
      error: (err) => { console.error('ดึงข้อมูลประสบการณ์ไม่สำเร็จ:', err); }
    });
  }

  loadLanguageProficiencies() {
    if (!this.userId) return;
    this.api.getLanguageProficiencies(this.userId).subscribe({
      next: (res: any) => { this.languageProficiencieslist = res; this.cdr.detectChanges(); },
      error: (err) => { console.error('ดึงข้อมูล language proficiencies ไม่สำเร็จ:', err); }
    });
  }

  loadFiles() {
    if (!this.userId) return;
    this.api.getFilesByUserId(this.userId).subscribe({
      next: (res: any) => { this.filesList = res; this.cdr.detectChanges(); },
      error: (err) => { console.error('ดึงข้อมูลไฟล์ไม่สำเร็จ:', err); }
    });
  }

  // ตรวจสอบว่ามีไฟล์ในหมวดหมู่ (category) ที่ระบุอยู่ในรายการไฟล์หรือไม่
  hasFileInCategory(category: string): boolean {
    return this.filesList.some(f => f.file_category === category);
  }

  goBack() {
    this.location.back();
  }

  // ── File Icon ──────────────────────────────────────────
  getFileIcon(fileType: string): string {
    if (!fileType) return 'fas fa-file';
    if (fileType.includes('pdf')) return 'fas fa-file-pdf';
    if (fileType.includes('image')) return 'fas fa-file-image';
    if (fileType.includes('word') || fileType.includes('officedocument')) return 'fas fa-file-word';
    return 'fas fa-file-alt';
  }

  //ตรวจสอบว่าไฟล์ดังกล่าวเป็นไฟล์รูปภาพหรือไม่
  isImageFile(fileType: string): boolean {
    return fileType?.includes('image') ?? false;
  }

  isPdfFile(fileType: string): boolean {
    return fileType?.includes('pdf') ?? false;
  }

  // ── เปิดหน้าต่าง Modal สำหรับแสดงตัวอย่างไฟล์
  openFileModal(file: any) {
    this.previewFile = file;
    this.cdr.detectChanges();
  }
  //ปิดหน้าต่าง Modal ที่แสดงตัวอย่างไฟล์อยู่
  closeFileModal() {
    this.previewFile = null;
    this.cdr.detectChanges();
  }

}