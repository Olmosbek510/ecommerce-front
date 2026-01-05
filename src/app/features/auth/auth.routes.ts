import { Routes } from '@angular/router';
import { LoginPage } from './pages/login/login.page';
import { RegisterPage } from './pages/register/register.page';

export const AUTH_ROUTES: Routes = [
    { path: '', component: LoginPage },        // /login loads this if mounted at /login
    { path: 'register', component: RegisterPage },
];
