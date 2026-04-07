import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Api {

  // uploadCompanyImage(formData: FormData) {
  //   throw new Error('Method not implemented.');
  // }
  // ตรวจสอบให้แน่ใจว่า Backend รันอยู่ที่ port 3000
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  // ใน services/api.ts

  login(data: any) {
    return this.http.post(this.apiUrl + '/login', data);
  }

  registerSeeker(data: any) {
    return this.http.post(this.apiUrl + '/register-seeker', data);
  }

  registerCompany(data: any) {
    return this.http.post(this.apiUrl + '/register-company', data);
  }

  requestOtp(email: string) {
    return this.http.post(`${this.apiUrl}/request-otp`, { email });
  }
  // เพิ่มฟังก์ชันสำหรับ Google Login
  googleLogin(data: { token: string, userType: string }) {
    return this.http.post(`${this.apiUrl}/google-login`, data);
  }
  googleRegister(data: { token: string, userType: string }) {
    return this.http.post(`${this.apiUrl}/google-register`, data);
  }

  // 1. ดึงข้อมูล User (เพื่อเช็คค่า is_visible ล่าสุด)
  getUserProfile(id: string | number) {
    return this.http.get(`${this.apiUrl}/users/${id}`);
  }

  // 2. อัปเดตสถานะ เปิด/ปิด การมองเห็น (Toggle Visibility)
  // data ต้องมี { uid: ..., status: true/false }
  updateVisibility(data: { uid: string | number, status: boolean }) {
    return this.http.put(`${this.apiUrl}/user/visibility`, data);
  }

  // 3. ดึงรายชื่อคนหางาน (เฉพาะคนที่เปิดสถานะ Public) - ใช้สำหรับหน้าค้นหา
  getPublicSeekers() {
    return this.http.get(`${this.apiUrl}/public/seekers`);
  }


  // ✅ เพิ่มฟังก์ชันนี้เข้าไปครับ
  uploadCompanyDocs(data: { company_id: string, dbd_url: string }) {
    return this.http.post(`${this.apiUrl}/company/upload-docs`, data);
  }
  // ✅ เพิ่มฟังก์ชันนี้: ดึงสถานะตรวจสอบ
  getVerificationStatus(companyId: string | number) {
    return this.http.get<{ status: string, comment?: string }>(`${this.apiUrl}/company/verification-status/${companyId}`);
  }

  // services/api.ts
  updateCompanyProfileImages(data: { company_id: string, url: string, type: 'logo' | 'cover' }) {
    return this.http.put(`${this.apiUrl}/company/profile-image`, data);
  }
  getCompanyProfile(companyId: string) {
    return this.http.get(`${this.apiUrl}/company/profile/${companyId}`);
  }
  // ในไฟล์ api.ts
  // อัปเดตข้อมูลทั่วไปของบริษัท (ชื่อ, ประวัติ, เบอร์โทร, ฯลฯ)
  updateCompanyInfo(id: any, data: any) {
    // ต้องมี return ตรงนี้ !!!
    return this.http.put(`${this.apiUrl}/company/update-info`, { company_id: id, ...data });
  }
  updateUserProfile(id: any, data: any) {
    return this.http.put(`${this.apiUrl}/users/update-info`, { user_id: id, ...data });
  }


  // Education APIs
  addEducation(data: any) {
    // ต้องมี / คั่น และสะกด education ให้ถูก
    return this.http.post(`${this.apiUrl}/education/add`, data);
  }

  getEducations(userId: string | number): Observable<any> {
    return this.http.get(`${this.apiUrl}/education/${userId}`);
  }

  deleteEducation(educationId: string | number) {
    return this.http.delete(`${this.apiUrl}/education/delete/${educationId}`);
  }

  updateEducation(educationId: string | number, data: any) {
    return this.http.put(`${this.apiUrl}/education/update/${educationId}`, data);
  }

  // Skill APIs
  insertSkill(data: any) {
    return this.http.post(`${this.apiUrl}/skill/add`, data);
  }

  getSkills(userId: string | number): Observable<any> {
    return this.http.get(`${this.apiUrl}/skill/${userId}`);
  }

  deleteSkill(skillId: string | number) {
    return this.http.delete(`${this.apiUrl}/skill/delete/${skillId}`);
  }

  updateSkill(skillId: string | number, data: any) {
    return this.http.put(`${this.apiUrl}/skill/update/${skillId}`, data);
  }
  // Jobtitle APIs
  insertJobtitle(data: any) {
    return this.http.post(`${this.apiUrl}/jobtitle/add`, data);
  }

  getJobtitles(userId: string | number): Observable<any> {
    return this.http.get(`${this.apiUrl}/jobtitle/${userId}`);
  }

  deleteJobtitle(jobtitleId: string | number) {
    return this.http.delete(`${this.apiUrl}/jobtitle/delete/${jobtitleId}`);
  }

  updateJobtitle(jobtitleId: string | number, data: any) {
    return this.http.put(`${this.apiUrl}/jobtitle/update/${jobtitleId}`, data);
  }

  // Typing Speed APIs
  insertTypingSpeed(data: any) {
    return this.http.post(`${this.apiUrl}/typing_speed/add`, data);
  }

  getTypingSpeed(userId: string | number): Observable<any> {
    return this.http.get(`${this.apiUrl}/typing_speed/${userId}`);
  }

  deleteTypingSpeed(typingId: string | number) {
    return this.http.delete(`${this.apiUrl}/typing_speed/delete/${typingId}`);
  }

  updateTypingSpeed(typingId: string | number, data: any) {
    return this.http.put(`${this.apiUrl}/typing_speed/update/${typingId}`, data);
  }

  // experiences APIs
  insertExperience(data: any) {
    return this.http.post(`${this.apiUrl}/experiences/add`, data);
  }

  getExperiences(userId: string | number): Observable<any> {
    return this.http.get(`${this.apiUrl}/experiences/${userId}`);
  }

  deleteExperience(experienceId: string | number) {
    return this.http.delete(`${this.apiUrl}/experiences/delete/${experienceId}`);
  }

  updateExperience(experienceId: string | number, data: any) {
    return this.http.put(`${this.apiUrl}/experiences/update/${experienceId}`, data);
  }

  // Language Proficiency APIs
  insertLanguageProficiency(data: any) {
    return this.http.post(`${this.apiUrl}/language_proficiency/add`, data);
  }

  getLanguageProficiencies(userId: string | number): Observable<any> {
    return this.http.get(`${this.apiUrl}/language_proficiency/${userId}`);
  }

  deleteLanguageProficiency(languageProficiencyId: string | number) {
    return this.http.delete(`${this.apiUrl}/language_proficiency/delete/${languageProficiencyId}`);
  }

  updateLanguageProficiency(languageProficiencyId: string | number, data: any) {
    return this.http.put(`${this.apiUrl}/language_proficiency/update/${languageProficiencyId}`, data);
  }

  // ใน class Api
  saveFileRecord(data: { user_id: number, file_path: string, file_name: string, file_type: string, file_category: string }) {
    return this.http.post(`${this.apiUrl}/files/add`, data);
  }

  getFilesByUserId(userId: number | string) {
    return this.http.get(`${this.apiUrl}/files/user/${userId}`);
  }

  // ใน class Api
  deleteFileRecord(fileId: number | string) {
    return this.http.delete(`${this.apiUrl}/files/delete/${fileId}`);
  }

  getUserPublic() {
    return this.http.get(`${this.apiUrl}/public/users`);
  }

  createPost(postData: any) {
    return this.http.post(`${this.apiUrl}/companies/posts`, postData);
  }

  getPostcompany() {
    return this.http.get(`${this.apiUrl}/companies/posts`);
  }

  getPostcompanyAndLogo() {
    return this.http.get(`${this.apiUrl}/companies/postsAndCompany`);
  }

  getPostbycompanyid(userId: number | string) {
    return this.http.get(`${this.apiUrl}/posts/bycompanyid/${userId}`);
  }

  updatePost(postId: string | number, postData: any) {
    return this.http.put(`${this.apiUrl}/posts/${postId}`, postData);
  }

  getPostById(Id: string | number) {
    return this.http.get(`${this.apiUrl}/posts/${Id}`);
  }

  getcompanyAndPostByPostId(Id: string | number) {
    return this.http.get(`${this.apiUrl}/postsAndcompany/${Id}`);
  }

  // services/api.ts
  getPendingVerifications() {
    return this.http.get(`${this.apiUrl}/admin/company-verifications`);
  }

  // อัปเดตสถานะเอกสารยืนยันตัวตนบริษัท (approved / rejected)
  // ในไฟล์ services/api.ts
  // ✅ เพิ่มตัวแปร comment เข้าไป
  updateVerificationStatus(verificationId: number, status: string, comment: string) {
    return this.http.put(`${this.apiUrl}/company-verifications/${verificationId}`, { status, comment });
  }
  postFeedback(data: any) {
    return this.http.post(`${this.apiUrl}/feedbacks`, data);
  }

  getAllFeedbacks() {
    return this.http.get(`${this.apiUrl}/feedbacks/all`); // ปรับ URL ตามจริง
  }

  // ในไฟล์ api.ts
  deleteFeedback(id: number) {
    return this.http.delete(`${this.apiUrl}/feedbacks/${id}`);
    // ⚠️ อย่าลืมเช็ค URL ให้ตรงกับพอร์ตของคุณนะครับ
  }

  forgotPassword(email: string) {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(email: string, otpCode: string, newPassword: string) {
    return this.http.post(`${this.apiUrl}/reset-password`, { email, otpCode, newPassword });
  }

  addQuestion(data: { post_id: string | number, question: string, choices: { choice: string, correct: boolean }[] }) {
    return this.http.post(`${this.apiUrl}/questions/add`, data);
  }

  getQuestionsByPost(postId: string | number) {
    return this.http.get(`${this.apiUrl}/questions/post/${postId}`);
  }

  updateQuestion(questionId: number, data: { question: string, choices: { choice: string, correct: boolean }[] }) {
    return this.http.put(`${this.apiUrl}/questions/update/${questionId}`, data);
  }

  deleteQuestion(questionId: number) {
    return this.http.delete(`${this.apiUrl}/questions/delete/${questionId}`);
  }

}  // ← ปิด class

