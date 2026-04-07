import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Register } from './register/register';
import { Homepage } from './user/homepage/homepage/homepage';
import { Homecompany } from './company/homepage/homecompany/homecompany';
import { authGuard } from './auth.guard';
import { Profile } from './user/profile/profile';
import { Companyprofile } from './company/companyprofile/companyprofile';
import { ProfileUser } from './company/profile-user/profile-user';
import { PostJob } from './company/post-job/post-job';
import { EditPostJob } from './company/edit-post-job/edit-post-job';
import { JobDeteils } from './user/job-deteils/job-deteils';
import { AdminHome } from './admin/admin-home/admin-home';
import { CompanyVerification } from './admin/company-verification/company-verification';
import { UserFeedbackComponent } from './user/user-feedback-component/user-feedback-component';
import { CompanyFeedbackComponent } from './company/company-feedback-component/company-feedback-component';
import { Feedbacks } from './admin/feedbacks/feedbacks';
import { UserToProfileCompany } from './user/user-to-profile-company/user-to-profile-company';
import { ForgotPassword } from './forgot-password/forgot-password';
import { CreateQuiz } from './company/create-quiz/create-quiz';

export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: 'full' },


    // หน้า Login/Register เข้าได้ปกติ ไม่ต้องมียาม
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'forgot-password', component: ForgotPassword },

    // 👇 2. เพิ่ม canActivate ตรงนี้ (ถ้าไม่มีของ ห้ามเข้า!)
    {
        path: 'userhome',
        component: Homepage,
        canActivate: [authGuard]
    },
    {
        path: 'companyhome',
        component: Homecompany,
        canActivate: [authGuard]
    },
    {
        path: 'user/profile',
        component: Profile,
        canActivate: [authGuard]
    },
    {
        path: 'company/profile',
        component: Companyprofile,
        canActivate: [authGuard]
    },

    {
        path: 'company/profile-user/:id',
        component: ProfileUser,
        canActivate: [authGuard]
    },

    {
        path: 'company/post-job',
        component: PostJob,
        canActivate: [authGuard]
    },

    {
        path: 'company/edit-post/:id',
        component: EditPostJob,
        canActivate: [authGuard]
    },
    {
        path: 'company/CompanyFeedbackComponent',
        component: CompanyFeedbackComponent,
        canActivate: [authGuard]
    },

    {
        path: 'company/create-questions/:post_id',
        component: CreateQuiz,
        canActivate: [authGuard]
    },


    {
        path: 'user/job-deteils/:id',
        component: JobDeteils,
        canActivate: [authGuard]
    },
    {
        path: 'user/UserFeedbackComponent',
        component: UserFeedbackComponent,
        canActivate: [authGuard]
    },
    {
        path: 'user/UserToProfileCompany/:id',
        component: UserToProfileCompany,
        canActivate: [authGuard]
    },

    {
        path: 'admin/home',
        component: AdminHome,
        canActivate: [authGuard]
    },
    {
        path: 'admin/CompanyVerification',
        component: CompanyVerification,
        canActivate: [authGuard]
    },
    {
        path: 'admin/Feedbacks',
        component: Feedbacks,
        canActivate: [authGuard]
    },
];
