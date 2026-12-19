# SPEC — La Correspondencia de Santa

## Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a los usuarios escribir y enviar una carta al Polo Norte (indicando su nombre, ciudad y mensaje), recibir de inmediato una respuesta cálida de Santa Claus en formato de postal y consultar las cartas enviadas recientemente en un buzón compartido.

La aplicación está diseñada con una arquitectura limpia y desacoplada para desplegarse fácilmente en **Google Cloud Run** y evolucionar en futuras iteraciones hacia respuestas generadas con IA y persistencia en base de datos.

---

## Stack técnico

- **Framework:** Next.js 15 (App Router, salida `standalone`)
- **Lenguaje:** TypeScript 5 (modo estricto)
- **Interfaz y estilos:** React 19 + Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Runtime / Contenedor:** Node.js 22 (`node:22-alpine` en producción)
- **Plataforma objetivo:** Google Cloud Run (`0.0.0.0:8080`)

---

## Funcionalidades

### 1. Formulario de envío (`src/app/page.tsx`)
- Diseño responsivo en dos paneles (1 columna en móvil, 2 columnas en escritorio) con estética navideña cálida y alto contraste.
- Tres campos obligatorios:
  - **Tu nombre** (máx. 80 caracteres)
  - **Tu ciudad** (máx. 80 caracteres)
  - **Tu carta para Santa** (máx. 500 caracteres, con contador en tiempo real)
- **Chips de sugerencias rápidas** para iniciar o complementar la carta con un clic (*Paz y unión familiar*, *Un regalo creativo*, *Saludo a Rodolfo y elfos*, *Galletas en el árbol*).
- Validación tanto en cliente como en servidor para evitar campos vacíos o textos mayores a 500 caracteres.
- Botón **"Enviar carta al Polo Norte"** con estado de carga mientras se procesa el envío.

### 2. Postal de Santa (`src/app/page.tsx` + `src/app/api/carta/route.ts` + `src/lib/santa.ts`)
- Al enviar la carta, el panel derecho muestra el estado de carga animado: *"Los elfos están entregando tu carta..."*.
- El endpoint `POST /api/carta` genera la respuesta mediante `generarRespuesta({ nombre, ciudad, carta })`, eligiendo entre 5 plantillas festivas en español que:
  - Mencionan el nombre y la ciudad del remitente.
  - Agradecen la carta recibida.
  - Hacen referencia a los elfos, a Rodolfo o al trineo.
- La respuesta se presenta en formato de **postal navideña**, con encabezado de correo aéreo del Polo Norte, sello postal con fecha, destinatario, respuesta de Santa y un recuadro con la carta original enviada.

### 3. Cartas recientes (`src/app/page.tsx` + `src/app/api/carta/route.ts`)
- La segunda pestaña del buzón (**"Cartas recientes"**) consulta `GET /api/carta` para listar las cartas enviadas en orden cronológico inverso (más recientes primero).
- Cada elemento muestra remitente, ciudad, fecha/hora, un extracto de la carta y un botón **"Ver postal de Santa →"** para abrir su postal completa en la pestaña principal.

---

## Estructura de archivos

```text
correspondencia-santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts    # Endpoints GET y POST /api/carta
│   │   ├── globals.css         # Estilos globales Tailwind y borde de postal
│   │   ├── layout.tsx          # Layout raíz, idioma "es" y metadatos
│   │   └── page.tsx            # Interfaz principal de dos paneles
│   └── lib/
│       └── santa.ts            # Generador de respuestas y almacén en memoria
├── next.config.ts              # Configuración Next.js con output: "standalone"
├── package.json                # Dependencias y scripts (dev, build, start, lint)
├── postcss.config.mjs          # Configuración de PostCSS para Tailwind v4
├── tsconfig.json               # Configuración TypeScript
├── Dockerfile                  # Imagen multi-etapa para Cloud Run (puerto 8080)
├── .dockerignore               # Exclusiones para build de Docker
├── .gcloudignore               # Exclusiones para despliegue con gcloud
├── .gitignore                  # Exclusiones estándar de Next.js y .env*
└── SPEC.md                     # Especificación del proyecto
```

---

## Cómo correr en local

### Requisitos previos
- Node.js 20+ (probado con Node.js 22+) y npm.

### Pasos
1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir en el navegador:
   - `http://localhost:3000`

### Probar el build de producción (`standalone`) en local
```bash
npm run build
```
Para ejecutar la salida standalone en el puerto `8080` (igual que en Cloud Run):
```bash
PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
```
*(En PowerShell: `$env:PORT="8080"; $env:HOSTNAME="0.0.0.0"; node .next/standalone/server.js` — copiando `.next/static` dentro de `.next/standalone/.next/static` si se requieren los activos estáticos desde esa carpeta).*

---

## Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, `Dockerfile` multi-etapa (escuchando en `0.0.0.0:8080` con usuario no-root `nextjs`), `.dockerignore` y `.gcloudignore`.

### Opción 1: Despliegue directo desde el código fuente
```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080
```

### Opción 2: Construir imagen con Docker y desplegar
```bash
docker build -t gcr.io/TU_PROJECT_ID/correspondencia-santa .
docker push gcr.io/TU_PROJECT_ID/correspondencia-santa

gcloud run deploy correspondencia-santa \
  --image gcr.io/TU_PROJECT_ID/correspondencia-santa \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080
```

---

## Decisiones tomadas

1. **Respuestas prediseñadas en `src/lib/santa.ts`:**
   - Por ahora no se invoca ningún modelo de IA externo. La función `generarRespuesta({ nombre, ciudad, carta })` selecciona entre plantillas en español y está aislada para poder convertirse en `async` y conectarse a un LLM sin cambiar el contrato de la API ni la interfaz.
2. **Almacenamiento en memoria del servidor:**
   - Las cartas recientes se guardan en un arreglo en memoria (`globalThis.__santaCartasRecientes`, con un máximo de 50 registros) para simplificar la primera versión sin requerir configuración de base de datos. Esto implica que las cartas se reinician si el contenedor escala a cero o se redespliega.
3. **Configuración `output: "standalone"`:**
   - Reduce el tamaño final de la imagen Docker copiando únicamente las dependencias necesarias y el servidor compilado (`server.js`).
4. **Tipografías del sistema:**
   - Se utilizan las familias `font-sans` y `font-serif` del sistema en lugar de `next/font/google` para garantizar compilaciones reproducibles y sin dependencias externas de red durante el `docker build`.

---

## Pendientes

- **Conectar un modelo de IA para las respuestas de Santa:** Reemplazar el cuerpo de `generarRespuesta` en `src/lib/santa.ts` por una llamada a un LLM (por ejemplo, Gemini API) que genere respuestas personalizadas según el contenido de cada carta, manteniendo un fallback a plantillas en caso de error.
- **Persistencia permanente de cartas:** Sustituir el almacén en memoria por una base de datos gestionada (por ejemplo, Cloud Firestore o Cloud SQL / PostgreSQL) para conservar las cartas entre reinicios y múltiples instancias de Cloud Run.
- **Moderación y control de abuso:** Agregar validación de contenido y limitación de tasa (*rate limiting*) en `POST /api/carta` antes de abrir el buzón públicamente con IA conectada.
