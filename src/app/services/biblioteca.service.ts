import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Usuario {
    id_usuario: number;
    nombre: string;
    apellido_paterno: string;
    apellido_materno: string;
    email: string;
    telefono: string;
    estado: string;
    nombre_rol: string;
}

export interface Libro {
    id_libro: number;
    titulo: string;
    isbn: string;
    editorial: string;
    anio_publicacion: number;
    ejemplares_totales: number;
    ejemplares_disponibles: number;
    estado: string;
    id_categoria: number;
    nombre_categoria: string;
    id_autor: number;
    nombre_autor: string;
}

export interface Prestamo {
    id_prestamo: number;
    id_usuario: number;
    usuario: string;
    email: string;
    fecha_prestamo: string;
    fecha_devolucion_estimada: string;
    fecha_devolucion_real: string;
    estado: string;
    id_detalle: number;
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

@Injectable({
    providedIn: 'root'
})
export class BibliotecaService {

    private apiUsuarios = 'http://localhost:3001/api/usuarios';
    private apiLibros = 'http://localhost:3002/api/libros';
    private apiPrestamos = 'http://localhost:3003/api/prestamos';

    constructor(private http: HttpClient) {}

    obtenerUsuarios(): Observable<Usuario[]> {
        return this.http.get<Usuario[]>(this.apiUsuarios);
    }

    obtenerLibros(): Observable<Libro[]> {
        return this.http.get<Libro[]>(this.apiLibros);
    }

    buscarLibros(texto: string): Observable<Libro[]> {
        return this.http.get<Libro[]>(`${this.apiLibros}/buscar/${encodeURIComponent(texto)}`);
    }

    obtenerPrestamos(): Observable<Prestamo[]> {
        return this.http.get<Prestamo[]>(this.apiPrestamos);
    }

    obtenerPrestamosActivos(): Observable<Prestamo[]> {
        return this.http.get<Prestamo[]>(`${this.apiPrestamos}/activos/lista`);
    }

    obtenerHistorialUsuario(idUsuario: number): Observable<Prestamo[]> {
        return this.http.get<Prestamo[]>(`${this.apiPrestamos}/usuario/${idUsuario}`);
    }

    crearPrestamo(prestamo: CrearPrestamo): Observable<any> {
        return this.http.post(this.apiPrestamos, prestamo);
    }

    devolverPrestamo(idPrestamo: number): Observable<any> {
        return this.http.put(`${this.apiPrestamos}/devolver/${idPrestamo}`, {});
    }
}