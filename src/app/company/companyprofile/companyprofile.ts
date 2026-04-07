import { HttpClientModule } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { map, Subscription, firstValueFrom } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FirebaseStorageService } from '../../services/firebase-storage.service';
import { Api } from '../../services/api';
import { NavigationEnd, Router } from '@angular/router';
import * as L from 'leaflet';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-companyprofile',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './companyprofile.html',
  styleUrl: './companyprofile.scss',
})
export class Companyprofile implements OnInit, OnDestroy {
  // --- UI State ---
  isEditing: boolean = false;        // สถานะแก้ไข
  hasUnsavedChanges: boolean = false; // เช็คว่ามีการแก้ไขแล้วหรือยัง
  isLoading: boolean = false;

  // --- Data ---
  companyData: any = {};    // ข้อมูลจริงสำหรับแสดงผล
  tempData: any = {};       // ข้อมูลจำลองสำหรับแก้ไข (Edit Mode)
  companyPost: any[] = [];
  // --- Images ---
  currntLogoUrl: string = 'https://placehold.co/150';
  currntCoverUrl: string = 'https://placehold.co/600x200';
  selectedLogoFile: File | null = null;
  selectedCoverFile: File | null = null;

  // --- Verification ---
  dbdFile: File | null = null;
  verificationStatus: string = 'not_submitted';
  verificationComment: string = '';
  currentDbdUrl: string | null = null;

  currentCompanyId: string = '';
  isCompany$: any;
  private routeSub: Subscription | undefined;

