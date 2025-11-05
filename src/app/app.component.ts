import { Component, signal, OnInit, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Tarea } from './models/tarea.interface';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  tareas = signal<Tarea[]>([]);
  nextId = signal<number>(1);
  isLoading = signal<boolean>(true);
  
  // Datos del formulario
  nuevoTitulo = '';
  nuevaDescripcion = '';
  
  // Control de edición
  tareaEditandoId: number | null = null;
  tituloEditando = '';
  descripcionEditando = '';

  constructor() {
    // Detectar tema del sistema
    this.detectSystemTheme();
    
    // Escuchar cambios en el tema del sistema
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      this.applyTheme(e.matches ? 'dark' : 'light');
    });
  }

  ngOnInit(): void {
    // Simular carga inicial
    setTimeout(() => {
      this.isLoading.set(false);
    }, 1500);
  }

  detectSystemTheme(): void {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.applyTheme(prefersDark ? 'dark' : 'light');
  }

applyTheme(theme: 'light' | 'dark'): void {
  document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'calmdark' : 'calm');
}


  agregarTarea(): void {
    if (this.nuevoTitulo.trim() && this.nuevaDescripcion.trim()) {
      const nuevaTarea: Tarea = {
        id: this.nextId(),
        titulo: this.nuevoTitulo.trim(),
        descripcion: this.nuevaDescripcion.trim(),
        completada: false
      };
      
      this.tareas.update(tareas => [...tareas, nuevaTarea]);
      this.nextId.update(id => id + 1);
      
      // Limpiar formulario
      this.nuevoTitulo = '';
      this.nuevaDescripcion = '';
    }
  }

  eliminarTarea(id: number): void {
    this.tareas.update(tareas => tareas.filter(t => t.id !== id));
  }

  toggleEstado(id: number): void {
    this.tareas.update(tareas =>
      tareas.map(t => t.id === id ? { ...t, completada: !t.completada } : t)
    );
  }

  iniciarEdicion(tarea: Tarea): void {
    this.tareaEditandoId = tarea.id;
    this.tituloEditando = tarea.titulo;
    this.descripcionEditando = tarea.descripcion;
  }

  guardarEdicion(id: number): void {
    if (this.tituloEditando.trim() && this.descripcionEditando.trim()) {
      this.tareas.update(tareas =>
        tareas.map(t => t.id === id
          ? { ...t, titulo: this.tituloEditando.trim(), descripcion: this.descripcionEditando.trim() }
          : t
        )
      );
      this.cancelarEdicion();
    }
  }

  cancelarEdicion(): void {
    this.tareaEditandoId = null;
    this.tituloEditando = '';
    this.descripcionEditando = '';
  }

  estaEditando(id: number): boolean {
    return this.tareaEditandoId === id;
  }
}
