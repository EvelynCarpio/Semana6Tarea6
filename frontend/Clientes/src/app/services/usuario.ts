import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, finalize, map, of, tap, throwError } from 'rxjs';


@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = 'http://localhost/TareaSemana6/backend/api.php';

  usuarioActual = signal<string | null>(localStorage.getItem('nombreUsuario'));

  iniciarCsrf() {
    return this.http.get(`${this.apiUrl}?op=csrf`);
  }

  login(username: string, password: string) {
    return this.http.post<any>(`${this.apiUrl}?op=login`, { username, password }).pipe(
      tap((res) => this.guardarSesion(res.username))
    );
  }

  registrar(username: string, password: string) {
    return this.http.post<any>(`${this.apiUrl}?op=registrar`, { username, password });
  }

  validarSesionBackend() {
    return this.http.get<any>(`${this.apiUrl}?op=validar`).pipe(
      map((res) => {
        if (res.autenticado && res.username) {
          this.guardarSesion(res.username);
          return true;
        }
        this.limpiarSesion();
        return false;
      }),
      catchError(() => {
        this.limpiarSesion();
        return of(false);
      })
    );
  }

  logout() {
    this.http.post(`${this.apiUrl}?op=logout`, {}).pipe(
      finalize(() => {
        this.limpiarSesion();
        this.router.navigate(['/login']);
      })
    ).subscribe();
  }

  guardarSesion(username: string) {
    localStorage.setItem('nombreUsuario', username);
    this.usuarioActual.set(username);
  }

  limpiarSesion() {
    localStorage.removeItem('nombreUsuario');
    this.usuarioActual.set(null);
  }
}


  export const usuarioInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const usuarioService = inject(UsuarioService);

  const token = document.cookie.split('; ').find(c => c.startsWith('XSRF-TOKEN='))?.split('=')[1];

  const peticion = req.clone({
    withCredentials: true,
    setHeaders: token && req.method !== 'GET' ? { 'X-XSRF-TOKEN': decodeURIComponent(token) } : {}
  });

  return next(peticion).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !req.url.includes('op=login')) {
        usuarioService.limpiarSesion();
        router.navigate(['/login']);
      }
      return throwError(() => err);
    })
  );
};


  export const usuarioGuard: CanActivateFn = () => {
  const usuarioService = inject(UsuarioService);
  const router = inject(Router);

  return usuarioService.validarSesionBackend().pipe(
    map((valida) => valida || router.createUrlTree(['/login']))
  );

  
};