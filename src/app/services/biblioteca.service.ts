import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// =====================================================
// INTERFACES DE USUARIOS
// =====================================================

export interface Rol {
  id_rol: number;
  nombre_rol: string;
}

export interface Usuario {
  id_usuario: number;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string | null;
  email: string;
  telefono: string | null;
  id_rol: number;
  nombre_rol: string;
  estado: 'Activo' | 'Inactivo';
  fecha_registro: string;
}

export interface UsuarioGuardar {
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string | null;
  email: string;
  telefono: string | null;
  password: string;
  id_rol: number;
  estado?: 'Activo' | 'Inactivo';
}

// =====================================================
// INTERFACES DE LIBROS
// =====================================================

export interface Categoria {
  id_categoria: number;
  nombre_categoria: string;
  descripcion: string | null;
}

export interface Autor {
  id_autor: number;
  nombre_autor: string;
  nacionalidad: string | null;
}

export interface Libro {
  id_libro: number;
  titulo: string;
  isbn: string | null;
  editorial: string | null;
  anio_publicacion: number | null;
  id_categoria: number;
  nombre_categoria: string;
  id_autor: number;
  nombre_autor: string;
  ejemplares_totales: number;
  ejemplares_disponibles: number;
  estado: 'Disponible' | 'Agotado' | 'Inactivo';
  fecha_registro: string;
}

export interface LibroGuardar {
  titulo: string;
  isbn: string | null;
  editorial: string | null;
  anio_publicacion: number | null;
  id_categoria: number;
  id_autor: number;
  ejemplares_totales: number;
  ejemplares_disponibles: number;
  estado: 'Disponible' | 'Agotado' | 'Inactivo';
}

// =====================================================
// INTERFACES DE PRÉSTAMOS
// =====================================================

export interface Prestamo {
  id_prestamo: number;
  id_usuario: number;
  usuario: string;
  email?: string;
  fecha_prestamo: string;
  fecha_devolucion_estimada: string;
  fecha_devolucion_real: string | null;
  estado: 'Activo' | 'Devuelto' | 'Vencido';
  id_detalle?: number;
  id_libro: number;
  libro: string;
  cantidad: number;
}

export interface CrearPrestamo {
  id_usuario: number;
  id_libro: number;
  cantidad: number;
  fecha_devolucion_estimada: string;
}

export interface RespuestaApi {
  mensaje: string;
  id_usuario?: number;
  id_libro?: number;
  id_prestamo?: number;
  prestamos_actualizados?: number;
}

// =====================================================
// SERVICIO
// =====================================================

@Injectable({
  providedIn: 'root'
})
export class BibliotecaService {

  private readonly apiUsuarios =
    'http://localhost:3001/api/usuarios';

  private readonly apiLibros =
    'http://localhost:3002/api/libros';

  private readonly apiPrestamos =
    'http://localhost:3003/api/prestamos';

  constructor(private readonly http: HttpClient) {}

  // ===================================================
  // USUARIOS
  // ===================================================

  obtenerUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUsuarios);
  }

  obtenerUsuario(idUsuario: number): Observable<Usuario> {
    return this.http.get<Usuario>(
      `${this.apiUsuarios}/${idUsuario}`
    );
  }

  obtenerRoles(): Observable<Rol[]> {
    return this.http.get<Rol[]>(
      `${this.apiUsuarios}/roles/lista`
    );
  }

  crearUsuario(
    usuario: UsuarioGuardar
  ): Observable<RespuestaApi> {
    return this.http.post<RespuestaApi>(
      this.apiUsuarios,
      usuario
    );
  }

  actualizarUsuario(
    idUsuario: number,
    usuario: UsuarioGuardar
  ): Observable<RespuestaApi> {
    return this.http.put<RespuestaApi>(
      `${this.apiUsuarios}/${idUsuario}`,
      usuario
    );
  }

  desactivarUsuario(
    idUsuario: number
  ): Observable<RespuestaApi> {
    return this.http.delete<RespuestaApi>(
      `${this.apiUsuarios}/${idUsuario}`
    );
  }

  // ===================================================
  // LIBROS
  // ===================================================

  obtenerLibros(): Observable<Libro[]> {
    return this.http.get<Libro[]>(this.apiLibros);
  }

  obtenerLibro(idLibro: number): Observable<Libro> {
    return this.http.get<Libro>(
      `${this.apiLibros}/${idLibro}`
    );
  }

  buscarLibros(texto: string): Observable<Libro[]> {
    return this.http.get<Libro[]>(
      `${this.apiLibros}/buscar/${encodeURIComponent(texto)}`
    );
  }

  obtenerCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(
      `${this.apiLibros}/categorias/lista`
    );
  }

  obtenerAutores(): Observable<Autor[]> {
    return this.http.get<Autor[]>(
      `${this.apiLibros}/autores/lista`
    );
  }

  crearLibro(
    libro: LibroGuardar
  ): Observable<RespuestaApi> {
    return this.http.post<RespuestaApi>(
      this.apiLibros,
      libro
    );
  }

  actualizarLibro(
    idLibro: number,
    libro: LibroGuardar
  ): Observable<RespuestaApi> {
    return this.http.put<RespuestaApi>(
      `${this.apiLibros}/${idLibro}`,
      libro
    );
  }

  desactivarLibro(
    idLibro: number
  ): Observable<RespuestaApi> {
    return this.http.delete<RespuestaApi>(
      `${this.apiLibros}/${idLibro}`
    );
  }

  // ===================================================
  // PRÉSTAMOS
  // ===================================================

  obtenerPrestamos(): Observable<Prestamo[]> {
    return this.http.get<Prestamo[]>(
      this.apiPrestamos
    );
  }

  obtenerPrestamosActivos(): Observable<Prestamo[]> {
    return this.http.get<Prestamo[]>(
      `${this.apiPrestamos}/activos/lista`
    );
  }

  obtenerHistorialUsuario(
    idUsuario: number
  ): Observable<Prestamo[]> {
    return this.http.get<Prestamo[]>(
      `${this.apiPrestamos}/usuario/${idUsuario}`
    );
  }

  crearPrestamo(
    prestamo: CrearPrestamo
  ): Observable<RespuestaApi> {
    return this.http.post<RespuestaApi>(
      this.apiPrestamos,
      prestamo
    );
  }

  devolverPrestamo(
    idPrestamo: number
  ): Observable<RespuestaApi> {
    return this.http.put<RespuestaApi>(
      `${this.apiPrestamos}/devolver/${idPrestamo}`,
      {}
    );
  }

  actualizarPrestamosVencidos(): Observable<RespuestaApi> {
    return this.http.put<RespuestaApi>(
      `${this.apiPrestamos}/vencidos/actualizar`,
      {}
    );
  }
}