import { api } from '@/api/client';

/**
 * Un nivel del filtro en cascada región → departamento → municipio.
 *
 * Sin argumentos devuelve las regiones; con `region`, sus departamentos; con
 * `departamento`, sus municipios. Siempre sale de lo que hay cargado, así que
 * nunca ofrece un filtro que no devuelve nada.
 */
export async function getUbicaciones(
  filtro: { region?: string; departamento?: string } = {},
): Promise<string[]> {
  const { data } = await api.get<string[]>('/prospects/ubicaciones', {
    params: filtro.departamento
      ? { departamento: filtro.departamento }
      : filtro.region
        ? { region: filtro.region }
        : undefined,
  });
  return data;
}

/** Zonas comerciales de la base (P1 - SEDE, P1 - 2h Cali, P2 - Digital…). */
export async function getZonas(): Promise<string[]> {
  const { data } = await api.get<string[]>('/prospects/zonas');
  return data;
}
