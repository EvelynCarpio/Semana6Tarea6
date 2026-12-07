import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validator, Validators } from '@angular/forms';
import { UsuarioService } from '../../services/usuario';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';


@Component({
  imports: [  ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
  standalone: true,
})
export class Login implements OnInit {
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);

  cargando = signal(false);
  errorMensaje = signal('');

  loginForm = inject(FormBuilder).nonNullable.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(4)]]
  });

  ngOnInit() {
    this.usuarioService.iniciarCsrf().subscribe();
    this.loginForm.reset();
    this.usuarioService.iniciarCsrf().subscribe();
  }

  iniciarSesion() {
    if (this.loginForm.invalid) return;

    this.cargando.set(true);
    this.errorMensaje.set('');

    const { username, password } = this.loginForm.getRawValue();
    this.usuarioService.login(username, password)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/home']),
        error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error de conexión')
      });
  }

  exitoMensaje = signal('');

  crearUsuario() {
    if (this.loginForm.invalid) return;
    this.cargando.set(true);
    this.errorMensaje.set('');
    this.exitoMensaje.set('');

    const { username, password } = this.loginForm.getRawValue();
    this.usuarioService.registrar(username, password).subscribe({
      next: (res) => {
        this.cargando.set(false);
        this.exitoMensaje.set(res.mensaje);
      },
      error: (err) => {
        this.cargando.set(false);
        this.errorMensaje.set(err.error?.mensaje || 'No se pudo crear el usuario.');
      }
    });
  }

}
