import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class FirebaseStorageService {
    private storage;

    constructor() {
        // เริ่มต้น Firebase
        const app = initializeApp(environment.firebase);
        this.storage = getStorage(app);
    }

    // ฟังก์ชันอัปโหลดไฟล์
    async uploadFile(file: File, path: string): Promise<string> {
        if (!file) throw new Error('No file provided');

        // สร้าง Reference ไปยังตำแหน่งที่จะเก็บไฟล์ (เช่น companies/123/doc.pdf)
        const storageRef = ref(this.storage, path);

        // อัปโหลด
        const snapshot = await uploadBytes(storageRef, file);

        // ขอ URL กลับมา
        return await getDownloadURL(snapshot.ref);
    }
}