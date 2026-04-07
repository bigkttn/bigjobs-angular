import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const authGuard = () => {
    const router = inject(Router);

    // 1. เช็คว่ามีข้อมูล User ใน LocalStorage หรือไม่
    const user = localStorage.getItem('currentUser');

    if (user) {
        return true; // ✅ ถ้ามีข้อมูล: อนุญาตให้ผ่านไปได้
    }

    // 2. ถ้าไม่มีข้อมูล: สั่งให้กลับไปหน้า Login
    router.navigate(['/login']);
    return false;
};