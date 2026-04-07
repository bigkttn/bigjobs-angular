import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type UserRole = 'guest' | 'seeker' | 'company' | 'admin';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    // 1. ตัวแปร Role
    private roleSubject = new BehaviorSubject<UserRole>('guest');
    public currentRole$ = this.roleSubject.asObservable();

    // 2. ตัวแปร User
    private currentUserSubject = new BehaviorSubject<any>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor() {
        this.loadUserFromStorage();
    }

    private loadUserFromStorage() {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            const user = JSON.parse(storedUser);
            this.roleSubject.next(user.role || 'guest');

            // ✅ เพิ่ม: โหลดข้อมูล User กลับเข้าระบบเมื่อ Refresh หน้า
            this.currentUserSubject.next(user);
        }
    }

    // ✅ เรียกฟังก์ชันนี้ตอน Login สำเร็จ
    login(userData: any) {
        localStorage.setItem('currentUser', JSON.stringify(userData));
        this.roleSubject.next(userData.role);

        // ✅ เพิ่ม: อัปเดตข้อมูล User ให้ Component อื่นรู้
        this.currentUserSubject.next(userData);
    }

    // ✅ เรียกฟังก์ชันนี้ตอน Logout
    logout() {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('token'); // หรือ key อื่นที่คุณใช้เก็บ token
        this.roleSubject.next('guest');

        // ✅ เพิ่ม: ล้างข้อมูล User
        this.currentUserSubject.next(null);
    }

    getRole(): UserRole {
        return this.roleSubject.value;
    }

    // แถม: ฟังก์ชันดึง User ปัจจุบันแบบไม่ต้อง Subscribe
    getCurrentUser() {
        return this.currentUserSubject.value;
    }
}