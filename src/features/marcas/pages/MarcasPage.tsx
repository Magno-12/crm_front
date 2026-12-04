import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AlertTriangle, Building2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Can } from '@/components/auth/Can';
import { useCan } from '@/features/auth/hooks/useAuth';
import { apiErrorMessage } from '@/api/client';
import { updateMarca, type Marca, type MarcaUpdate } from '@/features/marcas/api/marcas.api';
import { useMarca } from '@/features/marcas/hooks/useMarca';

/** Los campos editables, con la explicación de para qué sirve cada uno. */
const CAMPOS: { clave: keyof MarcaUpdate; etiqueta: string; ayuda: string }[] = [
  {
    clave: 'nombre',
    etiqueta: 'Nombre',
    ayuda: 'Como se le dice de viva voz. Es lo que sale en el selector de arriba.',
  },
  {
    clave: 'razon_social',
    etiqueta: 'Razón social',
    ayuda: 'Como va en el aviso legal al pie de cada correo. Debe ser la del registro.',
  },
  {
    clave: 'nit',
    etiqueta: 'NIT',
    ayuda: 'Sale en el aviso de privacidad. Si está vacío, el aviso no lo menciona.',
  },
  {
    clave: 'dominio',
    etiqueta: 'Dominio de correo',
    ayuda: 'De aquí salen los remitentes. Tiene que estar verificado ante el proveedor de correo.',
  },
  {
    clave: 'remitente',
    etiqueta: 'Remitente',
    ayuda: 'La dirección desde la que sale el correo si no se elige otra al enviar.',
  },
  {
    clave: 'remitente_nombre',
    etiqueta: 'Nombre del remitente',
    ayuda: 'El nombre que ve quien recibe el correo, antes de la dirección.',
  },
  {
    clave: 'responder_a',
    etiqueta: 'Responder a',
    ayuda: 'El buzón al que llegan las respuestas. Es el que el CRM lee para registrarlas.',
  },
  {
    clave: 'correo_privacidad',
    etiqueta: 'Correo de privacidad',
    ayuda: 'Donde se piden las bajas. La Ley 1581 obliga a publicarlo en cada correo.',
  },
  {
    clave: 'politica_url',
    etiqueta: 'Política de tratamiento de datos (URL)',
    ayuda: 'El documento público. Si está vacío, el pie la nombra pero sin enlace.',
  },
];

function TarjetaMarca({ marca, actual }: { marca: Marca; actual: boolean }) {
  const queryClient = useQueryClient();
  const puedeEditar = useCan('marcas.edit');
  const [borrador, setBorrador] = useState<MarcaUpdate>({});

  const valorDe = (clave: keyof MarcaUpdate) =>
    String(borrador[clave] ?? marca[clave as keyof Marca] ?? '');
  const sinGuardar = useMemo(
    () => CAMPOS.filter((c) => borrador[c.clave] !== undefined && valorDe(c.clave) !== String(marca[c.clave as keyof Marca] ?? '')),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [borrador, marca],
  );

  const guardar = useMutation({
    mutationFn: () => {
      const cambios: MarcaUpdate = {};
      for (const campo of sinGuardar) {
        Object.assign(cambios, { [campo.clave]: valorDe(campo.clave) });
      }
      return updateMarca(marca.id, cambios);
    },
    onSuccess: () => {
      setBorrador({});
      void queryClient.invalidateQueries({ queryKey: ['marcas'] });
      toast.success(`Datos de ${marca.nombre} guardados.`);
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Building2 className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">{marca.nombre}</h2>
        <Badge variant="outline">{marca.clave}</Badge>
        {actual && <Badge variant="secondary">en la que está trabajando</Badge>}
        {!marca.activa && <Badge variant="destructive">desactivada</Badge>}
        <Can code="marcas.edit">
          <Button
            className="ml-auto"
            size="sm"
            onClick={() => guardar.mutate()}
            disabled={sinGuardar.length === 0 || guardar.isPending}
          >
            <Save className="h-4 w-4" />
            {sinGuardar.length > 0 ? `Guardar (${sinGuardar.length})` : 'Guardar'}
          </Button>
        </Can>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {CAMPOS.map((campo) => (
          <div key={String(campo.clave)}>
            <div className="mb-1.5 flex items-center gap-2">
              <Label htmlFor={`${marca.clave}-${String(campo.clave)}`}>{campo.etiqueta}</Label>
              {borrador[campo.clave] !== undefined &&
                valorDe(campo.clave) !== String(marca[campo.clave as keyof Marca] ?? '') && (
                  <Badge variant="secondary">sin guardar</Badge>
                )}
            </div>
            <Input
              id={`${marca.clave}-${String(campo.clave)}`}
              value={valorDe(campo.clave)}
              disabled={!puedeEditar}
              onChange={(e) =>
                setBorrador((b) => ({ ...b, [campo.clave]: e.target.value }))
              }
            />
            <p className="mt-1 text-xs text-muted-foreground">{campo.ayuda}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-md border border-dashed p-3 text-sm">
        <p className="font-medium">Remitentes disponibles al enviar</p>
        <p className="mt-1 text-muted-foreground">
          {marca.remitentes.join(' · ')}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Salen del dominio. Cada uno tiene que existir como buzón y el dominio tiene que estar
          verificado ante el proveedor de correo; si no, el envío falla.
        </p>
      </div>
    </Card>
  );
}

export function MarcasPage() {
  const { marcas, marca } = useMarca();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Empresas</h1>
        <p className="text-sm text-muted-foreground">
          Las empresas desde las que el CRM envía correo. Cada una tiene su propia base de
          prospectos, sus plantillas, sus campañas y sus bajas.
        </p>
      </header>

      <Card className="flex gap-3 border-dashed p-4 text-sm text-muted-foreground">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <div>
          Estos datos salen en el aviso de privacidad al pie de cada correo, que la Ley 1581 de
          2012 exige. La razón social y el NIT identifican a quién responde por los datos de la
          gente: si están mal, el aviso está mal.
          <br />
          El límite diario de envíos es del proveedor de correo y lo comparten las dos empresas:
          lo que envía una se lo quita a la otra.
        </div>
      </Card>

      {marcas.map((m) => (
        <TarjetaMarca key={m.id} marca={m} actual={m.id === marca?.id} />
      ))}
    </div>
  );
}
