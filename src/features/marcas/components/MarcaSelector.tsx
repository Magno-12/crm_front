import { Building2, Check, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useMarca } from '@/features/marcas/hooks/useMarca';

/**
 * Elige la empresa desde la que se trabaja. Va en la barra de arriba y siempre
 * visible porque de él depende todo lo que muestra la pantalla: si alguien cree
 * que está en Proyectamos y está en Pegaplay, le escribe a la base equivocada.
 */
export function MarcaSelector() {
  const { marcas, marca, cambiar } = useMarca();
  if (marca === null || marcas.length < 2) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Empresa desde la que se trabaja"
        >
          <Building2 className="h-4 w-4 text-primary" />
          <span className="max-w-[9rem] truncate">{marca.nombre}</span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>Trabajar con</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {marcas.map((m) => (
          <DropdownMenuItem
            key={m.id}
            onClick={() => cambiar(m.id)}
            disabled={!m.activa && m.id !== marca.id}
          >
            {m.id === marca.id ? (
              <Check className="h-4 w-4 text-primary" />
            ) : (
              <span className="h-4 w-4" />
            )}
            <div className="flex flex-col">
              <span>{m.nombre}</span>
              <span className="text-xs text-muted-foreground">
                {m.dominio}
                {m.activa ? '' : ' · desactivada'}
              </span>
            </div>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          Cada empresa tiene su propia base de prospectos, sus plantillas y sus bajas.
        </DropdownMenuLabel>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