  constructor(
    private firebaseService: FirebaseStorageService,
    public authService: AuthService,
    private api: Api,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.routeSub = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) this.loadVerificationStatus();
    });
  }

  // --- Dirty Check: เตือนเมื่อพยายามปิดแท็บ/รีเฟรช ---
  // @HostListener('window:beforeunload', ['$event'])
  // unloadNotification($event: any) {
  //   if (this.hasUnsavedChanges || this.selectedLogoFile || this.selectedCoverFile) {
  //     $event.returnValue = true;
  //   }
  // }

  ngOnInit() {
    const iconRetinaUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png';
    const iconUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png';
    const shadowUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png';

    const iconDefault = L.icon({
      iconRetinaUrl,
      iconUrl,
      shadowUrl,
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      tooltipAnchor: [16, -28],
      shadowSize: [41, 41]
    });

    L.Marker.prototype.options.icon = iconDefault;
    this.isCompany$ = this.authService.currentRole$.pipe(map(role => role === 'company'));
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentCompanyId = user.id || user.uid || user.company_id;
        this.loadFullProfile();
        this.loadVerificationStatus();
        this.loadPostCompanybyid();
      }
    });
  }

  // --- 1. Edit Mode Logic ---

  startEditing() {
    this.isEditing = true;
    // ต้อง Clone ข้อมูลมาใส่ tempData ทุกครั้งที่กด Edit ไม่งั้น Input จะว่างหรือ Error
    this.tempData = { ...this.companyData };
  }

  cancelEditing() {
    if (this.hasUnsavedChanges && !confirm('มีการเปลี่ยนแปลงที่ยังไม่บันทึก ต้องการยกเลิกใช่หรือไม่?')) {
      return;
    }
    this.isEditing = false;
    this.hasUnsavedChanges = false;
    this.selectedLogoFile = null;
    this.selectedCoverFile = null;

    // รีเซ็ตรูปภาพกลับไปเป็นของเดิม (ถ้ามีการเปลี่ยนแต่ยังไม่เซฟ)
    this.currntLogoUrl = this.companyData.logo_image || 'https://placehold.co/150';
    this.currntCoverUrl = this.companyData.cover_image || 'https://placehold.co/600x200';
    this.tempData = {};
  }

  onFieldChange() {
    this.hasUnsavedChanges = true;
  }


  saveAllChanges() {
    console.log('1. เริ่มต้นการบันทึก...');
    this.isLoading = true;
    this.cdr.detectChanges();

    // สร้าง Object ข้อมูลที่จะส่ง
    const dataToSend = { ...this.tempData };

    // แปลงค่าพิกัดให้เป็นตัวเลขทศนิยม (Float)
    if (dataToSend.latitude) dataToSend.latitude = parseFloat(dataToSend.latitude);
    if (dataToSend.longitude) dataToSend.longitude = parseFloat(dataToSend.longitude);

    // ลบค่าที่ระบบสร้างให้อัตโนมัติหรือข้อมูลที่ไม่จำเป็นต้องส่งไปอัปเดตผ่าน API นี้
    delete dataToSend.created_at;
    delete dataToSend.updated_at;
    delete dataToSend.company_id;
    delete dataToSend.google_id;
    delete dataToSend.logo_image;
    delete dataToSend.cover_image;


    //จะอัปโหลดรูปไปที่ Firebase ก่อน แล้วนำ URL ที่ได้ไปอัปเดตผ่าน API
    const imageUploads = async () => {
      if (this.selectedLogoFile) {
        const url = await this.firebaseService.uploadFile(this.selectedLogoFile, `profiles/${this.currentCompanyId}/logo_${Date.now()}`);
        await firstValueFrom(this.api.updateCompanyProfileImages({ company_id: this.currentCompanyId, url, type: 'logo' }));
      }
      if (this.selectedCoverFile) {
        const url = await this.firebaseService.uploadFile(this.selectedCoverFile, `profiles/${this.currentCompanyId}/cover_${Date.now()}`);
        await firstValueFrom(this.api.updateCompanyProfileImages({ company_id: this.currentCompanyId, url, type: 'cover' }));
      }
    };

    // รอให้กระบวนการอัปโหลดรูปภาพเสร็จสิ้นก่อน
    imageUploads().then(() => {

      // ถ้าไม่มีการแก้ Text รีเฟรชเลย
      if (!this.hasUnsavedChanges) {
        alert('บันทึกรูปภาพเรียบร้อยแล้ว!');
        window.location.reload();
        return;
      }

      console.log('2. กำลังส่งข้อมูล Text ไป API...', dataToSend);

      // ตั้งเวลา 2 วิ ถ้า API ไม่ตอบสนอง ให้ Reload เลย 
      const forceReloadTimer = setTimeout(() => {
        console.warn('API ตอบช้า บังคับรีเฟรชหน้าจอ...');
        window.location.reload();
      }, 2000); // 2000ms = 2 วินาที

      // ยิง API
      this.api.updateCompanyInfo(this.currentCompanyId, dataToSend).subscribe({
        next: (res) => {
          clearTimeout(forceReloadTimer); // ยกเลิกตัวจับเวลาถ้าเสร็จก่อน
          alert('บันทึกข้อมูลเรียบร้อยแล้ว!');
          window.location.reload();
        },
        error: (err) => {
          clearTimeout(forceReloadTimer); // ยกเลิกตัวจับเวลา

          // เช็คว่า error หลอกๆ หรือไม่ (status 200 text OK)
          if (err.status === 200 || err.statusText === 'OK') {
            window.location.reload();
          } else {
            console.error('API Error:', err);
            alert('เกิดข้อผิดพลาด: ' + (err.error?.message || err.message));
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        }
      });

    }).catch(err => {
      console.error('Image Upload Error:', err);
      alert('เกิดข้อผิดพลาดรูปภาพ: ' + err.message);
      this.isLoading = false;
      this.cdr.detectChanges();
    });
  }


  onImageSelected(event: Event, type: 'logo' | 'cover'): void {
    // ให้เปลี่ยนรูปได้เฉพาะตอน Edit Mode หรือไม่? (ถ้าเอาอิสระไม่ต้องเช็ค isEditing)
    if (!this.isEditing) {
      // ถ้าอยากให้แก้รูปได้ต้องกด Edit ก่อน ให้เปิดบรรทัดนี้
      // return alert('กรุณากด Edit ก่อนเปลี่ยนรูป'); 
    }

    // ดึงข้อมูลไฟล์แรกที่ผู้ใช้เลือกจาก Input
    const file = (event.target as HTMLInputElement).files?.[0];

    if (file) {
      // เก็บไฟล์ลงในตัวแปรที่ตรงกับประเภท (เพื่อเตรียมนำไปอัปโหลดลง Firebase ภายหลัง)
      if (type === 'logo') this.selectedLogoFile = file;
      else this.selectedCoverFile = file;

      // ปรับสถานะว่ามีการเปลี่ยนแปลงข้อมูลแล้ว (เอาไว้เช็คก่อนกด Save)
      this.hasUnsavedChanges = true;

      // (แสดงรูปให้ดูก่อนอัปโหลดจริง)
      const reader = new FileReader();
      // เมื่อ FileReader อ่านไฟล์เสร็จแล้ว ให้ทำงานในฟังก์ชันนี้
      reader.onload = () => {

        // นำผลลัพธ์ (Base64 string) ไปใส่ในตัวแปรสำหรับแสดงผลบนหน้าจอ
        if (type === 'logo') this.currntLogoUrl = reader.result as string;
        else this.currntCoverUrl = reader.result as string;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  // --- 4. Load Data & Map ---

  loadFullProfile() {
    this.api.getCompanyProfile(this.currentCompanyId).subscribe((res: any) => {
      this.companyData = res;
      this.currntLogoUrl = res.logo_image || 'https://placehold.co/150';
      this.currntCoverUrl = res.cover_image || 'https://placehold.co/600x200';

      // ส่วนของการจัดการแผนที่ 
      if (res.company_latitude && res.company_longitude) {
        // หากมีข้อมูลพิกัดจากฐานข้อมูล ให้นำมาแปลงเป็นตัวเลข (Number) แล้วสร้างแผนที่
        setTimeout(() => this.initMap(Number(res.company_latitude), Number(res.company_longitude)), 300);
      } else {
        // หากไม่มีข้อมูลพิกัด ให้กำหนดพิกัดเริ่มต้นเป็นกรุงเทพมหานคร (BKK)
        setTimeout(() => this.initMap(13.7563, 100.5018), 300); // Default BKK
      }
      this.cdr.detectChanges();
    });
  }

  initMap(lat: number, lng: number): void {
    // ดึง Element ของแผนที่ (id="map") มาตรวจสอบ
    const container = L.DomUtil.get('map');

    // เคลียร์ค่า _leaflet_id ทิ้ง เพื่อป้องกัน Error "Map container is already initialized"
    if (container) (container as any)._leaflet_id = null;

    // สร้างแผนที่และตั้งค่าจุดกึ่งกลาง (Center) พร้อมระดับการซูม (Zoom Level 13)
    const map = L.map('map').setView([lat, lng], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);//  ดึงภาพแผนที่ (Tiles) จาก OpenStreetMap มาวางซ้อนลงบน Map
    L.marker([lat, lng]).addTo(map).bindPopup(this.companyData.company_name || 'My Company').openPopup();// ปักหมุด (Marker) ลงบนพิกัดที่ระบุ พร้อมผูก Popup เป็นชื่อบริษัท และสั่งให้เปิด Popup อัตโนมัติ
    setTimeout(() => map.invalidateSize(), 200);
  }
  loadVerificationStatus() {
    if (!this.currentCompanyId) return;
    this.api.getVerificationStatus(this.currentCompanyId).subscribe({
      next: (res: any) => {
        this.verificationStatus = res.status || 'not_submitted';
        this.verificationComment = res.comment || '';
        this.currentDbdUrl = res.dbd_file || res.dbd_url || null;
        this.cdr.detectChanges();
      }
    });
  }

  async onVerifySubmit() {
    if (!this.dbdFile || !this.currentCompanyId) return;
    this.isLoading = true;

    try {
      const path = `documents/${this.currentCompanyId}/dbd_${Date.now()}`;
      const dbdUrl = await this.firebaseService.uploadFile(this.dbdFile, path);

      this.api.uploadCompanyDocs({ company_id: this.currentCompanyId, dbd_url: dbdUrl }).subscribe({
        next: () => {
          alert('Verification document submitted!');
          this.verificationStatus = 'pending';
          this.currentDbdUrl = dbdUrl;
          this.dbdFile = null;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          alert('Database update failed');
          this.isLoading = false;
        }
      });
    } catch (error) {
      alert('File upload failed');
      this.isLoading = false;
    }
  }

  //ดึงข้อมูลไฟล์เมื่อผู้ใช้กดเลือกไฟล์จาก <input type="file">
  onFileSelected(event: Event) { this.dbdFile = (event.currentTarget as HTMLInputElement).files?.[0] || null; }
  //Lifecycle Hook ของ Angular จะทำงานเมื่อคอมโพเนนต์นี้ถูกทำลาย (เช่น ปิดหน้า หรือเปลี่ยนหน้า)
  ngOnDestroy() { if (this.routeSub) this.routeSub.unsubscribe(); }

  loadPostCompanybyid() {
    if (!this.currentCompanyId) return;

    this.isLoading = true;
    this.api.getPostbycompanyid(this.currentCompanyId).subscribe({
      next: (res: any) => {
        console.log('ข้อมูลจาก API:', res);
        this.isLoading = false;

        // Handle ทั้งกรณีที่ API ส่งกลับมาเป็น Array โดยตรง หรือซ้อนมาใน Object
        if (Array.isArray(res)) {
          this.companyPost = res;
        } else if (res && Array.isArray(res.data)) {
          this.companyPost = res.data;
        } else if (res && Array.isArray(res.posts)) {
          this.companyPost = res.posts;
        } else {
          this.companyPost = []; // fallback ป้องกัน NgFor crash
        }

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ดึงข้อมูลไม่สำเร็จ:', err);
        this.isLoading = false;
        this.companyPost = []; // ป้องกัน NgFor crash เมื่อ API error
      }
    });
  }
  // companyprofile.ts
  editPost(postId: number) {
    this.router.navigate(['/company/edit-post', postId]);
  }
}


