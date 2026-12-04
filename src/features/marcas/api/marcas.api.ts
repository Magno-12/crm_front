import { api } from '@/api/client';

/**
 * Las empresas desde las que el CRM envía correo: Proyectamos (la firma
 * contable) y Pegaplay (la plataforma de lotería y rifas).
 *
 * No son dos clientes del mismo negocio: son dos responsables del tratamiento
 * de datos distintos ante la Ley 1581, cada uno con su NIT, su dominio y su
 * política. Por eso toda la pantalla trabaja sobre una marca a la vez.
 */
export interface Marca {
  id: string;
  clave: string;
  nombre: string;
  razon_social: string;
  nit: string;
  dominio: string;
  remitente: string;
  remitente_nombre: string;
  responder_a: string;
  correo_privacidad: string;
  politica_url: string;
  activa: boolean;
  orden: number;
  /** Las direcciones que se pueden elegir al enviar; salen del dominio. */
  remitentes: string[];
}

export type MarcaUpdate = Partial<
  Pick<
    Marca,
    | 'nombre'
    | 'razon_social'
    | 'nit'
    | 'dominio'
    | 'remitente'
    | 'remitente_nombre'
    | 'responder_a'
    | 'correo_privacidad'
    | 'politica_url'
    | 'activa'
  >
>;

export async function getMarcas(): Promise<Marca[]> {
  const { data } = await api.get<Marca[]>('/marcas');
  return data;
}

export async function updateMarca(id: string, cambios: MarcaUpdate): Promise<Marca> {
  const { data } = await api.patch<Marca>(`/marcas/${id}`, cambios);
  return data;
}
