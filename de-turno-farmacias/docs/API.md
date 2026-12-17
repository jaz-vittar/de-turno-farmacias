# de turno · Qué espera el front de la API

Este documento describe los datos y los pedidos que el front necesita del backend. Hoy el front funciona con
datos de prueba en memoria; cada función de `src/servicios/` simula una llamada y tiene un `TODO` con el
pedido real que la reemplaza. Si la API respeta lo que está acá, conectar el front es cambiar esos archivos,
sin tocar las pantallas.

Los datos de ejemplo para cargar en la base están en [`docs/datos-ejemplo/`](datos-ejemplo/).

## Índice

1. [Convenciones](#1-convenciones)
2. [Datos](#2-datos)
3. [Sitio público](#3-sitio-público)
4. [Ingreso y sesión](#4-ingreso-y-sesión)
5. [Panel: turnos y farmacias](#5-panel-turnos-y-farmacias)
6. [Panel: importar el cronograma en PDF](#6-panel-importar-el-cronograma-en-pdf)
7. [Panel: mi perfil y equipo](#7-panel-mi-perfil-y-equipo)
8. [Qué calcula el front (el backend no lo necesita)](#8-qué-calcula-el-front-el-backend-no-lo-necesita)
9. [Pendientes y decisiones abiertas](#9-pendientes-y-decisiones-abiertas)
10. [Datos de prueba](#10-datos-de-prueba)

---

## 1. Convenciones

| Tema | Acuerdo |
|---|---|
| Formato | JSON en pedidos y respuestas (salvo la subida del PDF: `multipart/form-data`). |
| Fechas | Texto `AAAA-MM-DD`, **en hora de Tucumán** (`America/Argentina/Tucuman`, UTC−3). Ej: `"2026-12-25"`. |
| Horas | Texto `HH:MM` de 24 h. Ej: `"08:00"`, `"20:00"`. |
| Turnos que pasan la medianoche | Si `hasta` es **menor o igual** que `desde`, el turno termina al día siguiente. `08:00 → 08:00` = 24 h; `20:00 → 08:00` = noche. |
| Identificadores | Texto (`"plaza"`, `"plaza-2026-12-17"`). Pueden ser UUID: el front no los interpreta. |
| Errores | Código HTTP + `{ "mensaje": "Texto para mostrar", "motivo": "codigo-opcional" }`. El front muestra `mensaje` tal cual, así que tiene que estar en español y pensado para la persona que usa el panel. |
| Sesión | Cookie `httpOnly` + `Secure` + `SameSite=Lax`. El front **no** guarda tokens. |
| Dominio | Recomendado: que la API quede en el mismo dominio que el sitio (ej: un rewrite de Vercel de `/api/*` al backend). Así la cookie funciona sin CORS. Ese rewrite va en `vercel.json` **antes** del que hoy manda todo a `index.html`. Si va en otro dominio, hace falta CORS con `credentials` y `SameSite=None`. |

## 2. Datos

### Farmacia

```json
{
  "id": "plaza",
  "nombre": "Farmacia Plaza",
  "direccion": "24 de Septiembre 650",
  "barrio": "Centro",
  "zona": "capital",
  "telefono": "0381 555-0101",
  "whatsapp": "5493815550101",
  "horarioHabitual": "Lun a sáb · 8:00 a 22:00",
  "lat": -26.8262,
  "lng": -65.2108,
  "verificada": true
}
```

| Campo | Tipo | Notas |
|---|---|---|
| `id` | texto | Lo genera el backend al crearla. |
| `nombre` | texto | Obligatorio. |
| `direccion` | texto | Obligatorio. Calle y número. |
| `barrio` | texto | Se muestra debajo del nombre. Lo puede completar el backend al geocodificar; si no hay, el front usa el nombre de la zona. |
| `zona` | `capital` \| `yerba-buena` \| `tafi-viejo` \| `banda` | Obligatorio. Ver `zonas.json`. Cada zona tiene su propio cronograma. |
| `telefono` | texto | Obligatorio, como se muestra (`"0381 555-0101"`). El front arma el link `tel:` sacando todo lo que no es número. |
| `whatsapp` | texto \| `null` | Opcional. Solo números con código de país (`549…`). Si viene, la tarjeta muestra el botón WhatsApp. El panel lo pide como opcional y ya lo manda en este formato (o `null` si no tiene). |
| `horarioHabitual` | texto | Libre, para mostrar (`"Lun a sáb · 8:00 a 21:00"`). |
| `lat`, `lng` | número \| `null` | **Los calcula el backend** a partir de la dirección (geocodificación). Si son `null`, la farmacia sale en las listas pero no en el mapa. Si cambia la dirección, hay que volver a calcularlos. |
| `verificada` | booleano | `true` si alguien del equipo confirmó los datos por teléfono. |

### Turno

```json
{ "id": "plaza-2026-12-17", "farmaciaId": "plaza", "fecha": "2026-12-17", "desde": "08:00", "hasta": "08:00" }
```

| Campo | Tipo | Notas |
|---|---|---|
| `id` | texto | Lo genera el backend. |
| `farmaciaId` | texto | Farmacia que está de turno. |
| `fecha` | `AAAA-MM-DD` | Día en que **empieza** el turno. |
| `desde`, `hasta` | `HH:MM` | Ver convenciones: si `hasta <= desde`, termina al día siguiente. Hoy el panel carga `08:00→08:00` (24 h) o `20:00→08:00` (noche). Los datos de ejemplo también tienen `08:00→13:00` (mañana) y el front lo muestra bien. |

**Regla:** una farmacia no puede tener dos turnos el mismo día (`farmaciaId` + `fecha` únicos).

### Zona

`{ "valor": "capital", "etiqueta": "Capital", "nombreCompleto": "San Miguel de Tucumán" }`. Hoy son fijas en el
front (`src/datos/zonas.js`). Si el backend las quiere administrar, alcanza con un `GET /api/zonas` con esta forma.

### Usuario del panel

```json
{
  "email": "equipo@ejemplo.com",
  "nombre": "María José",
  "telefono": "",
  "cargo": "Administradora",
  "permiso": "admin",
  "desde": "2026-11-03"
}
```

`permiso`: `admin` (todo, incluido el equipo) · `carga` (turnos, farmacias e importar) · `farmacia` (por ahora
**no** entra al panel). `desde`: fecha en que se sumó al equipo (se muestra en Mi perfil).

## 3. Sitio público

### `GET /api/turnos?desde=AAAA-MM-DD&hasta=AAAA-MM-DD`

Farmacias y turnos de un rango de días. **Sin sesión.** Reemplaza `obtenerTurnos()` en `src/servicios/turnos.js`.

El front pide **desde ayer** (los turnos de anoche siguen abiertos de madrugada) **hasta hoy + 14 días** (el
calendario).

```json
{
  "farmacias": [ /* Farmacia, todas las que tienen algún turno en el rango (o todas) */ ],
  "turnos": [ /* Turno */ ]
}
```

Se pide una vez al abrir el sitio y se reutiliza en todas las pantallas. Si falla, el front muestra
"No pudimos cargar los turnos" con un botón Reintentar.

### `POST /api/solicitudes-farmacia`

"Sumá tu farmacia". **Sin sesión.** Reemplaza `enviarSolicitudFarmacia()` en `src/servicios/turnos.js`.

```json
{ "nombre": "Farmacia Ejemplo", "zona": "yerba-buena", "telefono": "381 555 1234" }
```

Respuesta `201` (el cuerpo no se usa). El equipo después la llama para confirmar. Sugerencia: que aparezca en el
panel y dispare el aviso por email "sumarse" (ver Mi perfil › Avisos).

### `POST /api/contacto`

Formulario de contacto y "Reportar un dato incorrecto". **Sin sesión.** Reemplaza `enviarMensajeContacto()` en
`src/servicios/contacto.js`.

```json
{ "motivo": "dato", "mensaje": "Farmacia Norte cambió el teléfono…", "email": "persona@mail.com" }
```

`motivo`: `dato` (un dato está mal) · `sugerencia` · `consulta` · `farmacia` (soy de una farmacia) · `otro`.
`email` puede ser `null`: es opcional y solo sirve para responder (Ley 25.326: no guardar más de lo necesario).
Respuesta `201`.

### Consulta de medicamentos (Etapa 2, prueba piloto)

Reemplaza `enviarConsulta()` en `src/servicios/consultas.js`. La persona escribe un medicamento y elige la zona;
el front le pregunta a las farmacias de turno **abiertas ahora** de esa zona, y cada una contesta sí o no.
No se piden datos personales ni se registran tratamientos o dosis.

**`POST /api/consultas`** · sin sesión

```json
{ "medicamento": "ibuprofeno 400 mg", "farmaciaIds": ["plaza", "parque", "la-banda"] }
```

Respuesta `201`: `{ "id": "c_8f2a" }`

**`GET /api/consultas/:id`** · sin sesión

```json
{
  "respuestas": [
    { "farmaciaId": "plaza", "tiene": true },
    { "farmaciaId": "parque", "tiene": false }
  ],
  "terminada": false
}
```

El front la consulta cada ~3 segundos hasta `terminada: true` o hasta que respondan todas. Las farmacias que no
aparecen en `respuestas` se muestran como "Esperando respuesta…". (Si el backend prefiere
*Server-Sent Events* o WebSocket, se adapta: el front solo necesita recibir `{ farmaciaId, tiene }` de a una.)

Cómo contestan las farmacias (WhatsApp, panel propio, etc.) lo define el backend: el front no lo ve.

## 4. Ingreso y sesión

Reemplazan las funciones de `src/servicios/auth.js`. **Importante:** hoy el prototipo valida cuentas de prueba
en el navegador y guarda la sesión en `localStorage`. Con backend, todo eso se va: valida el servidor y la sesión
vive en la cookie.

### `POST /api/auth/login`

```json
{ "email": "equipo@ejemplo.com", "contrasena": "…", "recordar": true }
```

| Respuesta | Cuándo | Cuerpo |
|---|---|---|
| `200` + cookie | Datos correctos y con permiso de panel | `{ "usuario": Usuario }` |
| `401` | Email o contraseña incorrectos (no aclarar cuál) | `{ "motivo": "credenciales" }` |
| `403` | Cuenta válida pero sin permiso de panel (ej: `farmacia`) | `{ "motivo": "sin-permiso" }` |
| `429` | Demasiados intentos | `{ "motivo": "intentos", "mensaje": "…" }` |

`recordar: true` → sesión larga (ej: 30 días); `false` → hasta cerrar el navegador.

### `GET /api/auth/sesion`

Para saber, al abrir el panel, si hay sesión. `200 { "usuario": Usuario }` o `401`. Con `401` el front
manda al ingreso.

### `POST /api/auth/logout`

Cierra la sesión actual. `204`.

### `POST /api/auth/recuperar`

```json
{ "email": "equipo@ejemplo.com" }
```

Manda un email con un link para crear una contraseña nueva, que **vence en 30 minutos** (así lo dice la pantalla).
Responde **siempre** `200`, exista o no la cuenta, para no revelar qué emails son del equipo.

El link tiene que apuntar a: `https://<sitio>/admin/nueva-contrasena?token=<token>`. Esa página ya está en el front:
pide la contraseña nueva dos veces y la manda con `POST /api/auth/restablecer`.

### `POST /api/auth/restablecer`

```json
{ "token": "…", "nueva": "…" }
```

`200` si se cambió; `400 { "motivo": "token-vencido" | "token-invalido" }`. El token sirve **una sola vez**
(usado = `token-invalido`). Reemplaza `restablecerContrasena()` en `src/servicios/auth.js`.

Se usa también para aceptar una invitación al equipo: mismo pedido, con el link
`https://<sitio>/admin/nueva-contrasena?token=<token>&invitacion=1` (el `invitacion=1` solo cambia los textos:
"Creá tu contraseña" en vez de "Contraseña nueva"). Para una invitación conviene que el token dure más
(ej: 7 días).

### `POST /api/auth/contrasena` · con sesión

Cambiar la contraseña desde Mi perfil.

```json
{ "actual": "…", "nueva": "…" }
```

`200`, o `400 { "motivo": "actual" }` si la actual no coincide. El front ya pide mínimo 8 caracteres; conviene
validarlo también en el servidor.

## 5. Panel: turnos y farmacias

Todos **con sesión** y permiso `admin` o `carga`. Sin sesión: `401` (el front vuelve al ingreso).
Reemplazan las funciones de `src/servicios/admin.js`.

Para **leer**, el panel usa los mismos datos que el sitio: `GET /api/turnos?desde=<hoy>&hasta=<…>` y
`GET /api/farmacias`. El panel pagina y busca del lado del front (hoy son pocas filas). Si con datos reales son
muchas, se puede pasar a `?pagina=&porPagina=&q=` con `{ items, total }`.

### `GET /api/farmacias`

Todas las farmacias (incluidas las que todavía no tienen ubicación). Respuesta: `[Farmacia]`.

### `POST /api/turnos` · `PUT /api/turnos/:id`

```json
{ "fecha": "2026-12-20", "farmaciaId": "plaza", "desde": "08:00", "hasta": "08:00" }
```

Respuesta `201`/`200`: el `Turno` guardado (con `id`).
Si la farmacia ya tiene turno ese día: `409 { "mensaje": "Farmacia Plaza ya tiene turno el dom 20/12." }`.

### `DELETE /api/turnos/:id`

`204`. El panel muestra "Turno quitado · Deshacer": deshacer vuelve a mandar el mismo turno con `POST /api/turnos`.

### `POST /api/farmacias` · `PUT /api/farmacias/:id`

```json
{
  "nombre": "Farmacia Plaza",
  "direccion": "24 de Septiembre 650",
  "zona": "capital",
  "telefono": "0381 555-0101",
  "whatsapp": "5493815550101",
  "horarioHabitual": "Lun a sáb · 8:00 a 22:00",
  "verificada": true
}
```

Respuesta: la `Farmacia` guardada. El backend calcula `lat`/`lng` (y `barrio`) con la dirección; si al guardar
todavía no los tiene, devuelve `null` y la farmacia aparece en el mapa cuando estén.
Errores de validación: `400 { "mensaje": "…", "campos": { "telefono": "Revisá el teléfono…" } }` (si viene
`campos`, el front lo muestra debajo de cada campo).

### `DELETE /api/farmacias/:id`

Elimina la farmacia **y todos sus turnos**. `204`. El panel ya pide confirmación antes.

## 6. Panel: importar el cronograma en PDF

Dos pasos: primero se lee el PDF y se muestra una vista previa; recién al confirmar se publica.

### `POST /api/importar` · con sesión · `multipart/form-data`

Campo `archivo`: el PDF del cronograma oficial. Reemplaza `leerCronogramaPdf()`.

```json
{
  "turnos": [
    { "farmaciaId": "plaza", "fecha": "2026-12-28", "desde": "08:00", "hasta": "08:00" }
  ],
  "sinReconocer": ["Farmacia Nueva Esperanza (Av. Roca 300)"]
}
```

`turnos` **no se guardan todavía**. `sinReconocer` (opcional): farmacias del PDF que no coinciden con ninguna
cargada, para avisarle al equipo. Si no se pudo leer el archivo: `422 { "mensaje": "No pudimos leer el PDF…" }`.

### `POST /api/turnos/lote` · con sesión

```json
{ "turnos": [ /* los de la vista previa */ ] }
```

Publica los turnos, **salteando** los que ya existen (misma farmacia y fecha). Respuesta:
`{ "agregados": 32 }` (el front muestra "Se publicaron 32 turnos" o "ya estaban todos").

## 7. Panel: mi perfil y equipo

Con sesión. Reemplazan las funciones de `src/servicios/perfil.js`.

| Pedido | Cuerpo | Respuesta |
|---|---|---|
| `PUT /api/perfil` | `{ nombre, email, telefono }` | `Usuario` actualizado · `409` si el email ya lo usa otra persona |
| `GET /api/perfil/avisos` | — | `{ "sinTurno": true, "sumarse": true, "resumen": false }` |
| `PUT /api/perfil/avisos` | el mismo objeto | el objeto guardado |
| `GET /api/sesiones` | — | `[{ id, dispositivo, lugar, cuando, actual }]` |
| `DELETE /api/sesiones/:id` | — | `204` (cierra la sesión en ese dispositivo) |
| `GET /api/perfil/actividad` | — | `[{ id, texto, cuando, seguridad? }]` (últimos movimientos) |

Avisos por email: `sinTurno` = "una zona se queda sin farmacia de turno"; `sumarse` = "una farmacia pide sumarse";
`resumen` = resumen semanal.

En `sesiones` y `actividad`, `cuando` es texto listo para mostrar (`"hace 2 días"`, `"Hoy, 16:52"`). Si el backend
prefiere mandar fecha ISO, el front lo formatea: avisar.

### Equipo (solo permiso `admin`)

| Pedido | Cuerpo | Respuesta |
|---|---|---|
| `GET /api/equipo` | — | `[{ email, permiso, estado: "activo" \| "invitado", ultimoIngreso }]` |
| `POST /api/equipo/invitaciones` | `{ email, permiso }` | lista actualizada · `409` si ya es del equipo. Manda el email con el link para crear la contraseña. |
| `PUT /api/equipo/:email` | `{ email, permiso }` | lista actualizada |
| `DELETE /api/equipo/:email` | — | `204` (le quita el acceso y cierra sus sesiones) |
| `POST /api/equipo` | `{ email, permiso, estado }` | lista actualizada (lo usa "Deshacer" después de quitar a alguien) |

Sin permiso `admin`: `403`.

## 8. Qué calcula el front (el backend no lo necesita)

- Si cada farmacia está **abierta ahora, abre más tarde o cerrada**, y los textos ("Abre 20:00", "De turno hoy 8:00 a
  mañana 8:00").
- **Distancias** y el orden por cercanía (con la ubicación del celular o un punto elegido; la ubicación nunca sale
  del navegador).
- Filtros por zona, "solo abiertas", búsqueda y paginación del panel.
- **Feriados** del calendario (lista en `src/datos/feriados.js`, ver pendientes).
- Guardadas y zona elegida (quedan en el navegador de cada persona).
- **Uso sin señal.** El sitio queda guardado en el celular (service worker en `src/sw.js`) y la última respuesta de `GET /api/turnos` queda en el navegador: sin señal se muestra esa, con el cartel "Sin conexión · turnos guardados de las 16:40". Por eso conviene que ese pedido traiga las dos semanas completas. El service worker no guarda nada de `/api/*`.

## 9. Pendientes y decisiones abiertas

| Tema | Detalle |
|---|---|
| Feriados | Hoy están fijos en el front. Si conviene administrarlos, `GET /api/feriados` → `[{ fecha, nombre }]`. |
| Permiso `farmacia` | Hoy no entra al panel. En la Etapa 2 podría entrar a contestar consultas: definir qué ve. |
| Geocodificación | Qué servicio usa el backend para pasar de dirección a `lat`/`lng`. |
| Lectura del PDF | Formato exacto del cronograma oficial y cómo se reconocen las farmacias. |

## 10. Datos de prueba

En [`docs/datos-ejemplo/`](datos-ejemplo/), con la misma forma que este documento:

| Archivo | Contenido |
|---|---|
| `farmacias.json` | 8 farmacias inventadas (Capital, Yerba Buena, Tafí Viejo y Banda del Río Salí). 3 sin verificar. |
| `turnos.json` | Turnos de 16 días, con los tres tipos (24 h, noche y mañana). **Las fechas son relativas** al día en que se generaron (17/12/2026): para tener datos "de hoy", conviene correr fechas o generarlos con la misma regla (ver `turnosEjemplo` en `src/datos/ejemplo.js`). |
| `zonas.json` | Las 4 zonas. |
| `feriados.json` | Feriados de diciembre 2026 a diciembre 2027. |
| `equipo.json` | Cuentas del equipo con su permiso y una contraseña de prueba. |

### Cuentas de prueba

Contraseña de todas: **`turnos2026`**

| Email | Permiso | Entra al panel | ¿Funciona hoy en el prototipo? |
|---|---|---|---|
| `equipo@ejemplo.com` | admin | Sí | Sí |
| `carga@ejemplo.com` | carga | Sí | No (solo figura en la lista del equipo) |
| `farmacia@ejemplo.com` | farmacia | No → `403 sin-permiso` | Sí (muestra el aviso de que no tiene permiso) |

Son solo para desarrollo: en producción no tienen que existir.
