import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
    BibliotecaService,
    Usuario,
    Libro,
    Prestamo,
    CrearPrestamo
} from './services/biblioteca.service';

@Component({
    selector: 'app-root',
    imports: [CommonModule, FormsModule],
    templateUrl: './app.html',
    styleUrl: './app.css'
})
export class App implements OnInit {

    titulo = 'Biblioteca Angular 21';

    usuarios: Usuario[] = [];
    alumnos: Usuario[] = [];
    libros: Libro[] = [];
    prestamosActivos: Prestamo[] = [];
    historial: Prestamo[] = [];

    textoBuscar = '';
    idUsuarioHistorial = 0;

    mensaje = '';
    tipoMensaje: 'success' | 'danger' | 'warning' | 'info' = 'success';

    nuevoPrestamo: CrearPrestamo = {
        id_usuario: 0,
        id_libro: 0,
        cantidad: 1,
        fecha_devolucion_estimada: ''
    };

    cargando = false;

    constructor(private bibliotecaService: BibliotecaService) {}

    ngOnInit(): void {
        this.establecerFechaDefault();
        this.cargarUsuarios();
        this.cargarLibros();
        this.cargarPrestamosActivos();
    }

    establecerFechaDefault(): void {
        const fecha = new Date();
        fecha.setDate(fecha.getDate() + 7);

        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');

        this.nuevoPrestamo.fecha_devolucion_estimada = `${anio}-${mes}-${dia}`;
    }

    mostrarMensaje(mensaje: string, tipo: 'success' | 'danger' | 'warning' | 'info' = 'success'): void {
        this.mensaje = mensaje;
        this.tipoMensaje = tipo;

        setTimeout(() => {
            this.mensaje = '';
        }, 4000);
    }

    cargarUsuarios(): void {
        this.bibliotecaService.obtenerUsuarios().subscribe({
            next: (usuarios) => {
                this.usuarios = usuarios;
                this.alumnos = usuarios.filter(usuario => usuario.nombre_rol === 'Alumno');
            },
            error: (error) => {
                console.error(error);
                this.mostrarMensaje('Error al cargar usuarios', 'danger');
            }
        });
    }

    cargarLibros(): void {
        this.cargando = true;

        this.bibliotecaService.obtenerLibros().subscribe({
            next: (libros) => {
                this.libros = libros;
                this.cargando = false;
            },
            error: (error) => {
                console.error(error);
                this.cargando = false;
                this.mostrarMensaje('Error al cargar libros', 'danger');
            }
        });
    }

    buscarLibros(): void {
        const texto = this.textoBuscar.trim();

        if (texto === '') {
            this.cargarLibros();
            return;
        }

        this.cargando = true;

        this.bibliotecaService.buscarLibros(texto).subscribe({
            next: (libros) => {
                this.libros = libros;
                this.cargando = false;
            },
            error: (error) => {
                console.error(error);
                this.cargando = false;
                this.mostrarMensaje('Error al buscar libros', 'danger');
            }
        });
    }

    cargarPrestamosActivos(): void {
        this.bibliotecaService.obtenerPrestamosActivos().subscribe({
            next: (prestamos) => {
                this.prestamosActivos = prestamos;
            },
            error: (error) => {
                console.error(error);
                this.mostrarMensaje('Error al cargar préstamos activos', 'danger');
            }
        });
    }

    consultarHistorial(): void {
        if (this.idUsuarioHistorial === 0) {
            this.mostrarMensaje('Selecciona un alumno para consultar su historial', 'warning');
            return;
        }

        this.bibliotecaService.obtenerHistorialUsuario(this.idUsuarioHistorial).subscribe({
            next: (prestamos) => {
                this.historial = prestamos;

                if (prestamos.length === 0) {
                    this.mostrarMensaje('El alumno no tiene historial de préstamos', 'info');
                }
            },
            error: (error) => {
                console.error(error);
                this.mostrarMensaje('Error al consultar historial', 'danger');
            }
        });
    }

    solicitarPrestamo(): void {
        if (this.nuevoPrestamo.id_usuario === 0) {
            this.mostrarMensaje('Selecciona un alumno', 'warning');
            return;
        }

        if (this.nuevoPrestamo.id_libro === 0) {
            this.mostrarMensaje('Selecciona un libro', 'warning');
            return;
        }

        if (this.nuevoPrestamo.cantidad <= 0) {
            this.mostrarMensaje('La cantidad debe ser mayor a cero', 'warning');
            return;
        }

        if (!this.nuevoPrestamo.fecha_devolucion_estimada) {
            this.mostrarMensaje('Selecciona la fecha de devolución estimada', 'warning');
            return;
        }

        this.bibliotecaService.crearPrestamo(this.nuevoPrestamo).subscribe({
            next: (respuesta) => {
                this.mostrarMensaje(respuesta.mensaje, 'success');

                this.nuevoPrestamo = {
                    id_usuario: 0,
                    id_libro: 0,
                    cantidad: 1,
                    fecha_devolucion_estimada: ''
                };

                this.establecerFechaDefault();
                this.cargarLibros();
                this.cargarPrestamosActivos();
                this.historial = [];
            },
            error: (error) => {
                console.error(error);

                const mensajeError = error.error?.mensaje || 'Error al registrar préstamo';
                this.mostrarMensaje(mensajeError, 'danger');
            }
        });
    }

    devolverPrestamo(idPrestamo: number): void {
        const confirmar = confirm('¿Seguro que deseas devolver este préstamo?');

        if (!confirmar) {
            return;
        }

        this.bibliotecaService.devolverPrestamo(idPrestamo).subscribe({
            next: (respuesta) => {
                this.mostrarMensaje(respuesta.mensaje, 'success');
                this.cargarLibros();
                this.cargarPrestamosActivos();

                if (this.idUsuarioHistorial !== 0) {
                    this.consultarHistorial();
                }
            },
            error: (error) => {
                console.error(error);

                const mensajeError = error.error?.mensaje || 'Error al devolver préstamo';
                this.mostrarMensaje(mensajeError, 'danger');
            }
        });
    }

    obtenerClaseEstado(estado: string): string {
        if (estado === 'Activo') {
            return 'badge bg-primary';
        }

        if (estado === 'Devuelto') {
            return 'badge bg-success';
        }

        if (estado === 'Vencido') {
            return 'badge bg-danger';
        }

        if (estado === 'Disponible') {
            return 'badge bg-success';
        }

        if (estado === 'Agotado') {
            return 'badge bg-warning text-dark';
        }

        if (estado === 'Inactivo') {
            return 'badge bg-danger';
        }

        return 'badge bg-secondary';
    }

    librosDisponibles(): Libro[] {
        return this.libros.filter(libro => libro.estado === 'Disponible' && libro.ejemplares_disponibles > 0);
    }
}