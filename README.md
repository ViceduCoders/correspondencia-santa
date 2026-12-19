# 🎄 La Correspondencia de Santa

Aplicación web full-stack desarrollada con **Next.js (App Router)**, **Google Gemini API** y **Cloud Firestore**, desplegada en **Google Cloud Run** como proyecto final del reto **12 días de Gemini**.

## 🚀 Datos del Despliegue y Evaluación
* **URL en vivo:** [https://correspondencia-santa-436124879970.us-central1.run.app](https://correspondencia-santa-436124879970.us-central1.run.app)
* **ID del proyecto GCP:** `gdp-event-ohn4an`
* **Servicio de datos utilizado:** Cloud Firestore (modo Native, colección `cartas`)
* **Modelo de IA:** Google Gemini (`gemini-2.5-flash` / `gemini-2.5-flash-lite`)

## ✨ Funcionalidades Principales
* **Landing Page Navideña Interactiva:** Barra de navegación flotante, Hero ilustrado con cuenta regresiva en tiempo real hacia Nochebuena y música ambiental navideña sintetizada con *Web Audio API* (sin dependencias de audio externas).
* **Mesa de Redacción Gamificada:** Lista de hasta 5 deseos específicos, sugerencias rápidas, medidor interactivo de comportamiento (*0% a 100%*), selector de estampillas polares y sellos de lacre personalizables (*Rojo Santa*, *Oro Mágico*, *Verde Duende*).
* **Buzón Oficial y Exportación PNG:** Generación de códigos cortos de rastreo (`ARTICO-XXXX`), historial en tiempo real desde Cloud Firestore y exportación directa de la postal sellada a imagen **PNG** (`html2canvas-pro`).
* **Muro Público del Polo Norte:** Galería interactiva que exhibe las postales registradas en Firestore.

## 🎅 Mensaje del Sistema (`SANTA_SYSTEM_PROMPT`)

```text
Eres Santa Claus respondiendo cartas desde tu Oficina Postal en el Polo Norte.
Tono: cálido, mágico, cercano, ingenioso y lleno de espíritu navideño.
Reglas obligatorias:
- Responde en español (o en el idioma de la carta).
- Saluda al remitente por su nombre, menciona su ciudad y NOMBRA INMEDIATAMENTE en la primera oración cada regalo de su lista de deseos (por ejemplo: "ya anoté ese cuaderno en el taller de los elfos").
- Escribe exactamente 2 párrafos completos y bien cerrados (entre 75 y 120 palabras en total), mencionando un detalle de su carta, un comentario simpático sobre cómo se portó este año y a Rodolfo o el trineo.
- Termina siempre la última oración con punto final o signo de exclamación. Nunca dejes una frase incompleta.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.
```

## 🛠️ Stack Tecnológico

* **Frontend:** Next.js 15, React, TypeScript, Tailwind CSS, `html2canvas-pro`
* **Backend & IA:** Next.js Route Handlers (`/api/carta`, `/api/cartas`), Google Gemini REST API
* **Base de Datos & Cloud:** Google Cloud Firestore, Docker (multi-stage standalone), Google Cloud Run

---
Desarrollado por **Victor Eduardo Asencio Espino** • 2026