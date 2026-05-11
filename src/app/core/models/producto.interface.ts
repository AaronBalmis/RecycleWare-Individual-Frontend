// Interfaces de soporte (CategoriasProducto, EstadosProducto, etc.)
export interface Categoria {
  id: number;
  nombre: string;
}

export interface Estado {
  id: number;
  nombre: string;
}

export interface Disponibilidad {
  id: number;
  nombre: string;
}

// Interfaz principal (Producto.java)
export interface Producto {
  id: number;
  nombre: string;
  categoria: Categoria;
  estado: Estado;
  disponibilidad: Disponibilidad;
  descripcion: string;
  imagenUrl: string | null; 
}