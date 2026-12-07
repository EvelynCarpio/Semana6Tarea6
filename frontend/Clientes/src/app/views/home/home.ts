import { Component, inject, signal } from '@angular/core';
import { UsuarioService } from '../../services/usuario';

@Component({
  imports: [],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
  standalone: true,
})
export class Home {
  usuarioService = inject(UsuarioService);
  estadoMensaje = signal('');
  esValida = signal(true);

  verificarEnBackend(){
    this.usuarioService.validarSesionBackend().subscribe((valida) => {
      this.esValida.set(valida);
      this.estadoMensaje.set(valida ? 'Sesión válida (200 OK)' : 'La sesión expiro');
    });
  }
}
