import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Api } from '../../../services/api';

@Component({
  selector: 'app-homepage',
  imports: [FormsModule, CommonModule, HttpClientModule, RouterModule],
  templateUrl: './homepage.html',
  styleUrl: './homepage.scss',
})
export class Homepage implements OnInit {
  isLoading: boolean = false;
  companyPost: any[] = [];

  constructor(
    private router: Router,
    private api: Api,
    private cdr: ChangeDetectorRef,

  ) { }
  ngOnInit() {
    this.loadPostCompany();
  }

  loadPostCompany() {
    this.isLoading = true;
    // console.log('sdfsdf', this.isLoading);
    this.api.getPostcompanyAndLogo().subscribe({
      next: (res: any) => {
        console.log('ข้อมูลจาก API:', res);
        this.isLoading = false;
        this.companyPost = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ดึงข้อมูลไม่สำเร็จ:', err);
        this.isLoading = false;
      }

    });

  }
}
