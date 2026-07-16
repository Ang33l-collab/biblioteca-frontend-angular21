import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  BibliotecaService,
  Rol,
  Usuario,
  UsuarioGuardar,
  Categoria,
  Autor,
  Libro,
  LibroGuardar,
  Prestamo,
  CrearPrestamo
} from './services/biblioteca.service';

type Seccion =
  | 'inicio'
  | 'usuarios'
  | 'libros'
  | 'prestamos';

type TipoMensaje =
  | 'success'
  | 'danger'
  | 'warning'
  | 'info';

@Component({
  selector: 'app-root',
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  // ===================================================
  // ESTADO GENERAL
  // ===================================================

  seccionActiva: Seccion = 'inicio';

  mensaje = '';
  tipoMensaje: TipoMensaje = 'success';

  cargandoUsuarios = false;
  cargandoLibros = false;
  cargandoPrestamos = false;

  // ===================================================
  // USUARIOS
  // ===================================================

  usuarios: Usuario[] = [];
  roles: Rol[] = [];

  editandoUsuario = false;
  idUsuarioEditando = 0;

  formularioUsuario: UsuarioGuardar = {
    nombre: '',
    apellido_paterno: '',
    apellido_materno: null,
    email: '',
    telefono: null,
    password: '',
    id_rol: 0,
    estado: 'Activo'
  };

  // ===================================================
  // LIBROS
  // ===================================================

  libros: Libro[] = [];
  categorias: Categoria[] = [];
  autores: Autor[] = [];

  textoBuscarLibro = '';

  editandoLibro = false;
  idLibroEditando = 0;

  formularioLibro: LibroGuardar = {
    titulo: '',
    isbn: null,
    editorial: null,
    anio_publicacion: null,
    id_categoria: 0,
    id_autor: 0,
    ejemplares_totales: 1,
    ejemplares_disponibles: 1,
    estado: 'Disponible'
  };

  // ===================================================
  // PRÉSTAMOS
  // ===================================================

  prestamos: Prestamo[] = [];
  prestamosActivos: Prestamo[] = [];
  historialUsuario: Prestamo[] = [];

  idUsuarioHistorial = 0;

  formularioPrestamo: CrearPrestamo = {
    id_usuario: 0,
    id_libro: 0,
    cantidad: 1,
    fecha_devolucion_estimada: ''
  };

  constructor(
    private readonly bibliotecaService: BibliotecaService
  ) {}

  ngOnInit(): void {
    this.establecerFechaPrestamo();
    this.cargarTodo();
  }

  // ===================================================
  // NAVEGACIÓN Y MENSAJES
  // ===================================================

  cambiarSeccion(seccion: Seccion): void {
    this.seccionActiva = seccion;

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  mostrarMensaje(
    texto: string,
    tipo: TipoMensaje = 'success'
  ): void {
    this.mensaje = texto;
    this.tipoMensaje = tipo;

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

    setTimeout(() => {
      if (this.mensaje === texto) {
        this.mensaje = '';
      }
    }, 4500);
  }

  obtenerMensajeError(
    error: any,
    mensajePredeterminado: string
  ): string {
    return (
      error?.error?.mensaje ||
      error?.error?.error ||
      error?.message ||
      mensajePredeterminado
    );
  }

  cargarTodo(): void {
    this.cargarRoles();
    this.cargarUsuarios();

    this.cargarCategorias();
    this.cargarAutores();
    this.cargarLibros();

    this.cargarPrestamos();
    this.cargarPrestamosActivos();
  }

  // ===================================================
  // USUARIOS
  // ===================================================

  cargarRoles(): void {
    this.bibliotecaService.obtenerRoles().subscribe({
      next: (roles) => {
        this.roles = roles;
      },
      error: (error) => {
        console.error(error);

        this.mostrarMensaje(
          this.obtenerMensajeError(
            error,
            'No fue posible cargar los roles'
          ),
          'danger'
        );
      }
    });
  }

  cargarUsuarios(): void {
    this.cargandoUsuarios = true;

    this.bibliotecaService.obtenerUsuarios().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
        this.cargandoUsuarios = false;
      },
      error: (error) => {
        console.error(error);
        this.cargandoUsuarios = false;

        this.mostrarMensaje(
          this.obtenerMensajeError(
            error,
            'No fue posible cargar los usuarios'
          ),
          'danger'
        );
      }
    });
  }

  guardarUsuario(): void {
    const nombre =
      this.formularioUsuario.nombre.trim();

    const apellidoPaterno =
      this.formularioUsuario.apellido_paterno.trim();

    const email =
      this.formularioUsuario.email.trim();

    if (
      !nombre ||
      !apellidoPaterno ||
      !email ||
      this.formularioUsuario.id_rol <= 0
    ) {
      this.mostrarMensaje(
        'Nombre, apellido paterno, correo y rol son obligatorios',
        'warning'
      );

      return;
    }

    if (
      !this.editandoUsuario &&
      !this.formularioUsuario.password.trim()
    ) {
      this.mostrarMensaje(
        'La contraseña es obligatoria para registrar un usuario',
        'warning'
      );

      return;
    }

    const usuario: UsuarioGuardar = {
      nombre,
      apellido_paterno: apellidoPaterno,
      apellido_materno:
        this.formularioUsuario.apellido_materno?.trim() ||
        null,
      email,
      telefono:
        this.formularioUsuario.telefono?.trim() ||
        null,
      password:
        this.formularioUsuario.password,
      id_rol:
        Number(this.formularioUsuario.id_rol),
      estado:
        this.formularioUsuario.estado || 'Activo'
    };

    if (this.editandoUsuario) {
      this.bibliotecaService
        .actualizarUsuario(
          this.idUsuarioEditando,
          usuario
        )
        .subscribe({
          next: (respuesta) => {
            this.mostrarMensaje(
              respuesta.mensaje,
              'success'
            );

            this.cancelarEdicionUsuario();
            this.cargarUsuarios();
          },
          error: (error) => {
            console.error(error);

            this.mostrarMensaje(
              this.obtenerMensajeError(
                error,
                'No fue posible actualizar el usuario'
              ),
              'danger'
            );
          }
        });

      return;
    }

    this.bibliotecaService
      .crearUsuario(usuario)
      .subscribe({
        next: (respuesta) => {
          this.mostrarMensaje(
            respuesta.mensaje,
            'success'
          );

          this.limpiarFormularioUsuario();
          this.cargarUsuarios();
        },
        error: (error) => {
          console.error(error);

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible registrar el usuario'
            ),
            'danger'
          );
        }
      });
  }

  editarUsuario(usuario: Usuario): void {
    this.editandoUsuario = true;
    this.idUsuarioEditando = usuario.id_usuario;

    this.formularioUsuario = {
      nombre: usuario.nombre,
      apellido_paterno: usuario.apellido_paterno,
      apellido_materno:
        usuario.apellido_materno || null,
      email: usuario.email,
      telefono: usuario.telefono || null,
      password: '',
      id_rol: usuario.id_rol,
      estado: usuario.estado
    };

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  cancelarEdicionUsuario(): void {
    this.editandoUsuario = false;
    this.idUsuarioEditando = 0;
    this.limpiarFormularioUsuario();
  }

  limpiarFormularioUsuario(): void {
    this.formularioUsuario = {
      nombre: '',
      apellido_paterno: '',
      apellido_materno: null,
      email: '',
      telefono: null,
      password: '',
      id_rol: 0,
      estado: 'Activo'
    };
  }

  desactivarUsuario(usuario: Usuario): void {
    if (usuario.estado === 'Inactivo') {
      return;
    }

    const confirmar = confirm(
      `¿Deseas desactivar al usuario ${usuario.nombre} ${usuario.apellido_paterno}?`
    );

    if (!confirmar) {
      return;
    }

    this.bibliotecaService
      .desactivarUsuario(usuario.id_usuario)
      .subscribe({
        next: (respuesta) => {
          this.mostrarMensaje(
            respuesta.mensaje,
            'success'
          );

          this.cargarUsuarios();
        },
        error: (error) => {
          console.error(error);

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible desactivar el usuario'
            ),
            'danger'
          );
        }
      });
  }

  // ===================================================
  // LIBROS
  // ===================================================

  cargarCategorias(): void {
    this.bibliotecaService
      .obtenerCategorias()
      .subscribe({
        next: (categorias) => {
          this.categorias = categorias;
        },
        error: (error) => {
          console.error(error);

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible cargar las categorías'
            ),
            'danger'
          );
        }
      });
  }

  cargarAutores(): void {
    this.bibliotecaService
      .obtenerAutores()
      .subscribe({
        next: (autores) => {
          this.autores = autores;
        },
        error: (error) => {
          console.error(error);

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible cargar los autores'
            ),
            'danger'
          );
        }
      });
  }

  cargarLibros(): void {
    this.cargandoLibros = true;

    this.bibliotecaService.obtenerLibros().subscribe({
      next: (libros) => {
        this.libros = libros;
        this.cargandoLibros = false;
      },
      error: (error) => {
        console.error(error);
        this.cargandoLibros = false;

        this.mostrarMensaje(
          this.obtenerMensajeError(
            error,
            'No fue posible cargar los libros'
          ),
          'danger'
        );
      }
    });
  }

  buscarLibros(): void {
    const texto = this.textoBuscarLibro.trim();

    if (!texto) {
      this.cargarLibros();
      return;
    }

    this.cargandoLibros = true;

    this.bibliotecaService
      .buscarLibros(texto)
      .subscribe({
        next: (libros) => {
          this.libros = libros;
          this.cargandoLibros = false;
        },
        error: (error) => {
          console.error(error);
          this.cargandoLibros = false;

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible realizar la búsqueda'
            ),
            'danger'
          );
        }
      });
  }

  limpiarBusquedaLibros(): void {
    this.textoBuscarLibro = '';
    this.cargarLibros();
  }

  guardarLibro(): void {
    const titulo =
      this.formularioLibro.titulo.trim();

    const totales =
      Number(this.formularioLibro.ejemplares_totales);

    const disponibles =
      Number(
        this.formularioLibro.ejemplares_disponibles
      );

    if (
      !titulo ||
      this.formularioLibro.id_categoria <= 0 ||
      this.formularioLibro.id_autor <= 0
    ) {
      this.mostrarMensaje(
        'Título, categoría y autor son obligatorios',
        'warning'
      );

      return;
    }

    if (totales <= 0) {
      this.mostrarMensaje(
        'Los ejemplares totales deben ser mayores a cero',
        'warning'
      );

      return;
    }

    if (
      disponibles < 0 ||
      disponibles > totales
    ) {
      this.mostrarMensaje(
        'Los ejemplares disponibles deben estar entre cero y el total',
        'warning'
      );

      return;
    }

    let estado =
      this.formularioLibro.estado;

    if (
      estado !== 'Inactivo' &&
      disponibles === 0
    ) {
      estado = 'Agotado';
    }

    if (
      estado !== 'Inactivo' &&
      disponibles > 0
    ) {
      estado = 'Disponible';
    }

    const libro: LibroGuardar = {
      titulo,
      isbn:
        this.formularioLibro.isbn?.trim() ||
        null,
      editorial:
        this.formularioLibro.editorial?.trim() ||
        null,
      anio_publicacion:
        this.formularioLibro.anio_publicacion
          ? Number(
              this.formularioLibro.anio_publicacion
            )
          : null,
      id_categoria:
        Number(this.formularioLibro.id_categoria),
      id_autor:
        Number(this.formularioLibro.id_autor),
      ejemplares_totales: totales,
      ejemplares_disponibles: disponibles,
      estado
    };

    if (this.editandoLibro) {
      this.bibliotecaService
        .actualizarLibro(
          this.idLibroEditando,
          libro
        )
        .subscribe({
          next: (respuesta) => {
            this.mostrarMensaje(
              respuesta.mensaje,
              'success'
            );

            this.cancelarEdicionLibro();
            this.cargarLibros();
            this.cargarPrestamosActivos();
          },
          error: (error) => {
            console.error(error);

            this.mostrarMensaje(
              this.obtenerMensajeError(
                error,
                'No fue posible actualizar el libro'
              ),
              'danger'
            );
          }
        });

      return;
    }

    this.bibliotecaService
      .crearLibro(libro)
      .subscribe({
        next: (respuesta) => {
          this.mostrarMensaje(
            respuesta.mensaje,
            'success'
          );

          this.limpiarFormularioLibro();
          this.cargarLibros();
        },
        error: (error) => {
          console.error(error);

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible registrar el libro'
            ),
            'danger'
          );
        }
      });
  }

  editarLibro(libro: Libro): void {
    this.editandoLibro = true;
    this.idLibroEditando = libro.id_libro;

    this.formularioLibro = {
      titulo: libro.titulo,
      isbn: libro.isbn,
      editorial: libro.editorial,
      anio_publicacion:
        libro.anio_publicacion,
      id_categoria: libro.id_categoria,
      id_autor: libro.id_autor,
      ejemplares_totales:
        libro.ejemplares_totales,
      ejemplares_disponibles:
        libro.ejemplares_disponibles,
      estado: libro.estado
    };

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  cancelarEdicionLibro(): void {
    this.editandoLibro = false;
    this.idLibroEditando = 0;
    this.limpiarFormularioLibro();
  }

  limpiarFormularioLibro(): void {
    this.formularioLibro = {
      titulo: '',
      isbn: null,
      editorial: null,
      anio_publicacion: null,
      id_categoria: 0,
      id_autor: 0,
      ejemplares_totales: 1,
      ejemplares_disponibles: 1,
      estado: 'Disponible'
    };
  }

  desactivarLibro(libro: Libro): void {
    if (libro.estado === 'Inactivo') {
      return;
    }

    const confirmar = confirm(
      `¿Deseas desactivar el libro "${libro.titulo}"?`
    );

    if (!confirmar) {
      return;
    }

    this.bibliotecaService
      .desactivarLibro(libro.id_libro)
      .subscribe({
        next: (respuesta) => {
          this.mostrarMensaje(
            respuesta.mensaje,
            'success'
          );

          this.cargarLibros();
        },
        error: (error) => {
          console.error(error);

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible desactivar el libro'
            ),
            'danger'
          );
        }
      });
  }

  // ===================================================
  // PRÉSTAMOS
  // ===================================================

  establecerFechaPrestamo(): void {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + 7);

    const anio = fecha.getFullYear();
    const mes = String(
      fecha.getMonth() + 1
    ).padStart(2, '0');

    const dia = String(
      fecha.getDate()
    ).padStart(2, '0');

    this.formularioPrestamo
      .fecha_devolucion_estimada =
      `${anio}-${mes}-${dia}`;
  }

  cargarPrestamos(): void {
    this.cargandoPrestamos = true;

    this.bibliotecaService
      .obtenerPrestamos()
      .subscribe({
        next: (prestamos) => {
          this.prestamos = prestamos;
          this.cargandoPrestamos = false;
        },
        error: (error) => {
          console.error(error);
          this.cargandoPrestamos = false;

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible cargar los préstamos'
            ),
            'danger'
          );
        }
      });
  }

  cargarPrestamosActivos(): void {
    this.bibliotecaService
      .obtenerPrestamosActivos()
      .subscribe({
        next: (prestamos) => {
          this.prestamosActivos = prestamos;
        },
        error: (error) => {
          console.error(error);

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible cargar los préstamos activos'
            ),
            'danger'
          );
        }
      });
  }

  registrarPrestamo(): void {
    const prestamo: CrearPrestamo = {
      id_usuario:
        Number(this.formularioPrestamo.id_usuario),
      id_libro:
        Number(this.formularioPrestamo.id_libro),
      cantidad:
        Number(this.formularioPrestamo.cantidad),
      fecha_devolucion_estimada:
        this.formularioPrestamo
          .fecha_devolucion_estimada
    };

    if (
      prestamo.id_usuario <= 0 ||
      prestamo.id_libro <= 0
    ) {
      this.mostrarMensaje(
        'Selecciona un alumno y un libro',
        'warning'
      );

      return;
    }

    if (prestamo.cantidad <= 0) {
      this.mostrarMensaje(
        'La cantidad debe ser mayor a cero',
        'warning'
      );

      return;
    }

    if (!prestamo.fecha_devolucion_estimada) {
      this.mostrarMensaje(
        'Selecciona la fecha estimada de devolución',
        'warning'
      );

      return;
    }

    this.bibliotecaService
      .crearPrestamo(prestamo)
      .subscribe({
        next: (respuesta) => {
          this.mostrarMensaje(
            respuesta.mensaje,
            'success'
          );

          this.limpiarFormularioPrestamo();
          this.refrescarDatosPrestamos();
        },
        error: (error) => {
          console.error(error);

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible registrar el préstamo'
            ),
            'danger'
          );
        }
      });
  }

  limpiarFormularioPrestamo(): void {
    this.formularioPrestamo = {
      id_usuario: 0,
      id_libro: 0,
      cantidad: 1,
      fecha_devolucion_estimada: ''
    };

    this.establecerFechaPrestamo();
  }

  devolverPrestamo(prestamo: Prestamo): void {
    const confirmar = confirm(
      `¿Deseas registrar la devolución de "${prestamo.libro}"?`
    );

    if (!confirmar) {
      return;
    }

    this.bibliotecaService
      .devolverPrestamo(prestamo.id_prestamo)
      .subscribe({
        next: (respuesta) => {
          this.mostrarMensaje(
            respuesta.mensaje,
            'success'
          );

          this.refrescarDatosPrestamos();

          if (this.idUsuarioHistorial > 0) {
            this.consultarHistorial();
          }
        },
        error: (error) => {
          console.error(error);

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible registrar la devolución'
            ),
            'danger'
          );
        }
      });
  }

  consultarHistorial(): void {
    if (this.idUsuarioHistorial <= 0) {
      this.historialUsuario = [];

      this.mostrarMensaje(
        'Selecciona un alumno para consultar su historial',
        'warning'
      );

      return;
    }

    this.bibliotecaService
      .obtenerHistorialUsuario(
        Number(this.idUsuarioHistorial)
      )
      .subscribe({
        next: (historial) => {
          this.historialUsuario = historial;

          if (historial.length === 0) {
            this.mostrarMensaje(
              'El alumno seleccionado no tiene préstamos registrados',
              'info'
            );
          }
        },
        error: (error) => {
          console.error(error);

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible consultar el historial'
            ),
            'danger'
          );
        }
      });
  }

  actualizarVencidos(): void {
    this.bibliotecaService
      .actualizarPrestamosVencidos()
      .subscribe({
        next: (respuesta) => {
          this.mostrarMensaje(
            `${respuesta.mensaje}. Registros actualizados: ${respuesta.prestamos_actualizados ?? 0}`,
            'success'
          );

          this.refrescarDatosPrestamos();
        },
        error: (error) => {
          console.error(error);

          this.mostrarMensaje(
            this.obtenerMensajeError(
              error,
              'No fue posible actualizar los préstamos vencidos'
            ),
            'danger'
          );
        }
      });
  }

  refrescarDatosPrestamos(): void {
    this.cargarLibros();
    this.cargarPrestamos();
    this.cargarPrestamosActivos();
  }

  // ===================================================
  // DATOS CALCULADOS
  // ===================================================

  get usuariosActivos(): Usuario[] {
    return this.usuarios.filter(
      (usuario) => usuario.estado === 'Activo'
    );
  }

  get alumnosActivos(): Usuario[] {
    return this.usuarios.filter(
      (usuario) =>
        usuario.estado === 'Activo' &&
        usuario.nombre_rol === 'Alumno'
    );
  }

  get librosDisponibles(): Libro[] {
    return this.libros.filter(
      (libro) =>
        libro.estado === 'Disponible' &&
        libro.ejemplares_disponibles > 0
    );
  }

  get librosAgotados(): Libro[] {
    return this.libros.filter(
      (libro) => libro.estado === 'Agotado'
    );
  }

  get prestamosDevueltos(): Prestamo[] {
    return this.prestamos.filter(
      (prestamo) =>
        prestamo.estado === 'Devuelto'
    );
  }

  get prestamosVencidos(): Prestamo[] {
    return this.prestamos.filter(
      (prestamo) =>
        prestamo.estado === 'Vencido'
    );
  }

  obtenerClaseEstado(estado: string): string {
    const clases: Record<string, string> = {
      Activo: 'badge bg-primary',
      Devuelto: 'badge bg-success',
      Vencido: 'badge bg-danger',
      Disponible: 'badge bg-success',
      Agotado: 'badge bg-warning text-dark',
      Inactivo: 'badge bg-secondary'
    };

    return clases[estado] ||
      'badge bg-secondary';
  }

  formatearFecha(
    fecha: string | null | undefined
  ): string {
    if (!fecha) {
      return 'Pendiente';
    }

    return fecha.substring(0, 10);
  }
}