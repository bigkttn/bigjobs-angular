import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Api } from '../../services/api';
import { FormsModule } from '@angular/forms';
import { map, Subscription } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router';
import { FirebaseStorageService } from '../../services/firebase-storage.service';
import { AuthService } from '../../services/auth.service';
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
  selector: 'app-profile',
  imports: [CommonModule, FormsModule, FormsModule, SafeUrlPipe],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit, OnDestroy {
  user: any = {};
  originalUser: any = {};

  isVisible: boolean = false;
  isEditMode: boolean = false;
  hasUnsavedChanges: boolean = false;
  isLoading: boolean = false;

  selectedProfileFile: File | null = null;
  currentProfileUrl: string = '';
  currentUserId: string = '';

  educationlist: any[] = [];
  years: number[] = [];
  isSeeker$: any; // เปลี่ยนชื่อตัวแปรให้อ่านง่ายขึ้น (optional)
  private subscriptions: Subscription = new Subscription();
  skillslist: any[] = [];

  originalEditingEdu: any = {};

  isEditingSkill: boolean = false;
  editingSkillId: number | null = null
  originalEditingSkill: any = {};

  isEditingJobtitle: boolean = false;
  editingJobtitleId: number | null = null
  originalEditingJobtitle: any = {};
  jobtitleslist: any[] = [];

  isEditingTyping: boolean = false;
  editingTypingId: number | null = null
  originalEditingTyping: any = {};
  typingSpeedslist: any[] = [];

  isEditingExperiences: boolean = false;
  editingExperienceId: number | null = null
  originalEditingExperience: any = {};
  experienceslist: any[] = [];

  isEditingLanguage: boolean = false;
  editingLanguageId: number | null = null
  originalEditingLanguage: any = {};
  languageProficiencieslist: any[] = [];

  isEditingEdu: boolean = false;
  editingEduId: number | null = null;

  previewFile: any = null;
  // newEducation: any = {};
  // newSkill: any = {};
  // newJobtitle: any = {};
  // newTyping: any = {};
  // newExperience: any = {};


  openFileModal(file: any) {
    this.previewFile = file;
  }

  closeFileModal() {
    this.previewFile = null;
  }

  isImageFile(fileType: string): boolean {
    return fileType?.includes('image') ?? false;
  }

  isPdfFile(fileType: string): boolean {
    return fileType?.includes('pdf') ?? false;
  }

  filesList: any[] = [];
  constructor(
    private api: Api,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private firebaseService: FirebaseStorageService,
    public authService: AuthService

  ) {
    // ดักจับการเปลี่ยนหน้า (ยังคงไว้เหมือนเดิม)
    this.subscriptions.add(
      this.router.events.subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.loadUserData(); // เรียกซ้ำเผื่อมี logic อื่น
        }
      })
    );

    const currentYear = new Date().getFullYear();
    for (let i = currentYear + 5; i >= currentYear - 60; i--) {
      this.years.push(i);
    }
  }

  ngOnInit() {
    // 1. ตรวจสอบ Role
    this.isSeeker$ = this.authService.currentRole$.pipe(map(role => role === 'seeker'));
    this.subscriptions.add(
      this.authService.currentUser$.subscribe(user => {
        if (user) {
          // ดึง ID จาก object user (รองรับหลายชื่อ field)
          this.currentUserId = user.id || user.uid || user.company_id;

          // เมื่อได้ ID แล้ว ค่อยไปดึงข้อมูล Profile ล่าสุดจาก API
          if (this.currentUserId) {
            this.fetchUserProfileFromApi(this.currentUserId);
            this.loadEducation();
            this.loadSkills();
            this.loadJobtitles();
            this.loadTypingSpeeds();
            this.loadExperience();
            this.loadLanguageProficiencies();
            this.loadFiles();

          }
        }
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe(); // ล้าง Subscription ทั้งหมดทีเดียว
  }

  fetchUserProfileFromApi(userId: string) {
    this.isLoading = true;
    this.api.getUserProfile(userId).subscribe({
      next: (res: any) => {
        console.log('📦 ข้อมูลจาก API (ดูบรรทัดนี้):', res);
        // เก็บ original ไว้ใช้ตอน cancel editing
        this.originalUser = { ...res };
        this.user = { ...res };
        this.isVisible = (res.is_visible == 1);


        let imgFromApi = res.profile_image || res.profile_url;

        // เช็คเผื่อค่าเป็น null หรือค่าว่าง
        if (!imgFromApi || imgFromApi === 'null' || imgFromApi === '') {
          this.currentProfileUrl = 'https://placehold.co/150';
        } else {
          this.currentProfileUrl = imgFromApi;
        }

        // console.log('🖼️ รูปที่จะแสดง:', this.currentProfileUrl); // <-- ดูว่า Log นี้พ่น url ออกมาไหม

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading profile:', err);
        this.isLoading = false;
      }
    });
  }

  // ฟังก์ชันเดิม (ปรับให้เรียก fetchUserProfileFromApi)
  loadUserData() {
    // เผื่อกรณี Refresh หน้า แล้ว currentUser$ ยังไม่มา หรือจะดึงจาก Storage เองก็ได้
    // แต่ถ้า subscribe ใน ngOnInit แล้ว ตรงนี้อาจจะไม่จำเป็นต้องเขียนซ้ำ
    // เว้นแต่จะใช้ Logic เดิมคืออ่านจาก LocalStorage
    const currentUser = this.authService.getCurrentUser(); // ใช้ฟังก์ชันจาก Auth ที่แถมให้
    if (currentUser) {
      const uid = currentUser.id || currentUser.uid || currentUser.company_id;
      this.fetchUserProfileFromApi(uid);
    }
  }

  // --- ส่วนอื่นๆ คงเดิม ---

  toggleVisibility(event: any) {

    const newStatus = event.target.checked;
    this.isVisible = newStatus;

    this.api.updateVisibility({
      uid: this.currentUserId,
      status: newStatus
    }).subscribe({
      next: (res) => {
        console.log('Update Visibility Success');
        this.originalUser.is_visible = newStatus ? 1 : 0;
      },
      error: (err) => {
        console.error('Update Failed:', err);
        this.isVisible = !newStatus;
        event.target.checked = !newStatus;
        this.cdr.detectChanges();
        alert('ไม่สามารถเปลี่ยนสถานะได้');
      }
    });
  }

  startEditing() {
    this.isEditMode = true;
    this.user = { ...this.originalUser };
  }

  cancelEditing() {
    if (this.hasUnsavedChanges && !confirm('มีข้อมูลที่ยังไม่บันทึก ต้องการยกเลิกใช่ไหม?')) {
      return;
    }
    this.isEditMode = false;
    this.hasUnsavedChanges = false;
    this.selectedProfileFile = null;
    this.user = { ...this.originalUser };

    const imgFromOriginal = this.originalUser.profile_image || this.originalUser.profile_url;
    if (!imgFromOriginal || imgFromOriginal === 'null' || imgFromOriginal === '') {
      this.currentProfileUrl = 'https://placehold.co/150';
    } else {
      this.currentProfileUrl = imgFromOriginal;
    }
  }

  onFieldChange() {
    this.hasUnsavedChanges = true;
  }

  onImageSelected(event: Event) {
    if (!this.isEditMode) return;
    // ดึงไฟล์แรกที่ผู้ใช้เลือกจาก input file
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.selectedProfileFile = file;
      this.hasUnsavedChanges = true;
      // แสดง preview รูปที่เลือกทันที โดยใช้ FileReader แปลงเป็น base64
      const reader = new FileReader();
      reader.onload = () => {
        this.currentProfileUrl = reader.result as string;
        this.cdr.detectChanges();
      }
      reader.readAsDataURL(file);
    }
  }

  async saveProfile() {
    if (!this.currentUserId) {
      alert('ไม่พบ User ID กรุณา Login ใหม่');
      return;
    }

    // 1. เริ่มโหลด (หมุนติ้วๆ)
    this.isLoading = true;
    this.cdr.detectChanges();

    try {
      console.log('1. ⏳ กำลังเตรียมข้อมูลรูปภาพ...');

      // ✅ แก้จุดตาย: ดึง URL รูปเดิมมาให้ชัวร์ที่สุด (กันค่าเป็น undefined แล้วรูปหาย)
      // ลำดับการหา: เอาจาก profile_image ก่อน -> ถ้าไม่มีเอา profile_url -> ถ้าไม่มีเอาจากที่โชว์อยู่
      let finalImageUrl = this.user.profile_image || this.user.profile_url || this.originalUser.profile_url;

      // ถ้าค่าเดิมเป็น Base64 (จากการ Preview) อย่าเอามาใช้ ให้เอาค่าว่างไปก่อน
      if (finalImageUrl && finalImageUrl.startsWith('data:image')) {
        finalImageUrl = this.originalUser.profile_url || this.originalUser.profile_image;
      }

      // 2. ถ้ามีการเลือกไฟล์ใหม่ -> ต้องรออัปโหลดให้เสร็จก่อน!
      if (this.selectedProfileFile) {
        console.log('2. ☁️ กำลังอัปโหลดรูปภาพไป Firebase...');

        const newUrl = await this.firebaseService.uploadFile(
          this.selectedProfileFile,
          `profileuser/${this.currentUserId}/profile_${Date.now()}`
        );

        // เช็คว่าได้ URL กลับมาจริงไหม
        if (typeof newUrl === 'string' && newUrl.length > 0) {
          console.log('✅ อัปโหลดเสร็จสิ้น ได้ URL:', newUrl);
          finalImageUrl = newUrl;
        } else {
          throw new Error('อัปโหลดรูปภาพไม่สำเร็จ (ได้ค่าว่างกลับมา)');
        }
      } else {
        console.log('2. ⏭️ ไม่มีการเปลี่ยนรูป ใช้รูปเดิม:', finalImageUrl);
      }

      // 3. เตรียมข้อมูลส่ง (ใช้ finalImageUrl ที่ได้มาแน่ๆ แล้ว)
      const uidAsNumber = parseInt(this.currentUserId.toString()); // แปลง ID เป็นตัวเลข

      const dataToSend = {
        ...this.user,

        // อัปเดตทั้ง 2 ชื่อ เพื่อความชัวร์
        profile_image: finalImageUrl,
        profile_url: finalImageUrl,

        // ยัด ID ใส่เข้าไป
        uid: uidAsNumber || this.user.uid,
        user_id: uidAsNumber || this.user.uid,
        id: uidAsNumber || this.user.uid
      };

      console.log('3. 🚀 ส่งข้อมูลไป API:', dataToSend);

      // 4. ยิง API บันทึกข้อมูล
      this.api.updateUserProfile(this.currentUserId, dataToSend).subscribe({
        next: (res) => {
          console.log('4. ✅ บันทึกสำเร็จ');
          alert('บันทึกข้อมูลเรียบร้อย ✅');

          // อัปเดตข้อมูลหน้าจอให้เป็นปัจจุบัน
          this.user = { ...dataToSend };
          this.originalUser = { ...dataToSend };
          this.currentProfileUrl = finalImageUrl; // อัปเดตตัวโชว์

          this.isEditMode = false;
          this.hasUnsavedChanges = false;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('API Error:', err);
          if (err.status === 200 || err.statusText === 'OK') {
            alert('บันทึกสำเร็จ (API Warning)');
            this.isEditMode = false;
            this.isLoading = false;
          } else {
            alert('บันทึกไม่สำเร็จ: ' + (err.error?.message || err.message));
            this.isLoading = false;
          }
          this.cdr.detectChanges();
        }
      });

    } catch (error: any) {
      console.error('Save Error:', error);
      if (error?.message) alert('เกิดข้อผิดพลาด: ' + error.message);
    } finally {
      // ✅ reset เสมอ ไม่ว่าสำเร็จหรือ error
      this.isLoading = false;
      this.isEditMode = false;
      this.selectedProfileFile = null;
      this.cdr.detectChanges();
    }
  }

  newEducation: any = {
    level: '',
    institution: '',
    faculty: '',
    major: '',
    start_date: '',
    end_date: ''
  };


  addEducation() {
    if (!this.currentUserId) {
      alert('ไม่พบ User ID กรุณา Login ใหม่');
      return;
    }

    const dataTosend = { ...this.newEducation, user_id: this.currentUserId };

    this.isLoading = true;

    this.api.addEducation(dataTosend).subscribe({
      next: (res: any) => {
        console.log('เพิ่มการศึกษาเรียบร้อย:', res);
        alert('เพิ่มข้อมูลการศึกษาเรียบร้อย ✅');

        this.newEducation = { level: '', institution: '', faculty: '', major: '', start_date: '', end_date: '' };


        this.loadEducation();
        //ดึงข้อมูลการศึกษาใหม่จาก API มาแสดง (ถ้ามีฟังก์ชัน)
        this.isLoading = false;
        // this.loadEducation();
        this.cdr.detectChanges();

      },
      error: (err) => {
        console.error('เพิ่มข้อมูลการศึกษาไม่สำเร็จ:', err);
        alert('เพิ่มข้อมูลการศึกษาไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    })
  }

  loadEducation() {
    if (!this.currentUserId) {
      return;
    }

    this.api.getEducations(this.currentUserId).subscribe({
      next: (res: any) => {
        console.log('ดึงข้อมูลการศึกษาเรียบร้อย:', res);
        this.educationlist = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ดึงข้อมูลการศึกษาไม่สำเร็จ:', err);
      }
    })
  }

  deleteEducation(education_id: number) {
    // 1. ถามยืนยันก่อนลบ
    const isConfirmed = confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้?');

    // 2. ถ้ากด Cancel (isConfirmed จะเป็น false) ให้หยุดทำงานทันที
    if (!isConfirmed) {
      return;
    }
    console.log('ลบการศึกษา ID:', education_id);
    if (confirm('คุณต้องการลบข้อมูลการศึกษานี้ใช่หรือไม่?')) {
      this.isLoading = true;
      this.api.deleteEducation(education_id).subscribe({
        next: (res: any) => {
          console.log('ลบข้อมูลการศึกษาเรียบร้อย:', res);
          alert('ลบข้อมูลการศึกษาเรียบร้อย ✅');
          this.loadEducation();
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('ลบข้อมูลการศึกษาไม่สำเร็จ:', err);
          alert('ลบข้อมูลการศึกษาไม่สำเร็จ: ' + (err.error?.message || err.message));
          this.isLoading = false;
        }
      });
    }
  }
  startEditEducation(education: any) {
    console.log('ข้อมูลที่จะแก้ไข:', education);
    this.isEditingEdu = true;
    this.editingEduId = education.education_id;

    // สำรองค่าเดิมไว้ กรณี user กด cancel
    this.originalEditingEdu = { ...education };

    this.newEducation = {
      level: education.level,
      institution: education.institution,
      faculty: education.faculty,
      major: education.major,
      start_date: education.year_start ? String(education.year_start) : '',
      end_date: education.year_end ? String(education.year_end) : ''
    };

    // window.scrollTo({ top: 1000, behavior: 'smooth' });
  }

  updateEducationData() {
    if (!this.editingEduId) return;

    // 1. ดึงค่าจากฟอร์ม
    let formStart = this.newEducation.start_date;
    let formEnd = this.newEducation.end_date;

    // 2. ถ้าค่าในฟอร์มเป็นค่าว่าง/0/Null ให้ไปดึง "ค่าเดิม (Original)" มาใช้
    // เช็ค start_date
    if (!formStart || formStart === 0 || formStart === '0' || formStart === '') {
      formStart = this.originalEditingEdu.year_start;
    }

    // เช็ค end_date
    if (!formEnd || formEnd === 0 || formEnd === '0' || formEnd === '') {
      formEnd = this.originalEditingEdu.year_end;
    }

    // 3. แปลงเป็นตัวเลขให้ชัวร์ก่อนส่ง
    const finalStart = Number(formStart);
    const finalEnd = Number(formEnd);

    const dataTosend = {
      ...this.newEducation,
      year_start: finalStart, // ส่งค่าที่กู้คืนมาแล้ว
      year_end: finalEnd      // ส่งค่าที่กู้คืนมาแล้ว
    };

    console.log('🚀 ข้อมูลที่จะบันทึก (แก้ 1970 แล้ว):', dataTosend);

    this.isLoading = true;
    this.api.updateEducation(this.editingEduId, dataTosend).subscribe({
      next: () => {
        alert('แก้ไขข้อมูลสำเร็จ ✅');
        this.loadEducation();
        this.cancelEditEducation();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('แก้ไขข้อมูลไม่สำเร็จ:', err);
        alert('แก้ไขข้อมูลไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    });
  }

  cancelEditEducation() {
    this.isEditingEdu = false;
    this.editingEduId = null;
    this.newEducation = { level: '', institution: '', faculty: '', major: '', start_date: '', end_date: '' };
  }

  newSkill: any = {
    skill_name: '',
    skill_category: '',
    skill_detail: ''
  };

  insertSkill() {
    if (!this.currentUserId) {
      alert('ไม่พบ User ID กรุณา Login ใหม่');
      return;
    }

    const dataTosend = { ...this.newSkill, user_id: this.currentUserId };

    this.isLoading = true;

    this.api.insertSkill(dataTosend).subscribe({
      next: (res: any) => {
        console.log('เพิ่ม skill เรียบร้อย:', res);
        alert('เพิ่ม skill เรียบร้อย ✅');

        this.newSkill = { skill_name: '', skill_category: '', skill_detail: '' };

        this.loadSkills();
        //ดึงข้อมูล skills ใหม่จาก API มาแสดง (ถ้ามีฟังก์ชัน)
        this.isLoading = false;
        // this.loadEducation();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('เพิ่ม skill ไม่สำเร็จ:', err);
        alert('เพิ่ม skill ไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    });
  }

  loadSkills() {
    if (!this.currentUserId) {
      return;
    }

    this.api.getSkills(this.currentUserId).subscribe({
      next: (res: any) => {
        console.log('ดึงข้อมูล skills เรียบร้อย:', res);
        this.skillslist = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ดึงข้อมูล skills ไม่สำเร็จ:', err);
      }
    })
  }

  deleteSkill(skill_id: number) {
    // 1. ถามยืนยันก่อนลบ
    const isConfirmed = confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้?');

    // 2. ถ้ากด Cancel (isConfirmed จะเป็น false) ให้หยุดทำงานทันที
    if (!isConfirmed) {
      return;
    }
    console.log('ลบ skill ID:', skill_id);
    // if (confirm('คุณต้องการลบข้อมูล skill นี้ใช่หรือไม่?')) {
    this.isLoading = true;
    this.api.deleteSkill(skill_id).subscribe({
      next: (res: any) => {
        console.log('ลบข้อมูล skill เรียบร้อย:', res);
        alert('ลบข้อมูล skill เรียบร้อย ✅');
        this.loadSkills();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ลบข้อมูล skill ไม่สำเร็จ:', err);
        alert('ลบข้อมูล skill ไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    });
    // }
  }


  startEditSkill(skill: any) {
    console.log('ข้อมูลที่จะแก้ไข:', skill);
    this.isEditingSkill = true;
    this.editingSkillId = skill.skill_id;

    this.originalEditingSkill = { ...skill };

    this.newSkill = {
      skill_name: skill.skill_name,
      skill_category: skill.skill_category,
      skill_detail: skill.skill_detail
    };

    // window.scrollTo({ top: 1500, behavior: 'smooth' });
  }
  cancelEditSkill() {
    this.isEditingSkill = false;
    this.editingSkillId = null;
    this.newSkill = { skill_name: '', skill_category: '', skill_detail: '' };
  }
  updateSkillData() {
    if (!this.editingSkillId) return;
    const dataTosend = {
      ...this.newSkill,
    }
    this.isLoading = true;
    this.api.updateSkill(this.editingSkillId, dataTosend).subscribe({
      next: () => {
        alert('แก้ไขข้อมูลสำเร็จ ✅');
        this.loadSkills();
        this.cancelEditSkill();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('แก้ไขข้อมูลไม่สำเร็จ:', err);
        alert('แก้ไขข้อมูลไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    });
  }

  // Jobtitle Methods
  newJobtitle: any = {
    jobtitle_name: ''

  };

  insertJobtitle() {
    if (!this.currentUserId) {
      alert('ไม่พบ User ID กรุณา Login ใหม่');
      return;
    }
    const dataTosend = { ...this.newJobtitle, user_id: this.currentUserId };
    this.isLoading = true;
    this.api.insertJobtitle(dataTosend).subscribe({
      next: (res: any) => {
        console.log('เพิ่ม jobtitle เรียบร้อย:', res);
        alert('เพิ่ม jobtitle เรียบร้อย ✅');

        this.newJobtitle = { jobtitle_name: '' };

        this.loadJobtitles();
        //ดึงข้อมูล skills ใหม่จาก API มาแสดง (ถ้ามีฟังก์ชัน)
        this.isLoading = false;
        // this.loadEducation();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('เพิ่ม jobtitle ไม่สำเร็จ:', err);
        alert('เพิ่ม jobtitle ไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    });
  }

  loadJobtitles() {
    if (!this.currentUserId) {
      return;
    }

    this.api.getJobtitles(this.currentUserId).subscribe({
      next: (res: any) => {
        console.log('ดึงข้อมูล jobtitles เรียบร้อย:', res);
        this.jobtitleslist = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ดึงข้อมูล jobtitles ไม่สำเร็จ:', err);
      }
    });
  }

  startEditJobtitle(jobtitle: any) {
    console.log('ข้อมูลที่จะแก้ไข:', jobtitle);
    this.isEditingJobtitle = true;
    this.editingJobtitleId = jobtitle.jobtitle_id;

    this.originalEditingJobtitle = { ...jobtitle };

    this.newJobtitle = {
      jobtitle_name: jobtitle.job_name
    };
    // window.scrollTo({ top: 1500, behavior: 'smooth' });
  }

  deleteJobtitle(jobtitle_id: number) {
    // 1. ถามยืนยันก่อนลบ
    const isConfirmed = confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้?');

    // 2. ถ้ากด Cancel (isConfirmed จะเป็น false) ให้หยุดทำงานทันที
    if (!isConfirmed) {
      return;
    }
    console.log('ลบ jobtitle ID:', jobtitle_id);
    this.api.deleteJobtitle(jobtitle_id).subscribe({
      next: (res: any) => {
        console.log('ลบ jobtitle เรียบร้อย:', res);
        alert('ลบ jobtitle เรียบร้อย ✅');
        this.loadJobtitles();
      },
      error: (err) => {
        console.error('ลบ jobtitle ไม่สำเร็จ:', err);
        alert('ลบ jobtitle ไม่สำเร็จ: ' + (err.error?.message || err.message));
      }
    });
  }

  cancelEditJobtitle() {
    this.isEditingJobtitle = false;
    this.editingJobtitleId = null;
    this.newJobtitle = { jobtitle_name: '' };
  }

  updateJobtitleData() {
    if (!this.editingJobtitleId) return;

    const dataTosend = {
      ...this.newJobtitle,
    }

    this.isLoading = true;
    this.api.updateJobtitle(this.editingJobtitleId, dataTosend).subscribe({
      next: () => {
        alert('แก้ไขข้อมูลสำเร็จ ✅');
        this.loadJobtitles();
        this.cancelEditJobtitle();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('แก้ไขข้อมูลไม่สำเร็จ:', err);
        alert('แก้ไขข้อมูลไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    });
  }

  // Typing Speed Methods
  newTyping: any = {
    typing_language: '',
    typing_wpm: ''

  };

  insertTypingSpeed() {
    console.log('payload:', this.newTyping); // ดูว่าส่งอะไร
    if (!this.currentUserId) {
      alert('ไม่พบ User ID กรุณา Login ใหม่');
      return;
    }
    const dataTosend = { ...this.newTyping, user_id: this.currentUserId };

    this.isLoading = true;

    this.api.insertTypingSpeed(dataTosend).subscribe({
      next: (res: any) => {
        console.log('เพิ่ม typing speed เรียบร้อย:', res);
        alert('เพิ่ม typing speed เรียบร้อย ✅');

        this.newTyping = { typing_language: '', typing_wpm: '' };

        this.loadTypingSpeeds();


        this.isLoading = false;

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('เพิ่ม typing speed ไม่สำเร็จ:', err);
        alert('เพิ่ม typing speed ไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    });
  }

  loadTypingSpeeds() {
    if (!this.currentUserId) {
      return;
    }

    this.api.getTypingSpeed(this.currentUserId).subscribe({
      next: (res: any) => {
        console.log('ดึงข้อมูล typing speeds เรียบร้อย:', res);
        this.typingSpeedslist = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ดึงข้อมูล typing speeds ไม่สำเร็จ:', err);
      }
    });
  }

  startEditTyping(typing: any) {
    console.log('ข้อมูลที่จะแก้ไข:', typing);
    this.isEditingTyping = true;
    this.editingTypingId = typing.typing_id;
    this.originalEditingTyping = { ...typing };

    this.newTyping = {
      typing_language: typing.typing_language,
      typing_wpm: typing.typing_wpm
    };

    // window.scrollTo({ top: 1500, behavior: 'smooth' });
  }

  deleteTyping(typing_id: number) {
    // 1. ถามยืนยันก่อนลบ
    const isConfirmed = confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้?');

    // 2. ถ้ากด Cancel (isConfirmed จะเป็น false) ให้หยุดทำงานทันที
    if (!isConfirmed) {
      return;
    }
    console.log('ลบ typing ID:', typing_id);
    this.api.deleteTypingSpeed(typing_id).subscribe({
      next: (res: any) => {
        console.log('ลบ typing เรียบร้อย:', res);
        alert('ลบ typing เรียบร้อย ✅');
        this.loadTypingSpeeds();
      },
      error: (err) => {
        console.error('ลบ typing ไม่สำเร็จ:', err);
        alert('ลบ typing ไม่สำเร็จ: ' + (err.error?.message || err.message));
      }
    });
  }

  cancelEditTyping() {
    this.isEditingTyping = false;
    this.editingTypingId = null;
    this.newTyping = { typing_language: '', typing_wpm: '' };
  }

  updateTypingData() {
    if (!this.editingTypingId) return;

    const dataTosend = {
      ...this.newTyping,
      typing_id: this.editingTypingId
    }

    this.isLoading = true;
    this.api.updateTypingSpeed(this.editingTypingId, dataTosend).subscribe({
      next: () => {
        alert('แก้ไขข้อมูลสำเร็จ ✅');
        this.loadTypingSpeeds();
        this.cancelEditTyping();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('แก้ไขข้อมูลไม่สำเร็จ:', err);
        alert('แก้ไขข้อมูลไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    });
  }

  //  Experience Methods
  newExperience: any = {
    ex_title: '',
    ex_description: '',
    type: '',
    start_date: '',
    end_date: ''
  };

  InsertExperience() {
    if (!this.currentUserId) {
      alert('ไม่พบ User ID กรุณา Login ใหม่');
      return;
    }

    const dataTosend = { ...this.newExperience, user_id: this.currentUserId };
    this.isLoading = true;

    this.api.insertExperience(dataTosend).subscribe({
      next: (res: any) => {
        console.log('เพิ่มประสบการณ์เรียบร้อย:', res);
        alert('เพิ่มข้อมูลประสบการณ์เรียบร้อย ✅');
        this.newExperience = { ex_title: '', ex_description: '', type: '', start_date: '', end_date: '' };
        this.loadExperience();
        //ดึงข้อมูลประสบการณ์ใหม่จาก API มาแสดง (ถ้ามีฟังก์ชัน)
        this.isLoading = false;
        // this.loadEducation();
        this.cdr.detectChanges();

      },
      error: (err) => {
        console.error('เพิ่มข้อมูลประสบการณ์ไม่สำเร็จ:', err);
        alert('เพิ่มข้อมูลประสบการณ์ไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    })
  }

  loadExperience() {
    if (!this.currentUserId) {
      return;
    }

    this.api.getExperiences(this.currentUserId).subscribe({
      next: (res: any) => {
        console.log('ดึงข้อมูลประสบการณ์เรียบร้อย:', res);
        this.experienceslist = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ดึงข้อมูลประสบการณ์ไม่สำเร็จ:', err);
      }
    })
  }

  deleteExperience(experience_id: number) {
    // 1. ถามยืนยันก่อนลบ
    // const isConfirmed = confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้?');

    // // 2. ถ้ากด Cancel (isConfirmed จะเป็น false) ให้หยุดทำงานทันที
    // if (!isConfirmed) {
    //   return;
    // }
    console.log('ลบประสบการณ์ ID:', experience_id);
    if (confirm('คุณต้องการลบข้อมูลประสบการณ์นี้ใช่หรือไม่?')) {
      this.isLoading = true;
      this.api.deleteExperience(experience_id).subscribe({
        next: (res: any) => {
          console.log('ลบข้อมูลประสบการณ์เรียบร้อย:', res);
          alert('ลบข้อมูลประสบการณ์เรียบร้อย ✅');
          this.loadExperience();
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('ลบข้อมูลประสบการณ์ไม่สำเร็จ:', err);
          alert('ลบข้อมูลประสบการณ์ไม่สำเร็จ: ' + (err.error?.message || err.message));
          this.isLoading = false;
        }
      });
    }
  }

  startEditExperience(experience: any) {
    console.log('ข้อมูลที่จะแก้ไข:', experience);
    this.isEditingExperiences = true;
    this.editingExperienceId = experience.experience_id;

    this.originalEditingExperience = { ...experience };

    this.newExperience = {
      ex_title: experience.ex_title,
      ex_description: experience.ex_description,
      type: experience.type,
      start_date: this.formatDate(experience.start_date),
      end_date: this.formatDate(experience.end_date),
    };

    // window.scrollTo({ top: 1000, behavior: 'smooth' });
  }

  updateExperienceData() {
    if (!this.editingExperienceId) return;

    if (!this.newExperience.start_date || !this.newExperience.end_date) {
      alert('กรุณาระบุวันที่เริ่มและสิ้นสุดให้ครบถ้วน');
      return;
    }

    const dataTosend = {
      ex_title: this.newExperience.ex_title,
      ex_description: this.newExperience.ex_description,
      type: this.newExperience.type,
      start_date: this.newExperience.start_date,
      end_date: this.newExperience.end_date,
    };

    console.log('🚀 ข้อมูลที่จะบันทึก (แก้ 1970 แล้ว):', dataTosend);

    this.isLoading = true;
    this.api.updateExperience(this.editingExperienceId, dataTosend).subscribe({
      next: () => {
        alert('แก้ไขข้อมูลประสบการณ์สำเร็จ ✅');
        this.loadExperience();
        this.cancelEditExperience();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('แก้ไขข้อมูลไม่สำเร็จ:', err);
        alert('แก้ไขข้อมูลไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    });
  }

  cancelEditExperience() {
    this.isEditingExperiences = false;
    this.editingExperienceId = null;
    this.newExperience = { ex_title: '', ex_description: '', type: '', start_date: '', end_date: '' };
  }

  private formatDate(dateString: any): string {
    if (!dateString) return '';
    const date = new Date(dateString); // แปลงเป็น Object Date (เวลาไทยจะถูกคำนวณตรงนี้)
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2); // เติม 0 ข้างหน้าถ้าเลขหลักเดียว
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }


  // Typing Speed Methods
  newLanguageProficiency: any = {
    language: '',
    level: '',
    test_name: '',
    score: ''
  };

  insertLanguageProficiency() {
    if (!this.currentUserId) {
      alert('ไม่พบ User ID กรุณา Login ใหม่');
      return;
    }
    const dataTosend = { ...this.newLanguageProficiency, user_id: this.currentUserId };

    this.isLoading = true;

    this.api.insertLanguageProficiency(dataTosend).subscribe({
      next: (res: any) => {
        console.log('เพิ่ม language proficiency เรียบร้อย:', res);
        alert('เพิ่ม language proficiency เรียบร้อย ✅');

        this.newLanguageProficiency = { language: '', level: '', test_name: '', score: '' };

        this.loadLanguageProficiencies();


        this.isLoading = false;

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('เพิ่ม language proficiency ไม่สำเร็จ:', err);
        alert('เพิ่ม language proficiency ไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    });
  }

  loadLanguageProficiencies() {
    if (!this.currentUserId) {
      return;
    }

    this.api.getLanguageProficiencies(this.currentUserId).subscribe({
      next: (res: any) => {
        console.log('ดึงข้อมูล language proficiencies เรียบร้อย:', res);
        this.languageProficiencieslist = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ดึงข้อมูล language proficiencies ไม่สำเร็จ:', err);
      }
    });
  }

  startLanguageProficiencies(language: any) {
    console.log('ข้อมูลที่จะแก้ไข:', language);
    this.isEditingLanguage = true;
    this.editingLanguageId = language.lang_id;
    this.originalEditingLanguage = { ...language };

    this.newLanguageProficiency = {
      language: language.language,
      level: language.level,
      test_name: language.test_name,
      score: language.score,
    };

    // window.scrollTo({ top: 1500, behavior: 'smooth' });
  }

  deleteLanguageProficiency(lang_id: number) {
    // 1. ถามยืนยันก่อนลบ
    const isConfirmed = confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้?');

    // 2. ถ้ากด Cancel (isConfirmed จะเป็น false) ให้หยุดทำงานทันที
    if (!isConfirmed) {
      return;
    }
    console.log('ลบ language ID:', lang_id);
    this.api.deleteLanguageProficiency(lang_id).subscribe({
      next: (res: any) => {
        console.log('ลบ language เรียบร้อย:', res);
        alert('ลบ language เรียบร้อย ✅');
        this.loadLanguageProficiencies();
      },
      error: (err) => {
        console.error('ลบ language ไม่สำเร็จ:', err);
        alert('ลบ language ไม่สำเร็จ: ' + (err.error?.message || err.message));
      }
    });
  }

  cancelEditLanguageProficiency() {
    this.isEditingLanguage = false;
    this.editingLanguageId = null;
    this.newLanguageProficiency = { language: '', level: '', test_name: '', score: '' };
  }

  updateLanguageProficiency() {
    if (!this.editingLanguageId) return;

    const dataTosend = {
      ...this.newLanguageProficiency,
      lang_id: this.editingLanguageId
    }

    this.isLoading = true;
    console.log('🚀 ข้อมูลที่จะบันทึก (แก้ 1970 แล้ว):', dataTosend, this.editingLanguageId);
    this.api.updateLanguageProficiency(this.editingLanguageId, dataTosend).subscribe({
      next: () => {
        alert('แก้ไขข้อมูลสำเร็จ ✅');
        this.loadLanguageProficiencies();
        this.cancelEditLanguageProficiency();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('แก้ไขข้อมูลไม่สำเร็จ:', err);
        alert('แก้ไขข้อมูลไม่สำเร็จ: ' + (err.error?.message || err.message));
        this.isLoading = false;
      }
    });
  }


  // 1. โหลดรายการไฟล์ทั้งหมดของผู้ใช้
  loadFiles() {
    if (!this.currentUserId) return;

    this.api.getFilesByUserId(this.currentUserId).subscribe({
      next: (res: any) => {
        console.log('ดึงข้อมูลไฟล์เรียบร้อย:', res);
        this.filesList = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ดึงข้อมูลไฟล์ไม่สำเร็จ:', err);
      }
    });
  }

  // 2. ฟังก์ชันอัปโหลดไฟล์ (Firebase + MySQL)
  async onFileUpload(event: any, category: string = 'other') {
    // ดึงไฟล์ที่ผู้ใช้เลือกจากช่อง input อัปโหลดไฟล์
    const file = event.target.files[0];
    if (!file || !this.currentUserId) return;

    // reset input value เพื่อให้อัปโหลดไฟล์ชื่อเดิมซ้ำได้
    event.target.value = '';

    try {
      this.isLoading = true;
      this.cdr.detectChanges();

      // ก. อัปโหลดไป Firebase Storage (ใส่ category ใน path ด้วย)
      const filePath = `user_documents/${this.currentUserId}/${category}_${Date.now()}_${file.name}`;
      const downloadURL = await this.firebaseService.uploadFile(file, filePath);

      // ข. เตรียมข้อมูลส่ง API (เพิ่ม file_category)
      const fileData = {
        user_id: parseInt(this.currentUserId),
        file_path: downloadURL,
        file_name: file.name,
        file_type: file.type,
        file_category: category   // ← field ใหม่ที่ใช้กรองใน template
      };

      // ค. บันทึกลง MySQL ผ่าน API
      this.api.saveFileRecord(fileData).subscribe({
        next: () => {
          alert('อัปโหลดสำเร็จ ✅');
          this.loadFiles();
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('บันทึกไฟล์ลง Database ไม่สำเร็จ:', err);
          alert('เกิดข้อผิดพลาดในการบันทึกข้อมูลลง Database');
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });

    } catch (error) {
      console.error('Firebase Upload Error:', error);
      alert('อัปโหลดไฟล์ไปที่ Cloud ไม่สำเร็จ');
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  // 3. ฟังก์ชันลบไฟล์ (เรียกใช้ API delete ที่เราเพิ่งสร้าง)
  deleteFile(fileId: number) {
    if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการลบไฟล์นี้?')) return;

    this.api.deleteFileRecord(fileId).subscribe({
      next: (res: any) => {
        alert('ลบข้อมูลไฟล์สำเร็จ ✅');
        this.loadFiles(); // รีโหลดรายการใหม่เพื่ออัปเดตหน้าจอ
      },
      error: (err) => {
        console.error('ลบไฟล์ไม่สำเร็จ:', err);
        alert('ไม่สามารถลบไฟล์ได้ กรุณาลองใหม่');
      }
    });
  }

  // ฟังก์ชันสำหรับคืนค่าชื่อ Class ของ FontAwesome ตามประเภทไฟล์
  getFileIcon(fileType: string): string {
    if (!fileType) return 'fas fa-file'; // กรณีไม่มีประเภทไฟล์

    if (fileType.includes('pdf')) {
      return 'fas fa-file-pdf';
    } else if (fileType.includes('image')) {
      return 'fas fa-file-image';
    } else if (fileType.includes('word') || fileType.includes('officedocument')) {
      return 'fas fa-file-word';
    } else {
      return 'fas fa-file-alt';
    }
  }
}