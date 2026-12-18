# de turno · Farmacias de turno en Tucumán

Sitio para saber qué farmacia está de turno hoy en San Miguel de Tucumán, Yerba Buena, Tafí Viejo y Banda del
Río Salí: cuáles están abiertas ahora, cuál queda más cerca, el mapa, el calendario de los próximos días y una
consulta de medicamentos (prueba piloto). Incluye un panel para que el equipo cargue turnos y farmacias.

> **Estado:** el front está completo y funciona con **datos de prueba** (no hay backend todavía). Lo que el front
> espera del backend está en [`docs/API.md`](docs/API.md).

## Cómo correrlo

Necesitás Node 20.19 o más nuevo.

```bash
npm install
npm run dev        # sitio en http://localhost:5173
```

| Comando | Para qué |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga al guardar. |
| `npm run build` | Arma el sitio para publicar en `dist/`. |
| `npm run preview` | Sirve `dist/` para probar lo armado. |
| `npm run lint` | Revisa el código con ESLint. |

## Variables de entorno

Copiá `.env.example` como **`.env.local`** y completá lo que haga falta. `.env.local` no se sube a git: las
claves nunca van en el repositorio. Todas son opcionales.

| Variable | Para qué |
|---|---|
| `VITE_GOOGLE_MAPS_KEY` | Clave de la Maps JavaScript API. Sin clave, el mapa usa OpenStreetMap. Restringila a los dominios del sitio. |
| `VITE_GOOGLE_MAPS_MAP_ID` | Map ID de Google. Si falta, se usa `DEMO_MAP_ID`. |
| `VITE_SITE_URL` | Dirección pública del sitio (ej: `https://deturno.com.ar`), para la imagen al compartir el link. En Vercel no hace falta. |

En Vercel se cargan en *Settings › Environment Variables*.

## Panel de administración

Entrá a [`/admin`](http://localhost:5173/admin) (también hay un link en el pie de página).

| Email | Contraseña | Qué pasa |
|---|---|---|
| `equipo@ejemplo.com` | `turnos2026` | Entra al panel con permiso de administración. |
| `farmacia@ejemplo.com` | `turnos2026` | No entra: muestra el aviso de que la cuenta no tiene permiso. |

Desde el panel se pueden cargar y quitar turnos, agregar y editar farmacias, importar el cronograma en PDF
(simulado) y editar el perfil y el equipo. Los cambios se ven enseguida en el sitio, pero **se pierden al
recargar la página**: viven en memoria hasta que esté el backend.

Para probar la página a la que lleva el link del email (el prototipo no manda mails):

| Link | Qué muestra |
|---|---|
| [`/admin/nueva-contrasena?token=prueba`](http://localhost:5173/admin/nueva-contrasena?token=prueba) | Crear una contraseña nueva (después se ingresa con esa) |
| [`/admin/nueva-contrasena?token=prueba&invitacion=1`](http://localhost:5173/admin/nueva-contrasena?token=prueba&invitacion=1) | Lo mismo, con los textos de una invitación al equipo |
| [`/admin/nueva-contrasena?token=vencido`](http://localhost:5173/admin/nueva-contrasena?token=vencido) | Link vencido (el aviso aparece al tocar "Guardar contraseña") |
| [`/admin/nueva-contrasena`](http://localhost:5173/admin/nueva-contrasena) | Link incompleto |

Estas cuentas son solo del prototipo y están escritas en `src/servicios/auth.js`. **Hay que borrarlas al
conectar el backend.**

## Para el backend

- [`docs/API.md`](docs/API.md): datos, pedidos, respuestas y errores que espera el front, y qué queda por decidir.
- [`docs/datos-ejemplo/`](docs/datos-ejemplo/): farmacias, turnos, zonas, feriados y cuentas de prueba en JSON,
  con la misma forma que la API, para cargar en la base.

Conectar el backend es cambiar los archivos de `src/servicios/`: cada función tiene un `TODO` con el pedido real.
Las pantallas no se tocan.

## Páginas

| Ruta | Página |
|---|---|
| `/` | Turnos de hoy: abiertas ahora, más cercanas, mapa y calendario |
| `/mapa` · `/calendario` | Mapa y calendario a pantalla completa |
| `/consultar` | Consultar un medicamento (prueba piloto) |
| `/elegir-zona` | Elegir zona cuando no hay permiso de ubicación |
| `/mas` | Más: contacto, sumar una farmacia, sobre el proyecto, legales, instalar la app |
| `/admin` · `/admin/recuperar` · `/admin/nueva-contrasena` | Ingreso, recuperar acceso y crear contraseña nueva |
| `/admin/turnos` · `/admin/farmacias` · `/admin/importar` · `/admin/perfil` | Panel |

Cualquier otra dirección muestra la página 404.

## Carpetas

```
src/
├── components/   Piezas reutilizables (cada una con su .jsx y .css)
├── pages/        Una carpeta por página
├── servicios/    Pedidos al backend (hoy simulados con datos de prueba)
├── datos/        Datos fijos: zonas, feriados, lugares, rutas, marca y los de ejemplo
├── hooks/        Lógica compartida (hora actual, ubicación, guardadas, conexión, sesión…)
├── utils/        Cálculos: si está abierta, distancias, fechas
└── styles/       generales.css: colores, tipografías y estilos base
public/           Íconos, manifest (app instalable) e imagen para compartir
docs/             Documentación para el backend y datos de ejemplo
```

## Tecnologías

React 19, Vite, React Router, Leaflet (OpenStreetMap) o Google Maps, CSS propio con variables. Tipografías
League Spartan y Amaranth.

## Sin señal

En el sitio publicado (no en `npm run dev`), la primera visita guarda el sitio en el celular y los turnos de las
próximas dos semanas. Después abre aunque no haya señal y muestra los turnos guardados, con el cartel
"Sin conexión · turnos guardados de las 16:40". Cuando vuelve la señal, se actualizan solos.

- `src/sw.js`: el *service worker*. Al hacer `npm run build` se copia a `dist/sw.js` con la lista de archivos.
- `src/servicios/turnos.js`: guarda la última respuesta de los turnos en el navegador.

Para probarlo: `npm run build` y `npm run preview`, abrir el sitio, y en las herramientas del navegador
(*Application › Service workers › Offline*, o *Network › Offline*) cortar la conexión y recargar.

## Publicar

El proyecto está listo para **Vercel**: `vercel.json` manda todas las rutas a `index.html` para que funcionen al
recargar. Comando de build `npm run build`, carpeta de salida `dist`.

Si la API se sirve desde el mismo dominio (recomendado, ver `docs/API.md`), el rewrite de `/api/*` tiene que ir
**antes** del que manda todo a `index.html`.
