-- Norte · esquema inicial (MVP personal, un solo propietario)
-- Reglas transversales (doc sección 3):
--  - importes en céntimos enteros (bigint), EUR por defecto
--  - fechas con zona horaria (timestamptz), Europe/Madrid como referencia de UI
--  - soft-delete con deleted_at
--  - idempotencia: cada sincronización lleva un client_id único para evitar duplicados

create extension if not exists "pgcrypto";

-- ============ Función utilitaria: fuerza user_id = auth.uid() y mantiene updated_at ============
create or replace function norte_set_owner_and_timestamp()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    new.user_id := auth.uid();
    new.created_at := coalesce(new.created_at, now());
  end if;
  new.updated_at := now();
  return new;
end;
$$;

-- ============ CUENTAS Y TARJETAS ============
create table if not exists cuentas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  alias text not null,
  tipo text not null check (tipo in ('cuenta', 'tarjeta', 'efectivo')),
  saldo_inicial_centimos bigint not null default 0,
  limite_centimos bigint, -- solo tarjetas
  cuenta_vinculada_id uuid references cuentas(id), -- tarjeta -> cuenta de cargo
  ciclo_dia_cierre int check (ciclo_dia_cierre between 1 and 31), -- solo tarjetas
  ciclo_dia_cargo int check (ciclo_dia_cargo between 1 and 31), -- solo tarjetas
  moneda text not null default 'EUR',
  activa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- ============ MOVIMIENTOS ============
