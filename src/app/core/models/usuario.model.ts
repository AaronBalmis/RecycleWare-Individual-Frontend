export enum Rol {
  PARTICULAR = 'PARTICULAR',
  EMPRESA = 'EMPRESA',
  ADMIN = 'ADMIN',
  INVITADO = 'INVITADO'
}

export interface Usuario {
  id: number;
  nombre: string;
  dni: string;
  telefono: string;
  correo: string;
  password?: string; 
  direccion: string;
  localidad: string;
  codigoPostal: string;
  razonSocial?: string;
  nombreContacto?: string;
  rol: Rol;
}