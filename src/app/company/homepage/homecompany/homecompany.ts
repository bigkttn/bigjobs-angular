import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Api } from '../../../services/api';

@Component({
  selector: 'app-homecompany',
  imports: [FormsModule, CommonModule, HttpClientModule, RouterModule],
  templateUrl: './homecompany.html',
  styleUrl: './homecompany.scss',
})
export class Homecompany implements OnInit {

  publicUsers: any[] = [];
  isLoading: boolean = false;
  constructor(
    private router: Router,
    private api: Api,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.fetchPublicUsers();
  }


  fetchPublicUsers() {
    this.isLoading = true;
    this.api.getUserPublic().subscribe({
      next: (res: any) => {
        console.log('ข้อมูลจาก API:', res);
        this.publicUsers = res;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ดึงข้อมูลไม่สำเร็จ:', err);
        this.isLoading = false;
      }

    });
  }


}
