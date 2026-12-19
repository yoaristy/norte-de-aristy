# Norte

App personal de Yoel: dinero, tarjetas, deudas, San, préstamos, documentos y salud en una
sola vista. Construida fuera de Muse con Vite + React + TypeScript + Tailwind v4 + Supabase,
instalable como PWA.

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # rellena con los datos del proyecto Supabase (Project Settings → API)
npm run dev
```

## Base de datos

El esquema completo (tablas, RLS de un solo propietario, triggers) está en
`supabase/migrations/0001_init.sql`. Aplicarlo con la CLI de Supabase o desde el SQL Editor
del panel.

## Build / despliegue

```bash
npm run build      # genera dist/ con el service worker (PWA) ya incluido
npm run preview    # sirve dist/ localmente para comprobarlo
```

`dist/` puede desplegarse en cualquier hosting de archivos estáticos (Vercel, Netlify,
Cloudflare Pages…). Recuerda configurar allí las mismas variables de entorno
`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

## Estructura

- `src/pages` — una pantalla por módulo (Hoy, Dinero, Deudas, San, Préstamos, Documentos, Salud, Ajustes)
- `src/lib` — cliente de Supabase, consultas, reglas de dinero (fórmulas exactas del documento de diseño)
- `src/components` — capa visual: paneles de cristal, tarjetas bento, navegación
- `supabase/migrations` — esquema SQL versionado
