import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as L from 'leaflet';
import { Api } from '../../services/api';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-user-to-profile-company',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './user-to-profile-company.html',
  styleUrl: './user-to-profile-company.scss',
})
export class UserToProfileCompany implements OnInit {
  companyData: any = {};
  companyPosts: any[] = [];
  verificationStatus: string = 'not_submitted';
  isLoading: boolean = true;
  companyId: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: Api,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    const iconDefault = L.icon({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
      iconSize: [25, 41], iconAnchor: [12, 41],
      popupAnchor: [1, -34], shadowSize: [41, 41]
    });
    L.Marker.prototype.options.icon = iconDefault;

    this.companyId = this.route.snapshot.paramMap.get('id') || '';
    if (this.companyId) {
      this.loadProfile();
      this.loadPosts();
      this.loadVerification();
    }
  }

  loadProfile() {
    this.api.getCompanyProfile(this.companyId).subscribe({
      next: (res: any) => {
        this.companyData = res;
        this.isLoading = false;
        const lat = res.company_latitude ? +res.company_latitude : 13.7563;
        const lng = res.company_longitude ? +res.company_longitude : 100.5018;
        setTimeout(() => this.initMap(lat, lng), 300);
        this.cdr.detectChanges();
      },
      error: () => { this.isLoading = false; }
    });
  }

  loadPosts() {
    this.api.getPostbycompanyid(this.companyId).subscribe({
      next: (res: any) => {
        this.companyPosts = res || [];
        this.cdr.detectChanges();
      }
    });
  }

  loadVerification() {
    this.api.getVerificationStatus(this.companyId).subscribe({
      next: (res: any) => {
        this.verificationStatus = res.status || 'not_submitted';
        this.cdr.detectChanges();
      }
    });
  }

  initMap(lat: number, lng: number) {
    const container = L.DomUtil.get('public-map');
    if (container) (container as any)._leaflet_id = null;
    const map = L.map('public-map').setView([lat, lng], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    L.marker([lat, lng]).addTo(map)
      .bindPopup(this.companyData.company_name || '')
      .openPopup();
    setTimeout(() => map.invalidateSize(), 200);
  }

  viewJobDetail(postId: number) {
    this.router.navigate(['/user/job-deteils', postId]); // ✅ แก้ route ให้ตรง
  }

  goBack() {
    window.history.back();
  }
}