create table if not exists movimientos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  client_id text not null, -- para idempotencia en reintentos offline
  fecha timestamptz not null default now(),
  importe_centimos bigint not null,
  direccion text not null check (direccion in ('ingreso', 'gasto', 'transferencia', 'ajuste')),
  categoria text,
  cuenta_id uuid not null references cuentas(id),
  cuenta_destino_id uuid references cuentas(id), -- solo transferencias
  concepto text,
  ticket_foto_url text,
  ocr_estado text check (ocr_estado in ('ninguno', 'leyendo', 'ok', 'fallo')) default 'ninguno',
  periodo_tarjeta_inicio date, -- asignado si cuenta_id es una tarjeta
  periodo_tarjeta_fin date,
  estado text not null default 'confirmado' check (estado in ('confirmado', 'pendiente', 'conciliado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (user_id, client_id)
);

-- ============ DEUDAS ============
create table if not exists deudas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  nombre text not null,
  total_centimos bigint not null,
  resto_centimos bigint not null,
  cuota_centimos bigint,
  tipo text, -- libre: tarjeta, préstamo personal, etc.
  interes_pct numeric(6,3), -- % mensual efectivo, para estrategia avalancha
  vencimiento date,
  prioridad int not null default 0,
  estado text not null default 'activa' check (estado in ('activa', 'liquidada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists deuda_pagos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  deuda_id uuid not null references deudas(id),
  fecha timestamptz not null default now(),
  importe_centimos bigint not null,
  parcial boolean not null default false,
  nota text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- ============ SAN (ROSCA / tanda) ============
create table if not exists san_grupos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null, -- el propietario es siempre el organizador
  nombre text not null,
  cuota_centimos bigint not null,
  periodicidad text not null default 'mensual' check (periodicidad in ('semanal', 'quincenal', 'mensual')),
  organizador_participa boolean not null default false,
  estado text not null default 'activo' check (estado in ('activo', 'cerrado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists san_participantes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  san_id uuid not null references san_grupos(id),
  nombre text not null,
  orden_turno int not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists san_movimientos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  san_id uuid not null references san_grupos(id),
  participante_id uuid not null references san_participantes(id),
  periodo date not null,
  tipo text not null check (tipo in ('cobro', 'entrega')),
  importe_centimos bigint not null,
  estado text not null default 'pendiente' check (estado in ('pagado', 'pendiente', 'parcial', 'entregado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- ============ PRÉSTAMOS QUE HAGO ============
create table if not exists prestamos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  persona text not null,
  modalidad text not null check (modalidad in ('interes_mensual_capital_vivo', 'cuota_fija_interes_sobre_saldo', 'cuota_fija_interes_total')),
  capital_inicial_centimos bigint not null,
  interes_mensual_pct numeric(6,3), -- modalidades 1 y 2
  interes_total_centimos bigint, -- modalidad 3
  cuota_centimos bigint,
  saldo_vivo_centimos bigint not null,
  fecha_inicio date not null default current_date,
  garantia_descripcion text,
  garantia_valor_estimado_centimos bigint,
  garantia_fotos jsonb default '[]'::jsonb,
  contrato_texto text,
  estado text not null default 'activo' check (estado in ('activo', 'liquidado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- Cada tranche (ampliación de importe) cierra un periodo con su propio desglose,
-- y registra explícitamente el interés devengado-no-cobrado para que nunca
-- desaparezca del rastro (vacío detectado en la auditoría del documento original).
create table if not exists prestamo_tranches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  prestamo_id uuid not null references prestamos(id),
  fecha date not null default current_date,
  saldo_anterior_centimos bigint not null,
  interes_devengado_centimos bigint not null default 0,
  interes_cobrado boolean not null default false, -- false = queda como pendiente de cobro, nunca se pierde
  importe_nuevo_centimos bigint not null,
  nuevo_saldo_centimos bigint not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists prestamo_pagos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  prestamo_id uuid not null references prestamos(id),
  fecha timestamptz not null default now(),
  importe_centimos bigint not null,
  interes_centimos bigint not null default 0,
  capital_centimos bigint not null default 0,
  nota text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- ============ DOCUMENTOS ============
create table if not exists documentos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  tipo text not null, -- seguro, contrato, identidad, vehículo, etc.
  emisor text,
  vencimiento date,
  avisos_dias int[] not null default array[90, 30, 7],
  adjunto_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- ============ SALUD Y MEDICACIÓN ============
create table if not exists salud_registros (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  fecha date not null default current_date,
  momento text not null check (momento in ('matutino', 'nocturno')),
  sueno_horas numeric(4,2),
  energia_nivel int check (energia_nivel between 1 and 5),
  peso_kg numeric(5,2),
  deporte boolean,
  habitos jsonb default '{}'::jsonb,
  notas text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (user_id, fecha, momento)
);

create table if not exists medicacion (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  nombre text not null,
  dosis text,
  frecuencia text not null check (frecuencia in ('todos_los_dias', 'dias_concretos')),
  dias_concretos int[], -- 1=lunes ... 7=domingo
  horas time[] not null,
  antelacion_minutos int not null default 30,
  activa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists medicacion_tomas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  medicacion_id uuid not null references medicacion(id),
  fecha date not null,
  hora_programada time not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'tomada', 'saltada', 'pospuesta')),
  hora_real timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (user_id, medicacion_id, fecha, hora_programada)
);

-- ============ NOTIFICACIONES ============
create table if not exists notificaciones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  grupo text not null check (grupo in ('antes', 'hoy', 'proximas')),
  objeto_tipo text not null,
  objeto_id uuid not null,
  titulo text not null,
  vencimiento timestamptz,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'leida', 'accionada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- ============ Triggers: fuerza propietario + updated_at en todas las tablas ============
do $$
declare
  t text;
begin
  for t in
    select unnest(array[
      'cuentas', 'movimientos', 'deudas', 'deuda_pagos',
      'san_grupos', 'san_participantes', 'san_movimientos',
      'prestamos', 'prestamo_tranches', 'prestamo_pagos',
      'documentos', 'salud_registros', 'medicacion', 'medicacion_tomas',
      'notificaciones'
    ])
  loop
    execute format(
      'drop trigger if exists trg_owner_ts on %I; create trigger trg_owner_ts before insert or update on %I for each row execute function norte_set_owner_and_timestamp();',
      t, t
    );
  end loop;
end $$;

-- ============ RLS: un solo propietario por fila (auth.uid()) ============
do $$
declare
  t text;
begin
  for t in
    select unnest(array[
      'cuentas', 'movimientos', 'deudas', 'deuda_pagos',
      'san_grupos', 'san_participantes', 'san_movimientos',
      'prestamos', 'prestamo_tranches', 'prestamo_pagos',
      'documentos', 'salud_registros', 'medicacion', 'medicacion_tomas',
      'notificaciones'
    ])
  loop
    execute format('alter table %I enable row level security;', t);
    execute format('drop policy if exists owner_all on %I;', t);
    execute format(
      'create policy owner_all on %I for all using (user_id = auth.uid()) with check (user_id = auth.uid());',
      t
    );
  end loop;
end $$;

-- ============ Índices útiles ============
create index if not exists idx_movimientos_cuenta on movimientos(cuenta_id, fecha desc);
create index if not exists idx_movimientos_user_fecha on movimientos(user_id, fecha desc);
create index if not exists idx_notificaciones_user_estado on notificaciones(user_id, estado, vencimiento);
create index if not exists idx_medicacion_tomas_fecha on medicacion_tomas(user_id, fecha);
