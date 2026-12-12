import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const TAMANOS_PAGINA = [20, 50, 100, 200] as const;

interface PaginacionProps {
  /** Total de registros que cumplen el filtro, no los de esta página. */
  total: number;
  page: number;
  pageSize: number;
  onPage: (page: number) => void;
  onPageSize?: (size: number) => void;
  /** Cómo se llama lo que se está paginando, en singular. */
  etiqueta?: string;
}

const miles = (n: number) => n.toLocaleString('es-CO');

/**
 * Paginación para listados largos.
 *
 * Con la base nacional cargada un listado puede tener más de un millón y medio
 * de registros: con «Anterior» y «Siguiente» a solas, llegar a la mitad son
 * decenas de miles de clics. Por eso muestra en qué página va, cuántas hay,
 * deja saltar a una y elegir cuántos registros ver por página.
 */
export function Paginacion({
  total,
  page,
  pageSize,
  onPage,
  onPageSize,
  etiqueta = 'registro',
}: PaginacionProps) {
  const paginas = Math.max(1, Math.ceil(total / pageSize));
  // Lo que el usuario está escribiendo en «ir a la página», que no es lo mismo
  // que la página actual mientras lo escribe.
  const [destino, setDestino] = useState(String(page));
  useEffect(() => setDestino(String(page)), [page]);

  if (total === 0) return null;

  const ir = (p: number) => onPage(Math.min(Math.max(1, p), paginas));
  const saltar = () => {
    const n = Number.parseInt(destino, 10);
    if (Number.isFinite(n)) ir(n);
    else setDestino(String(page));
  };

  const desde = (page - 1) * pageSize + 1;
  const hasta = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <span>
        {miles(desde)}–{miles(hasta)} de <strong className="text-foreground">{miles(total)}</strong>{' '}
        {etiqueta}
        {total !== 1 ? 's' : ''}
      </span>

      <div className="flex flex-wrap items-center gap-2">
        {onPageSize && (
          <Select value={String(pageSize)} onValueChange={(v) => onPageSize(Number(v))}>
            <SelectTrigger className="h-8 w-[5.5rem]" aria-label="Registros por página">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TAMANOS_PAGINA.map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n} / pág.
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          disabled={page <= 1}
          onClick={() => ir(1)}
          aria-label="Primera página"
          title="Primera página"
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          disabled={page <= 1}
          onClick={() => ir(page - 1)}
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <span className="flex items-center gap-1.5">
          <Input
            className="h-8 w-16 text-center"
            value={destino}
            inputMode="numeric"
            aria-label="Ir a la página"
            onChange={(e) => setDestino(e.target.value.replace(/\D/g, ''))}
            onBlur={saltar}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saltar();
            }}
          />
          <span className="whitespace-nowrap">de {miles(paginas)}</span>
        </span>

        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          disabled={page >= paginas}
          onClick={() => ir(page + 1)}
          aria-label="Página siguiente"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          disabled={page >= paginas}
          onClick={() => ir(paginas)}
          aria-label="Última página"
          title="Última página"
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
