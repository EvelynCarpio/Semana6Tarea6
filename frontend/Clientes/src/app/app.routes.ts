import { Routes } from '@angular/router';
import { Login } from './views/login/login';
import { usuarioGuard } from './services/usuario';
import { Home } from './views/home/home';


export const routes: Routes = [

    {path: 'login', component: Login},
    {path: 'home', component: Home, canActivate:[usuarioGuard]},
    {path: '**', redirectTo: 'home'}

];
