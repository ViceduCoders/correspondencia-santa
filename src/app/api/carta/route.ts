import { NextResponse } from "next/server";
import { FieldValue } from "@google-cloud/firestore";
import { getFirestore } from "@/lib/firestore";
import {
  guardarCarta,
  MAX_CARTA_LENGTH,
  obtenerCartasRecientes,
} from "@/lib/santa";

const SANTA_SYSTEM_PROMPT = `
Eres Santa Claus respondiendo cartas desde tu Oficina Postal en el Polo Norte.
Tono: cálido, mágico, cercano, ingenioso y lleno de espíritu navideño.
Reglas obligatorias:
- Responde en español (o en el idioma de la carta).
- Saluda al remitente por su nombre, menciona su ciudad y NOMBRA INMEDIATAMENTE en la primera oración cada regalo de su lista de deseos (por ejemplo: "ya anoté ese cuaderno en el taller de los elfos").
- Escribe exactamente 2 párrafos completos y bien cerrados (entre 75 y 120 palabras en total), mencionando un detalle de su carta, un comentario simpático sobre cómo se portó este año y a Rodolfo o el trineo.
- Termina siempre la última oración con punto final o signo de exclamación. Nunca dejes una frase incompleta.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.
`;

function esRespuestaCompleta(texto: string): boolean {
  const limpio = texto.trim();
  if (limpio.length < 220) return false;
  return /[.!?¡¿»"]$/.test(limpio);
}

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json({ cartas });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Datos inválidos." },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;
  const nombre = typeof raw.nombre === "string" ? raw.nombre.trim() : "";
  const ciudad = typeof raw.ciudad === "string" ? raw.ciudad.trim() : "";
  const carta = typeof raw.carta === "string" ? raw.carta.trim() : "";
  const comportamiento =
    typeof raw.comportamiento === "number"
      ? Math.min(100, Math.max(0, Math.round(raw.comportamiento)))
      : 85;
  const sello =
    typeof raw.sello === "string" && ["rojo", "oro", "verde"].includes(raw.sello)
      ? raw.sello
      : "rojo";
  const estampilla =
    typeof raw.estampilla === "string" && raw.estampilla.trim()
      ? raw.estampilla.trim()
      : "⭐";

  const deseos = Array.isArray(raw.deseos)
    ? raw.deseos
      .filter((d): d is string => typeof d === "string" && d.trim().length > 0)
      .map((d) => d.trim())
    : [];

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Santa.",
      },
      { status: 400 }
    );
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Falta configurar GEMINI_API_KEY en el servidor." },
      { status: 500 }
    );
  }

  const nivelConducta =
    comportamiento >= 80
      ? `¡Súper Bueno! (${comportamiento}/100)`
      : comportamiento >= 45
        ? `Buen amigo con algunas travesuras (${comportamiento}/100)`
        : `Un poco travieso este año (${comportamiento}/100, dale ánimo navideño con humor)`;

  const listaRegalos =
    deseos.length > 0
      ? `\nRegalos solicitados en su lista de deseos (MENCIONAR TODOS): ${deseos.join(", ")}.`
      : "";

  const promptUsuario = `Remitente: ${nombre} desde ${ciudad}.\nNivel de comportamiento reportado: ${nivelConducta}.${listaRegalos}\n\nCarta:\n${carta}`;

  const modelos = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-3-flash-preview",
  ];

  let respuestaGemini = "";
  let mejorRespaldo = "";
  let ultimoError = "";

  for (const modelo of modelos) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SANTA_SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: promptUsuario }],
            },
          ],
          generationConfig: {
            temperature: 0.75,
            maxOutputTokens: 2048,
            thinkingConfig: {
              thinkingBudget: 0,
            },
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        ultimoError = data?.error?.message || `HTTP ${res.status}`;
        continue;
      }

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const texto = parts
        .map((p: { text?: string }) => p.text || "")
        .join("")
        .trim();

      if (texto.length > mejorRespaldo.length) {
        mejorRespaldo = texto;
      }

      if (esRespuestaCompleta(texto)) {
        respuestaGemini = texto;
        break;
      }
    } catch (err) {
      ultimoError = err instanceof Error ? err.message : String(err);
    }
  }

  if (!respuestaGemini && mejorRespaldo) {
    respuestaGemini = /[.!?]$/.test(mejorRespaldo)
      ? mejorRespaldo
      : `${mejorRespaldo}. ¡Rodolfo y yo ya estamos preparando el trineo para llevarte mucha magia esta Navidad!`;
  }

  if (!respuestaGemini) {
    return NextResponse.json(
      { error: `No se pudo conectar con Santa (${ultimoError}).` },
      { status: 502 }
    );
  }

  const registro = guardarCarta({ nombre, ciudad, carta });

  try {
    const db = getFirestore();
    await db.collection("cartas").add({
      codigo: registro.id,
      nombre: nombre.slice(0, 80),
      ciudad: ciudad.slice(0, 80),
      deseos,
      comportamiento,
      sello,
      estampilla,
      carta: carta.slice(0, 500),
      respuesta: respuestaGemini,
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch (dbError) {
    console.error("No se pudo guardar la carta en Firestore:", dbError);
  }

  return NextResponse.json(
    {
      carta: {
        ...registro,
        deseos,
        comportamiento,
        sello,
        estampilla,
        respuesta: respuestaGemini,
      },
      respuesta: respuestaGemini,
    },
    { status: 201 }
  );
}