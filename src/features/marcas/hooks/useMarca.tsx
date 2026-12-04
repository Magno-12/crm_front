import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { setMarcaId } from '@/api/client';
import { getMarcas, type Marca } from '@/features/marcas/api/marcas.api';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FullPageSpinner } from '@/components/common/states';

const GUARDADA = 'crm.marca';

interface MarcaContextValue {
  /** Las marcas disponibles, en el orden en que deben salir en el selector. */
  marcas: Marca[];
  /** La marca sobre la que se está trabajando. */
  marca: Marca | null;
  cambiar: (id: string) => void;
  isLoading: boolean;
}

const MarcaContext = createContext<MarcaContextValue | undefined>(undefined);

/**
 * Mantiene la marca sobre la que trabaja el CRM y se la pasa al cliente HTTP.
 *
 * La elección se recuerda en el navegador: quien trabaja todo el día con
 * Pegaplay no tiene que volver a elegirla en cada entrada. Al cambiarla se tira
 * toda la caché de consultas, porque absolutamente todo lo que hay en pantalla
 * (prospectos, campañas, cifras) es de la otra empresa.
 */
export function MarcaProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [elegida, setElegida] = useState<string | null>(() =>
    typeof window === 'undefined' ? null : window.localStorage.getItem(GUARDADA),
  );

  const {
    data: marcas = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['marcas'],
    queryFn: getMarcas,
    // Sin sesión no hay a quién preguntarle, y los datos de las marcas no
    // cambian durante el día.
    enabled: user !== null,
    staleTime: 10 * 60_000,
  });

  // La marca válida: la elegida si sigue existiendo, o la primera de la lista
  // (Proyectamos, por el orden), que es con la que nació el CRM.
  const marca = useMemo(() => {
    if (marcas.length === 0) return null;
    return marcas.find((m) => m.id === elegida) ?? marcas[0] ?? null;
  }, [marcas, elegida]);

  // Se fija durante el render, no en un efecto: los efectos corren DESPUÉS de
  // que los hijos se montan, y para entonces la primera pantalla ya habría
  // pedido sus datos sin marca, trayendo los de la otra empresa.
  setMarcaId(marca?.id ?? null);

  const cambiar = useCallback(
    (id: string) => {
      if (id === marca?.id) return;
      setElegida(id);
      window.localStorage.setItem(GUARDADA, id);
      setMarcaId(id);
      // Nada de lo que hay cargado sirve para la otra marca.
      void queryClient.invalidateQueries();
    },
    [marca?.id, queryClient],
  );

  const value = useMemo(
    () => ({ marcas, marca, cambiar, isLoading }),
    [marcas, marca, cambiar, isLoading],
  );

  // Mientras no se sepa la marca no se muestran las pantallas: cualquier
  // consulta que saliera ahora traería datos que no son de la marca elegida.
  //
  // Pero si el backend no sabe de marcas, se sigue de largo sin ninguna. Pasa
  // durante el despliegue —el frontend sube en un minuto y el backend tarda
  // varios— y también si alguien despliega solo esta parte: esperar ahí dejaría
  // el CRM girando en blanco. Sin marca el backend asume Proyectamos, que es lo
  // que el CRM hacía antes de la división.
  const esperando = user !== null && marca === null && !isError;
  return (
    <MarcaContext.Provider value={value}>
      {esperando ? <FullPageSpinner /> : children}
    </MarcaContext.Provider>
  );
}

export function useMarca(): MarcaContextValue {
  const ctx = useContext(MarcaContext);
  if (ctx === undefined) throw new Error('useMarca debe usarse dentro de MarcaProvider');
  return ctx;
}
