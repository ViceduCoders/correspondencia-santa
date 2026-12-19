"use client";

import React, { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas-pro";

type ColorSello = "rojo" | "oro" | "verde";

interface CartaRegistro {
  codigo: string;
  codigoCorto: string;
  nombre: string;
  ciudad: string;
  deseos: string[];
  comportamiento: number;
  sello: ColorSello;
  estampilla: string;
  carta: string;
  respuesta: string;
  estadoTrineo: string;
  fecha: string;
}

const SUGERENCIAS_RAPIDAS = [
  {
    titulo: "Salud y unión familiar",
    texto:
      "Querido Santa, esta Navidad mi mayor deseo es que la salud, la paz y el amor nunca falten en mi hogar. Quiero agradecer por los momentos compartidos con mi familia y pedir que sigamos siempre unidos.",
  },
  {
    titulo: "Aprender a programar",
    texto:
      "Querido Santa, este año me propuse entrar al mundo de la tecnología y aprender a programar. Te pido mucha disciplina, creatividad y claridad para construir mis propios proyectos y seguir creciendo.",
  },
  {
    titulo: "Crecimiento profesional",
    texto:
      "Querido Santa, gracias por todo lo aprendido este año. Para esta Navidad deseo nuevas oportunidades de crecimiento profesional, proyectos retadores y la sabiduría necesaria para alcanzar mis metas laborales.",
  },
  {
    titulo: "Crecimiento espiritual",
    texto:
      "Querido Santa, en esta época tan especial deseo paz interior, gratitud y crecimiento espiritual. Quiero ser una mejor persona cada día y compartir luz y bondad con quienes me rodean.",
  },
];

const ESTAMPILLAS = [
  { emoji: "⭐", nombre: "Estrella Polar" },
  { emoji: "🎄", nombre: "Árbol Nevado" },
  { emoji: "🦌", nombre: "Rodolfo" },
  { emoji: "🛷", nombre: "Trineo Express" },
];

const SELLOS_LACRE: { id: ColorSello; label: string; dotClass: string; badgeClass: string }[] = [
  {
    id: "rojo",
    label: "Rojo Santa",
    dotClass: "bg-[#B91C1C]",
    badgeClass: "border-[#B91C1C] bg-[#B91C1C]/15 text-[#B91C1C]",
  },
  {
    id: "oro",
    label: "Oro Mágico",
    dotClass: "bg-[#D97706]",
    badgeClass: "border-[#B45309] bg-[#FBBF24]/25 text-[#92400E]",
  },
  {
    id: "verde",
    label: "Verde Duende",
    dotClass: "bg-[#15803D]",
    badgeClass: "border-[#15803D] bg-[#15803D]/15 text-[#14532D]",
  },
];

const CONSEJOS_TOBY = [
  "¡Hola! Soy Toby, el Elfo Ingeniero. Ahora puedes descargar tu postal en PNG y ver el Muro Público abajo.",
  "Elige tu estampilla navideña y el color del sello de lacre para personalizar tu postal.",
  "Todas las cartas se guardan en Cloud Firestore para que Santa nunca las olvide.",
  "Nuestra Estación Postal Ártica funciona con Gemini y Firestore en Google Cloud.",
];

const MELODIA_NAVIDAD: [number, number][] = [
  [329.63, 0.25], [329.63, 0.25], [329.63, 0.5],
  [329.63, 0.25], [329.63, 0.25], [329.63, 0.5],
  [329.63, 0.25], [392.0, 0.25], [261.63, 0.35], [293.66, 0.15], [329.63, 0.8],
  [349.23, 0.25], [349.23, 0.25], [349.23, 0.35], [349.23, 0.15],
  [349.23, 0.25], [329.63, 0.25], [329.63, 0.25], [329.63, 0.25],
  [329.63, 0.25], [293.66, 0.25], [293.66, 0.25], [329.63, 0.25], [293.66, 0.5], [392.0, 0.5],
];

function formatearCodigoCorto(raw: string): string {
  if (!raw) return "ARTICO-PEND";
  if (raw.startsWith("ARTICO-") && raw.length <= 12) return raw;
  const limpio = raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return `ARTICO-${limpio.slice(0, 4) || "NOEL"}`;
}

function generarCodigoPolar() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ARTICO-${code}`;
}

export default function Home() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [deseos, setDeseos] = useState<string[]>([]);
  const [nuevoDeseo, setNuevoDeseo] = useState("");
  const [carta, setCarta] = useState("");
  const [comportamiento, setComportamiento] = useState(90);
  const [sello, setSello] = useState<ColorSello>("rojo");
  const [estampilla, setEstampilla] = useState("⭐");

  const [cargando, setCargando] = useState(false);
  const [descargandoPng, setDescargandoPng] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pestanaActiva, setPestanaActiva] = useState<"postal" | "rastrear">("postal");
  const [postalActual, setPostalActual] = useState<CartaRegistro | null>(null);
  const [historialCartas, setHistorialCartas] = useState<CartaRegistro[]>([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(true);
  const [busquedaCodigo, setBusquedaCodigo] = useState("");
  const [resultadoRastreo, setResultadoRastreo] = useState<CartaRegistro | null>(null);

  const [copiadoCodigo, setCopiadoCodigo] = useState(false);
  const [copiadoEnlace, setCopiadoEnlace] = useState(false);
  const [indiceConsejo, setIndiceConsejo] = useState(0);
  const [mostrarGloboToby, setMostrarGloboToby] = useState(true);

  const postalRef = useRef<HTMLDivElement | null>(null);

  const [tiempoRestante, setTiempoRestante] = useState({
    dias: 0,
    horas: 0,
    minutos: 0,
    segundos: 0,
  });

  const [musicaActiva, setMusicaActiva] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerMusicaRef = useRef<number | null>(null);

  useEffect(() => {
    const actualizarCuentaRegresiva = () => {
      const ahora = new Date();
      const anio = ahora.getFullYear();
      let nochebuena = new Date(anio, 11, 24, 23, 59, 59);
      if (ahora > nochebuena) {
        nochebuena = new Date(anio + 1, 11, 24, 23, 59, 59);
      }
      const diff = Math.max(0, nochebuena.getTime() - ahora.getTime());
      setTiempoRestante({
        dias: Math.floor(diff / (1000 * 60 * 60 * 24)),
        horas: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutos: Math.floor((diff / 1000 / 60) % 60),
        segundos: Math.floor((diff / 1000) % 60),
      });
    };

    actualizarCuentaRegresiva();
    const interval = window.setInterval(actualizarCuentaRegresiva, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const detenerMusica = () => {
    if (timerMusicaRef.current) {
      window.clearTimeout(timerMusicaRef.current);
      timerMusicaRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => { });
      audioCtxRef.current = null;
    }
    setMusicaActiva(false);
  };

  const iniciarMusica = () => {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;
    setMusicaActiva(true);

    let indiceNota = 0;
    const tocarSiguienteNota = () => {
      if (!audioCtxRef.current) return;
      const [freq, dur] = MELODIA_NAVIDAD[indiceNota % MELODIA_NAVIDAD.length];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + dur * 0.95);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);

      indiceNota++;
      const pausaExtra = indiceNota % MELODIA_NAVIDAD.length === 0 ? 900 : 40;
      timerMusicaRef.current = window.setTimeout(tocarSiguienteNota, dur * 1000 + pausaExtra);
    };

    tocarSiguienteNota();
  };

  const toggleMusica = () => {
    if (musicaActiva) {
      detenerMusica();
    } else {
      iniciarMusica();
    }
  };

  useEffect(() => {
    return () => detenerMusica();
  }, []);

  const cargarCartasFirestore = async () => {
    setCargandoHistorial(true);
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.cartas)) {
        const mapeadas: CartaRegistro[] = data.cartas.map(
          (item: {
            id: string;
            codigo?: string;
            nombre: string;
            ciudad: string;
            deseos?: string[];
            comportamiento?: number;
            sello?: ColorSello;
            estampilla?: string;
            carta?: string;
            respuesta: string;
            createdAt?: string | null;
          }) => {
            const rawCode = item.codigo || item.id;
            return {
              codigo: rawCode,
              codigoCorto: formatearCodigoCorto(rawCode),
              nombre: item.nombre,
              ciudad: item.ciudad,
              deseos: Array.isArray(item.deseos) ? item.deseos : [],
              comportamiento:
                typeof item.comportamiento === "number" ? item.comportamiento : 90,
              sello:
                item.sello === "oro" || item.sello === "verde" ? item.sello : "rojo",
              estampilla: item.estampilla || "⭐",
              carta: item.carta || "",
              respuesta: item.respuesta,
              estadoTrineo: "Guardado en el Libro Oficial del Polo Norte (Firestore)",
              fecha: item.createdAt
                ? new Date(item.createdAt).toLocaleTimeString("es-PE", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
                : "Reciente",
            };
          }
        );
        setHistorialCartas(mapeadas);
        setResultadoRastreo((prev) => prev || mapeadas[0] || null);
      }
    } catch (err) {
      console.error("Error cargando cartas recientes desde Firestore:", err);
    } finally {
      setCargandoHistorial(false);
    }
  };

  useEffect(() => {
    cargarCartasFirestore();
  }, []);

  const handleAgregarDeseo = () => {
    const limpio = nuevoDeseo.trim();
    if (!limpio || deseos.length >= 5) return;
    if (!deseos.some((d) => d.toLowerCase() === limpio.toLowerCase())) {
      setDeseos([...deseos, limpio]);
    }
    setNuevoDeseo("");
  };

  const handleEliminarDeseo = (idx: number) => {
    setDeseos(deseos.filter((_, i) => i !== idx));
  };

  const handleSeleccionarSugerencia = (texto: string) => {
    setCarta(texto.slice(0, 600));
    setError(null);
  };

  const handleEnviarCarta = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!nombre.trim() || !ciudad.trim() || !carta.trim()) {
      setError("Por favor completa tu nombre, tu ciudad y tu carta para Santa.");
      return;
    }

    const listaDeseosFinal = [...deseos];
    const pendiente = nuevoDeseo.trim();
    if (
      pendiente &&
      listaDeseosFinal.length < 5 &&
      !listaDeseosFinal.some((d) => d.toLowerCase() === pendiente.toLowerCase())
    ) {
      listaDeseosFinal.push(pendiente);
      setDeseos(listaDeseosFinal);
      setNuevoDeseo("");
    }

    setCargando(true);
    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          ciudad: ciudad.trim(),
          carta: carta.trim(),
          deseos: listaDeseosFinal,
          comportamiento,
          sello,
          estampilla,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo enviar tu carta al Polo Norte.");
      }

      const codigoGenerado = data?.carta?.id || generarCodigoPolar();
      const nuevaPostal: CartaRegistro = {
        codigo: codigoGenerado,
        codigoCorto: formatearCodigoCorto(codigoGenerado),
        nombre: nombre.trim(),
        ciudad: ciudad.trim(),
        deseos: listaDeseosFinal,
        comportamiento,
        sello,
        estampilla,
        carta: carta.trim(),
        respuesta: data.respuesta,
        estadoTrineo: "Guardado en Firestore • Cargado en el trineo de Rodolfo",
        fecha: new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }),
      };

      setPostalActual(nuevaPostal);
      setResultadoRastreo(nuevaPostal);
      setHistorialCartas((prev) => [
        nuevaPostal,
        ...prev.filter((c) => c.codigo !== nuevaPostal.codigo),
      ]);
      setPestanaActiva("postal");
      setCarta("");
      cargarCartasFirestore();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error inesperado al enviar la carta.");
    } finally {
      setCargando(false);
    }
  };

  const handleDescargarPostalPng = async () => {
    if (!postalRef.current || !postalActual) return;
    setDescargandoPng(true);
    try {
      const canvas = await html2canvas(postalRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
      });
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `Postal-Santa-${postalActual.codigoCorto}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Error exportando postal a PNG:", err);
    } finally {
      setDescargandoPng(false);
    }
  };

  const handleCopiarCodigo = () => {
    if (!postalActual) return;
    navigator.clipboard.writeText(postalActual.codigoCorto);
    setCopiadoCodigo(true);
    setTimeout(() => setCopiadoCodigo(false), 2000);
  };

  const handleCopiarEnlacePostal = () => {
    if (!postalActual) return;
    const texto = `Postal Oficial de Santa (${postalActual.codigoCorto}):\n${postalActual.respuesta}`;
    navigator.clipboard.writeText(texto);
    setCopiadoEnlace(true);
    setTimeout(() => setCopiadoEnlace(false), 2000);
  };

  const handleBuscarRastreo = (e: React.FormEvent) => {
    e.preventDefault();
    const q = busquedaCodigo.trim().toUpperCase();
    const encontrado =
      historialCartas.find(
        (c) =>
          c.codigoCorto.toUpperCase() === q ||
          c.codigo.toUpperCase() === q ||
          c.nombre.toUpperCase().includes(q)
      ) || null;
    setResultadoRastreo(encontrado);
  };

  const obtenerBadgeSello = (color: ColorSello) =>
    SELLOS_LACRE.find((s) => s.id === color)?.badgeClass || SELLOS_LACRE[0].badgeClass;

  const lucesNavidenas = [
    "#ef4444", "#fbbf24", "#22c55e", "#38bdf8", "#f97316",
    "#ef4444", "#fbbf24", "#22c55e", "#38bdf8", "#f97316",
    "#ef4444", "#fbbf24", "#22c55e", "#38bdf8", "#f97316",
    "#ef4444", "#fbbf24", "#22c55e", "#38bdf8", "#f97316",
    "#ef4444", "#fbbf24", "#22c55e", "#38bdf8", "#f97316",
  ];

  return (
    <div
      id="inicio"
      className="relative min-h-screen scroll-smooth overflow-x-hidden bg-gradient-to-b from-[#071917] via-[#0c2924] to-[#123831] text-[#FAF3E0] flex flex-col justify-between"
    >
      <style>{`
        html { scroll-behavior: smooth; }
        @keyframes bulbGlow {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(0.92); }
        }
        @keyframes sleighCruise {
          0% { transform: translateX(-20%) translateY(0px); }
          50% { transform: translateX(48vw) translateY(-10px); }
          100% { transform: translateX(115vw) translateY(2px); }
        }
        @keyframes elfBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .serrated-postal-border {
          background: repeating-linear-gradient(
            -45deg,
            #B91C1C 0px,
            #B91C1C 10px,
            #FAF3E0 10px,
            #FAF3E0 18px,
            #15803D 18px,
            #15803D 28px,
            #FAF3E0 28px,
            #FAF3E0 36px
          );
        }
      `}</style>

      {/* Guirnalda de Luces Navideñas Superior */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-40 flex justify-around px-2">
        <svg className="absolute top-0 left-0 h-8 w-full" preserveAspectRatio="none" viewBox="0 0 1200 32">
          <path d="M0,4 Q150,24 300,6 T600,6 T900,6 T1200,6" stroke="#1f2937" strokeWidth="2.5" fill="none" />
        </svg>
        {lucesNavidenas.map((color, idx) => (
          <div key={idx} className="relative flex flex-col items-center pt-1.5">
            <div className="h-2 w-2 rounded-t-sm bg-zinc-800" />
            <div
              style={{
                backgroundColor: color,
                boxShadow: `0 0 12px 3px ${color}`,
                animation: `bulbGlow ${1.8 + (idx % 4) * 0.4}s ease-in-out ${idx * 0.15}s infinite`,
              }}
              className="h-4 w-2.5 rounded-full"
            />
          </div>
        ))}
      </div>

      {/* NAVBAR SUPERIOR FLOTANTE */}
      <nav className="sticky top-5 z-30 mx-auto mt-6 w-full max-w-6xl px-4">
        <div className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#FBBF24]/60 bg-[#051c18]/90 px-4 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.65)] backdrop-blur-md">
          <img
            src="/hero-navidad.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-45"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041814]/80 via-[#051c18]/65 to-[#041814]/80" />

          <a href="#inicio" className="relative z-10 flex items-center gap-2 font-serif text-base font-extrabold text-[#FEF9C3]">
            <span className="text-[#FBBF24]">✦</span>
            <span>Oficina Postal Ártica</span>
          </a>

          <div className="relative z-10 hidden items-center gap-5 text-xs font-bold text-[#E2E8F0] md:flex">
            <a href="#inicio" className="transition hover:text-[#FBBF24]">Inicio</a>
            <a href="#como-funciona" className="transition hover:text-[#FBBF24]">Cómo funciona</a>
            <a href="#escritorio" className="transition hover:text-[#FBBF24]">Escribir carta</a>
            <a href="#muro" className="transition hover:text-[#FBBF24]">
              Muro de Postales ({historialCartas.length})
            </a>
          </div>

          <div className="relative z-10 flex items-center gap-2">
            <span className="hidden rounded-full border border-[#FBBF24]/40 bg-[#14532D]/85 px-2.5 py-1 text-[11px] font-bold text-[#FDE68A] sm:inline-block">
              {historialCartas.length} en Firestore
            </span>
            <button
              type="button"
              onClick={toggleMusica}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold transition ${musicaActiva
                ? "border-[#FDE68A] bg-[#FBBF24] text-[#451a03] shadow-[0_0_15px_rgba(251,191,36,0.6)]"
                : "border-[#FBBF24]/60 bg-[#991B1B]/90 text-[#FAF3E0] hover:bg-[#B91C1C]"
                }`}
            >
              <span>{musicaActiva ? "🔊" : "🎵"}</span>
              <span>{musicaActiva ? "Sonando" : "Música"}</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Escenario Ilustrado del Polo Norte (Fondo) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <svg className="h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="fullMoon" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF9C3" stopOpacity="1" />
              <stop offset="70%" stopColor="#FDE68A" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="1160" cy="145" r="95" fill="url(#fullMoon)" opacity="0.32" />
          <circle cx="1160" cy="145" r="52" fill="#FEF9C3" />
          <circle cx="1144" cy="132" r="9" fill="#FDE047" opacity="0.45" />
          <circle cx="1175" cy="160" r="6" fill="#FDE047" opacity="0.4" />
          <circle cx="1172" cy="126" r="4" fill="#FDE047" opacity="0.35" />

          {[
            [115, 295], [1345, 425], [88, 175], [1375, 195],
          ].map(([sx, sy], i) => (
            <g key={i} transform={`translate(${sx}, ${sy})`} stroke="#cbd5e1" strokeWidth="1.5" opacity="0.45">
              <line x1="-10" y1="0" x2="10" y2="0" />
              <line x1="0" y1="-10" x2="0" y2="10" />
              <line x1="-7" y1="-7" x2="7" y2="7" />
              <line x1="-7" y1="7" x2="7" y2="-7" />
            </g>
          ))}

          <path d="M0,730 Q300,670 650,740 T1440,715 L1440,900 L0,900 Z" fill="#cbd5e1" />
          <path d="M0,765 Q420,715 880,775 T1440,750 L1440,900 L0,900 Z" fill="#f1f5f9" />

          {[55, 125, 195, 255].map((px, i) => (
            <g key={i} transform={`translate(${px}, ${730 + (i % 2) * 28}) scale(${1 - (i % 2) * 0.15})`}>
              <rect x="-6" y="34" width="12" height="20" fill="#451a03" />
              <polygon points="0,-42 -28,0 28,0" fill="#14532D" />
              <polygon points="0,-20 -34,20 34,20" fill="#15803D" />
              <polygon points="0,2 -40,40 40,40" fill="#166534" />
              <polygon points="0,-42 -14,-21 0,-25 14,-21" fill="#ffffff" />
              <polygon points="-14,-4 0,-8 14,-4 20,4 -20,4" fill="#ffffff" opacity="0.85" />
            </g>
          ))}

          <g transform="translate(1155, 695)">
            <rect x="65" y="-14" width="16" height="32" fill="#7f1d1d" />
            <circle cx="73" cy="-26" r="7" fill="#e2e8f0" opacity="0.5" />
            <circle cx="82" cy="-40" r="10" fill="#e2e8f0" opacity="0.3" />
            <rect x="0" y="18" width="115" height="68" rx="4" fill="#78350f" stroke="#FBBF24" strokeWidth="1.5" />
            <polygon points="-12,20 57,-22 127,20" fill="#991B1B" />
            <path d="M-12,20 L57,-22 L127,20" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
            <rect x="16" y="38" width="22" height="22" rx="2" fill="#FBBF24" />
            <line x1="27" y1="38" x2="27" y2="60" stroke="#78350f" strokeWidth="2" />
            <line x1="16" y1="49" x2="38" y2="49" stroke="#78350f" strokeWidth="2" />
            <rect x="76" y="38" width="22" height="22" rx="2" fill="#FBBF24" />
            <line x1="87" y1="38" x2="87" y2="60" stroke="#78350f" strokeWidth="2" />
            <line x1="76" y1="49" x2="98" y2="49" stroke="#78350f" strokeWidth="2" />
          </g>
        </svg>

        <div
          style={{ animation: "sleighCruise 30s linear infinite" }}
          className="absolute top-14 left-0 opacity-85"
        >
          <svg width="240" height="58" viewBox="0 0 240 58" fill="none">
            <path d="M35,40 L78,40 Q88,40 88,30 L88,24 L70,24 L65,33 L42,33 L36,20 L28,20 Z" fill="#991B1B" stroke="#FBBF24" strokeWidth="1.4" />
            <path d="M28,45 L90,45 Q98,45 100,37" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="56" cy="20" r="6.5" fill="#B91C1C" />
            <circle cx="56" cy="12" r="4.5" fill="#fde68a" />
            <line x1="86" y1="28" x2="200" y2="28" stroke="#FBBF24" strokeWidth="1" opacity="0.7" />
            {[125, 162, 198].map((rx, idx) => (
              <g key={idx} transform={`translate(${rx}, 18)`}>
                <ellipse cx="9" cy="13" rx="9" ry="4.5" fill="#78350f" />
                <circle cx="18" cy="6" r="4" fill="#78350f" />
                <path d="M17,2 L15,-4 M19,2 L22,-4" stroke="#FBBF24" strokeWidth="1.2" />
                {idx === 2 && <circle cx="23" cy="6" r="2.6" fill="#ef4444" />}
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Contenido Principal */}
      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-6 pb-14">
        {/* SECCIÓN 1: HERO SECTION + CUENTA REGRESIVA */}
        <header className="relative mb-8 overflow-hidden rounded-3xl border-2 border-[#FBBF24]/70 bg-[#06231e] p-6 text-center shadow-[0_20px_50px_rgba(0,0,0,0.65)] md:p-9">
          {/* Imagen de fondo navideño dentro del Hero */}
          <img
            src="/hero-navidad.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-75"
          />
          {/* Degradado suave para asegurar contraste en el centro */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#041814]/55 via-[#06231e]/45 to-[#041814]/75" />

          <div className="relative z-10">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#FBBF24]/70 bg-[#991B1B]/90 px-4 py-1 text-xs font-bold tracking-wide text-[#FEF3C7] shadow-md">
              <span>🎄</span> Centro de Control Postal • Polo Norte
            </div>

            <h1 className="font-serif text-4xl font-extrabold tracking-tight text-[#FEF9C3] drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)] md:text-5xl">
              <span className="mr-2 text-[#FBBF24]">✦</span>
              La Correspondencia de Santa
              <span className="ml-2 text-[#FBBF24]">✦</span>
            </h1>

            <p className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed text-[#F1F5F9] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:text-sm">
              Redacta tu carta en la Estación Postal Ártica, recibe una respuesta personalizada desde
              el taller de Laponia, descárgala en PNG y consérvala en el Libro Oficial de Santa.
            </p>

            <div className="mt-6 flex flex-col items-center justify-center gap-5 md:flex-row">
              <a
                href="#escritorio"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#FDE68A] bg-gradient-to-r from-[#B91C1C] to-[#991B1B] px-6 py-3 text-sm font-extrabold text-white shadow-[0_8px_25px_rgba(185,28,28,0.65)] transition hover:scale-105 hover:brightness-110"
              >
                <span>✍️</span> Escribir mi carta ahora
              </a>

              <div className="flex items-center gap-2 rounded-2xl border border-[#FBBF24]/55 bg-[#041512]/85 px-4 py-2 backdrop-blur-sm">
                <span className="mr-1 hidden text-[11px] font-bold uppercase tracking-wider text-[#FDE68A] sm:inline">
                  Despegue del trineo:
                </span>
                {[
                  { label: "Días", val: tiempoRestante.dias },
                  { label: "Hrs", val: tiempoRestante.horas },
                  { label: "Min", val: tiempoRestante.minutos },
                  { label: "Seg", val: tiempoRestante.segundos },
                ].map((bloque) => (
                  <div
                    key={bloque.label}
                    className="flex min-w-[46px] flex-col items-center rounded-lg border border-[#FBBF24]/35 bg-[#0c2924]/90 px-2 py-1"
                  >
                    <span className="font-mono text-sm font-extrabold text-[#FBBF24]">
                      {String(bloque.val).padStart(2, "0")}
                    </span>
                    <span className="text-[9px] uppercase text-[#CBD5E1]">{bloque.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* SECCIÓN 2: BARRA DE 3 PASOS */}
        <section id="como-funciona" className="mb-8 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            {
              paso: "01",
              icono: "📜",
              titulo: "Redacta y personaliza tu sobre",
              desc: "Añade hasta 5 regalos, elige tu estampilla y sello de lacre.",
            },
            {
              paso: "02",
              icono: "🎅",
              titulo: "Respuesta mágica desde Laponia",
              desc: "Santa responde mencionando tu ciudad, deseos y conducta del año.",
            },
            {
              paso: "03",
              icono: "🖼️",
              titulo: "Descarga en PNG y Muro Público",
              desc: "Guarda tu postal en imagen y búscala en Cloud Firestore.",
            },
          ].map((item) => (
            <div
              key={item.paso}
              className="flex items-center gap-3.5 rounded-2xl border border-[#FBBF24]/40 bg-[#06231e]/85 px-4 py-3 shadow-lg backdrop-blur-sm"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FBBF24]/60 bg-[#991B1B] text-lg shadow">
                {item.icono}
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#FEF9C3]">
                  <span className="mr-1.5 font-mono text-[#FBBF24]">{item.paso}.</span>
                  {item.titulo}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#CBD5E1]">{item.desc}</p>
              </div>
            </div>
          ))}
        </section>

        {/* SECCIÓN 3: ESCRITORIO PRINCIPAL */}
        <div id="escritorio" className="grid scroll-mt-24 grid-cols-1 gap-7 lg:grid-cols-12">
          {/* PANEL IZQUIERDO: Mesa de Redacción del Remitente */}
          <section className="lg:col-span-6">
            <div className="relative h-full rounded-2xl border-2 border-[#FBBF24]/80 bg-gradient-to-b from-[#991B1B]/95 via-[#881313]/95 to-[#6b0f0f]/95 p-6 shadow-[0_22px_50px_rgba(0,0,0,0.7)] backdrop-blur-md">
              <span className="pointer-events-none absolute top-2 left-2 text-xs text-[#FBBF24]/80">╔═</span>
              <span className="pointer-events-none absolute top-2 right-2 text-xs text-[#FBBF24]/80">═╗</span>
              <span className="pointer-events-none absolute bottom-2 left-2 text-xs text-[#FBBF24]/80">╚═</span>
              <span className="pointer-events-none absolute bottom-2 right-2 text-xs text-[#FBBF24]/80">═╝</span>

              <div className="mb-4 border-b border-[#FBBF24]/35 pb-3 text-center">
                <h2 className="flex items-center justify-center gap-2 font-serif text-2xl font-bold text-[#FAF3E0]">
                  <span>📜</span> Mesa de Redacción del Remitente
                </h2>
                <div className="mt-1.5 flex items-center justify-center gap-2">
                  <span className="h-[1px] w-16 bg-gradient-to-r from-transparent to-[#FBBF24]" />
                  <span className="text-sm text-[#FBBF24]">🎀</span>
                  <span className="h-[1px] w-16 bg-gradient-to-l from-transparent to-[#FBBF24]" />
                </div>
              </div>

              <form onSubmit={handleEnviarCarta} className="space-y-3.5">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#FEF3C7]">
                      Tu nombre
                    </label>
                    <input
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej. Victor"
                      maxLength={60}
                      className="w-full rounded-lg border border-[#FBBF24]/50 bg-[#FAF3E0] px-3 py-2 text-sm font-medium text-[#1E293B] placeholder-[#64748B] focus:border-[#FBBF24] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#FEF3C7]">
                      Tu ciudad
                    </label>
                    <input
                      type="text"
                      value={ciudad}
                      onChange={(e) => setCiudad(e.target.value)}
                      placeholder="Ej. Lima"
                      maxLength={60}
                      className="w-full rounded-lg border border-[#FBBF24]/50 bg-[#FAF3E0] px-3 py-2 text-sm font-medium text-[#1E293B] placeholder-[#64748B] focus:border-[#FBBF24] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Lista de regalos / deseos */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#FEF3C7]">
                      Lista de regalos / deseos (opcional)
                    </span>
                    <span className="font-mono text-[#FBBF24]">{deseos.length}/5</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex min-h-[38px] flex-1 flex-wrap items-center gap-1.5 rounded-lg border border-[#FBBF24]/50 bg-[#FAF3E0] px-2.5 py-1.5">
                      {deseos.map((item, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 rounded-md bg-[#E2E8F0] px-2 py-0.5 text-xs font-semibold text-[#1E293B]"
                        >
                          {item}
                          <button
                            type="button"
                            onClick={() => handleEliminarDeseo(idx)}
                            className="ml-0.5 font-bold text-[#991B1B] hover:text-black"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      {deseos.length < 5 && (
                        <input
                          type="text"
                          value={nuevoDeseo}
                          onChange={(e) => setNuevoDeseo(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAgregarDeseo();
                            }
                          }}
                          placeholder={deseos.length === 0 ? "Escribe un deseo..." : ""}
                          className="min-w-[80px] flex-1 bg-transparent text-xs text-[#1E293B] placeholder-[#64748B] focus:outline-none"
                        />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleAgregarDeseo}
                      disabled={deseos.length >= 5 || !nuevoDeseo.trim()}
                      className="rounded-lg border border-[#FBBF24]/70 bg-[#15803D] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#16a34a] disabled:opacity-50"
                    >
                      + Añadir deseo
                    </button>
                  </div>
                </div>

                {/* Tu carta para Santa */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label className="font-semibold text-[#FEF3C7]">Tu carta para Santa</label>
                    <span className="font-mono text-[#FBBF24]">{carta.length} / 600</span>
                  </div>
                  <textarea
                    rows={3}
                    value={carta}
                    onChange={(e) => setCarta(e.target.value.slice(0, 600))}
                    placeholder="Querido Santa, bajo esta noche estrellada..."
                    className="w-full resize-none rounded-lg border border-[#FBBF24]/50 bg-[#FAF3E0] p-3 text-sm leading-relaxed text-[#1E293B] placeholder-[#64748B] focus:border-[#FBBF24] focus:outline-none"
                  />
                </div>

                {/* Medidor de Comportamiento */}
                <div className="rounded-xl border border-[#FBBF24]/35 bg-black/25 p-3">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-bold uppercase tracking-wider text-[#FDE68A]">
                      ¿CÓMO TE PORTASTE ESTE AÑO?
                    </span>
                    <span className="rounded-full bg-[#FBBF24] px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#451a03]">
                      {comportamiento >= 80
                        ? `¡Súper Bueno! ${comportamiento}%`
                        : comportamiento >= 45
                          ? `Buen amigo ${comportamiento}%`
                          : `Travieso ${comportamiento}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={comportamiento}
                    onChange={(e) => setComportamiento(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400 accent-[#FAF3E0]"
                  />
                  <div className="mt-1 flex justify-between text-[10px] font-semibold text-[#FEF3C7]/80">
                    <span>😜 Travieso</span>
                    <span>😊 Buen amigo</span>
                    <span>😇 ¡Súper Bueno!</span>
                  </div>
                </div>

                {/* Estampillas y Sello de Lacre */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#FBBF24]/35 bg-black/25 p-2.5">
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">
                      ESTAMPILLA POLAR
                    </p>
                    <div className="flex gap-1.5">
                      {ESTAMPILLAS.map((est) => (
                        <button
                          key={est.emoji}
                          type="button"
                          onClick={() => setEstampilla(est.emoji)}
                          title={est.nombre}
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border-2 text-base transition ${estampilla === est.emoji
                            ? "scale-105 border-[#FBBF24] bg-[#FAF3E0] shadow"
                            : "border-dashed border-[#FAF3E0]/40 bg-white/10 hover:border-[#FBBF24]"
                            }`}
                        >
                          {est.emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#FBBF24]/35 bg-black/25 p-2.5">
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">
                      SELLO DE LACRE
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {SELLOS_LACRE.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSello(item.id)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-extrabold transition ${sello === item.id
                            ? "border-[#FDE68A] bg-[#FAF3E0] text-[#1E293B] shadow"
                            : "border-white/25 bg-black/30 text-[#FAF3E0] hover:border-[#FBBF24]"
                            }`}
                        >
                          <span className={`h-2.5 w-2.5 rounded-full ${item.dotClass}`} />
                          {item.label.split(" ")[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Inspiración rápida */}
                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                    INSPIRACIÓN RÁPIDA PARA TU CARTA
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {SUGERENCIAS_RAPIDAS.map((item) => (
                      <button
                        key={item.titulo}
                        type="button"
                        onClick={() => handleSeleccionarSugerencia(item.texto)}
                        className="rounded-full border border-[#FDE68A] bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#D97706] px-3.5 py-1.5 text-center text-xs font-extrabold text-[#451a03] shadow-sm transition hover:brightness-110"
                      >
                        {item.titulo}
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="rounded-lg border border-amber-300 bg-black/45 px-3 py-2 text-xs text-amber-200">
                    ⚠️ {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={cargando}
                  className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#FBBF24] bg-gradient-to-r from-[#15803D] to-[#16a34a] px-5 py-3 text-sm font-extrabold text-white shadow-[0_6px_20px_rgba(21,128,61,0.6)] transition hover:from-[#16a34a] hover:to-[#22c55e] hover:shadow-[0_0_20px_rgba(251,191,36,0.55)] disabled:opacity-60"
                >
                  {cargando ? (
                    <>
                      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Los elfos están sellando y enviando tu carta...
                    </>
                  ) : (
                    <>✉️ Sellar y Enviar carta al Polo Norte</>
                  )}
                </button>
              </form>
            </div>
          </section>

          {/* PANEL DERECHO: Buzón Oficial de Santa */}
          <section className="lg:col-span-6">
            <div className="relative flex h-full flex-col rounded-2xl border-2 border-[#FBBF24]/80 bg-gradient-to-b from-[#15803D]/95 via-[#14532D]/95 to-[#09381d]/95 p-6 shadow-[0_22px_50px_rgba(0,0,0,0.7)] backdrop-blur-md">
              <span className="pointer-events-none absolute top-2 left-2 text-xs text-[#FBBF24]/80">╔═</span>
              <span className="pointer-events-none absolute top-2 right-2 text-xs text-[#FBBF24]/80">═╗</span>
              <span className="pointer-events-none absolute bottom-2 left-2 text-xs text-[#FBBF24]/80">╚═</span>
              <span className="pointer-events-none absolute bottom-2 right-2 text-xs text-[#FBBF24]/80">═╝</span>

              <div className="mb-3.5 flex items-center justify-between border-b border-[#FBBF24]/35 pb-3">
                <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#FAF3E0]">
                  <span>📮</span> Buzón Oficial de Santa
                </h2>
                <span className="rounded-full border border-[#FBBF24]/50 bg-[#052e16]/80 px-2.5 py-0.5 text-[10px] font-bold text-[#FDE68A]">
                  {historialCartas.length} en Firestore
                </span>
              </div>

              <div className="mb-3.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPestanaActiva("postal")}
                  className={`rounded-lg border py-2 text-xs font-extrabold transition ${pestanaActiva === "postal"
                    ? "border-[#FBBF24] bg-[#B91C1C] text-white shadow"
                    : "border-[#FBBF24]/40 bg-[#052e16]/70 text-[#FEF3C7] hover:border-[#FBBF24]"
                    }`}
                >
                  Postal de Santa
                </button>
                <button
                  type="button"
                  onClick={() => setPestanaActiva("rastrear")}
                  className={`rounded-lg border py-2 text-xs font-extrabold transition ${pestanaActiva === "rastrear"
                    ? "border-[#FBBF24] bg-[#B91C1C] text-white shadow"
                    : "border-[#FBBF24]/40 bg-[#052e16]/70 text-[#FEF3C7] hover:border-[#FBBF24]"
                    }`}
                >
                  Rastrear / Cartas recientes ({historialCartas.length})
                </button>
              </div>

              {pestanaActiva === "postal" ? (
                <>
                  <div className="mb-3.5 flex items-center justify-between rounded-xl border border-[#FBBF24]/50 bg-[#052e16]/85 px-3.5 py-2">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#FBBF24]">
                        CÓDIGO DE RASTREO POLAR:
                      </span>
                      <span className="font-mono text-sm font-extrabold tracking-widest text-white">
                        {postalActual ? postalActual.codigoCorto : "ARTICO-PEND"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopiarCodigo}
                      disabled={!postalActual}
                      className="rounded-lg border border-[#FBBF24]/60 bg-[#14532D] px-2.5 py-1 text-xs font-bold text-[#FEF3C7] transition hover:bg-[#15803D] disabled:opacity-40"
                    >
                      {copiadoCodigo ? "✓ Copiado" : "📋 Copiar código"}
                    </button>
                  </div>

                  {postalActual ? (
                    <div ref={postalRef} className="serrated-postal-border flex-1 rounded-xl p-2 shadow-xl">
                      <div className="relative flex h-full flex-col justify-between rounded-lg bg-[#FAF3E0] p-4 text-[#2C1810] sm:p-5">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-lg">🎄</span>
                            <div className="text-center">
                              <p className="text-[10px] font-bold tracking-[0.2em] text-[#991B1B]">
                                ✦ DESDE EL ESCRITORIO DE ✦
                              </p>
                              <h3 className="font-serif text-xl font-black tracking-wide text-[#B91C1C]">
                                SANTA CLAUS
                              </h3>
                            </div>
                            <div
                              title="Estampilla Postal Ártica"
                              className="flex h-10 w-9 items-center justify-center rounded border-2 border-dashed border-[#991B1B] bg-white text-lg shadow-sm"
                            >
                              {postalActual.estampilla}
                            </div>
                          </div>
                          <div className="my-2 border-b border-dashed border-[#B91C1C]/35" />

                          <div className="space-y-2.5 font-serif text-xs leading-relaxed text-[#2C1810] sm:text-[13.5px]">
                            {postalActual.respuesta.split("\n").map(
                              (linea, idx) =>
                                linea.trim() && <p key={idx}>{linea}</p>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 flex items-end justify-between pt-2">
                          <div className="flex items-center gap-2.5">
                            <svg width="24" height="28" viewBox="0 0 24 28">
                              <circle cx="12" cy="20" r="6" fill="#ffffff" stroke="#94a3b8" />
                              <circle cx="12" cy="11" r="4.5" fill="#ffffff" stroke="#94a3b8" />
                              <rect x="8" y="4" width="8" height="3" fill="#1e293b" />
                              <polygon points="12,11 16,12 12,13" fill="#f97316" />
                            </svg>
                            <svg width="24" height="28" viewBox="0 0 24 28">
                              <polygon points="12,2 3,14 21,14" fill="#15803D" />
                              <polygon points="12,9 2,22 22,22" fill="#14532D" />
                              <rect x="10" y="22" width="4" height="5" fill="#78350f" />
                            </svg>
                            <svg width="24" height="28" viewBox="0 0 24 28">
                              <circle cx="12" cy="8" r="4.5" fill="#b45309" />
                              <rect x="7" y="12" width="10" height="10" rx="3" fill="#b45309" />
                              <circle cx="12" cy="15" r="1" fill="#FAF3E0" />
                              <circle cx="12" cy="19" r="1" fill="#FAF3E0" />
                            </svg>
                            <svg width="24" height="28" viewBox="0 0 24 28">
                              <path d="M9,5 L16,5 L16,22 L7,22 Q4,22 4,19 Q4,16 9,16 Z" fill="#B91C1C" />
                              <rect x="8" y="3" width="9" height="4" rx="1" fill="#ffffff" />
                            </svg>
                          </div>

                          <div
                            className={`flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-dashed text-center -rotate-6 ${obtenerBadgeSello(
                              postalActual.sello
                            )}`}
                          >
                            <span className="text-[7px] font-extrabold uppercase">SANTA CLAUS</span>
                            <span className="font-serif text-xs font-black">★ ★ ★</span>
                            <span className="text-[7px] font-extrabold uppercase">POLO NORTE</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#FBBF24]/50 bg-[#052e16]/55 p-6 text-center">
                      <span className="mb-2 text-3xl">🎅📜</span>
                      <p className="font-serif text-base font-bold text-[#FAF3E0]">
                        Tu postal sellada aparecerá aquí
                      </p>
                      <p className="mt-1 text-xs text-[#FEF3C7]/80">
                        Elige tu estampilla, sello de lacre y envía tu carta para guardarla en Cloud
                        Firestore o selecciona cualquiera en el Muro Público abajo.
                      </p>
                    </div>
                  )}

                  {/* Botones de acción de la Postal: Descargar PNG y Copiar texto */}
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDescargarPostalPng}
                        disabled={!postalActual || descargandoPng}
                        className="rounded-lg border border-[#FDE68A] bg-gradient-to-r from-[#FBBF24] to-[#D97706] px-3 py-1.5 font-extrabold text-[#451a03] shadow transition hover:brightness-110 disabled:opacity-40"
                      >
                        {descargandoPng ? "Generando PNG..." : "🖼️ Descargar Postal (PNG)"}
                      </button>
                      <button
                        type="button"
                        onClick={handleCopiarEnlacePostal}
                        disabled={!postalActual}
                        className="rounded-lg border border-[#FBBF24]/60 bg-[#052e16]/85 px-3 py-1.5 font-bold text-[#FEF3C7] transition hover:border-[#FBBF24] disabled:opacity-40"
                      >
                        {copiadoEnlace ? "✓ Copiada" : "📋 Copiar texto"}
                      </button>
                    </div>
                    <a href="#muro" className="font-bold text-[#FBBF24] hover:underline">
                      Ver muro público ↓
                    </a>
                  </div>
                </>
              ) : (
                <div className="flex max-h-[450px] flex-1 flex-col space-y-3 overflow-y-auto pr-1">
                  <form onSubmit={handleBuscarRastreo} className="flex gap-2">
                    <input
                      type="text"
                      value={busquedaCodigo}
                      onChange={(e) => setBusquedaCodigo(e.target.value)}
                      placeholder="Buscar por código (ARTICO-...) o nombre..."
                      className="flex-1 rounded-lg border border-[#FBBF24]/50 bg-[#FAF3E0] px-3 py-2 font-mono text-xs font-bold text-[#1E293B] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg border border-[#FBBF24] bg-[#B91C1C] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#991B1B]"
                    >
                      Buscar
                    </button>
                  </form>

                  {resultadoRastreo && (
                    <div className="rounded-xl border border-[#FBBF24]/60 bg-[#052e16]/85 p-3.5 text-xs">
                      <div className="flex items-center justify-between border-b border-[#FBBF24]/25 pb-1.5">
                        <span className="font-mono font-extrabold text-[#FBBF24]">
                          {resultadoRastreo.estampilla} {resultadoRastreo.codigoCorto}
                        </span>
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-bold text-emerald-300">
                          En Firestore
                        </span>
                      </div>
                      <p className="mt-1.5 font-bold text-[#FAF3E0]">
                        {resultadoRastreo.nombre} ({resultadoRastreo.ciudad})
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[#FEF3C7]/85">
                        {resultadoRastreo.respuesta}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setPostalActual(resultadoRastreo);
                          setPestanaActiva("postal");
                        }}
                        className="mt-2.5 rounded-lg bg-[#FBBF24] px-3 py-1 text-xs font-extrabold text-[#451a03]"
                      >
                        Abrir postal sellada
                      </button>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                        CARTAS RECIENTES EN CLOUD FIRESTORE
                      </p>
                      <button
                        type="button"
                        onClick={cargarCartasFirestore}
                        className="text-[11px] font-bold text-[#FBBF24] hover:underline"
                      >
                        Actualizar
                      </button>
                    </div>

                    {cargandoHistorial ? (
                      <p className="text-xs text-[#FEF3C7]/75">
                        Consultando el Libro Oficial de Santa...
                      </p>
                    ) : historialCartas.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#FBBF24]/40 bg-[#052e16]/50 p-4 text-center text-xs text-[#FEF3C7]/80">
                        Aún no hay cartas guardadas en Firestore. ¡Envía la primera!
                      </div>
                    ) : (
                      historialCartas.map((item) => (
                        <div
                          key={item.codigo}
                          onClick={() => {
                            setPostalActual(item);
                            setResultadoRastreo(item);
                            setPestanaActiva("postal");
                          }}
                          className="cursor-pointer rounded-lg border border-[#FBBF24]/30 bg-[#052e16]/70 p-2.5 text-xs transition hover:border-[#FBBF24]"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#FAF3E0]">
                              {item.estampilla} {item.nombre} • {item.ciudad}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-[#FBBF24]">
                              {item.codigoCorto}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[11px] text-[#FEF3C7]/80">
                            {item.respuesta}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* SECCIÓN 4: MURO PÚBLICO DE POSTALES DEL POLO NORTE */}
        <section id="muro" className="mt-12 scroll-mt-24">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[#FBBF24]/35 pb-4">
            <div>
              <span className="inline-block rounded-full border border-[#FBBF24]/50 bg-[#991B1B]/80 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                Libro Oficial en Cloud Firestore
              </span>
              <h2 className="mt-1.5 font-serif text-3xl font-extrabold text-[#FEF9C3]">
                ✨ Muro Público de Postales del Polo Norte
              </h2>
              <p className="mt-1 text-xs text-[#CBD5E1]">
                Haz clic en cualquier postal registrada para abrirla arriba en el Buzón Oficial y
                descargarla en PNG.
              </p>
            </div>

            <button
              type="button"
              onClick={cargarCartasFirestore}
              className="rounded-xl border border-[#FBBF24]/60 bg-[#06231e]/90 px-4 py-2 text-xs font-extrabold text-[#FDE68A] transition hover:border-[#FBBF24] hover:bg-[#14532D]"
            >
              🔄 Actualizar muro ({historialCartas.length})
            </button>
          </div>

          {cargandoHistorial ? (
            <div className="rounded-2xl border border-[#FBBF24]/30 bg-[#06231e]/75 p-8 text-center text-sm text-[#FEF3C7]">
              Cargando postales desde el archivo del Polo Norte...
            </div>
          ) : historialCartas.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#FBBF24]/40 bg-[#06231e]/75 p-8 text-center text-sm text-[#FEF3C7]">
              Aún no hay cartas en el muro. ¡Sé el primero en enviar la tuya!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {historialCartas.map((item) => (
                <article
                  key={item.codigo}
                  className="flex flex-col justify-between rounded-2xl border border-[#FBBF24]/50 bg-gradient-to-b from-[#FAF3E0] to-[#f3e7c9] p-4 text-[#2C1810] shadow-[0_14px_30px_rgba(0,0,0,0.45)] transition hover:-translate-y-1 hover:border-[#FBBF24]"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-dashed border-[#B91C1C]/35 pb-2.5">
                      <div>
                        <span className="font-mono text-[11px] font-extrabold text-[#991B1B]">
                          {item.codigoCorto}
                        </span>
                        <h3 className="font-serif text-base font-black text-[#1E293B]">
                          {item.nombre} <span className="font-normal text-[#64748B]">• {item.ciudad}</span>
                        </h3>
                      </div>
                      <span className="flex h-9 w-8 items-center justify-center rounded border border-dashed border-[#991B1B] bg-white text-base shadow-sm">
                        {item.estampilla}
                      </span>
                    </div>

                    {item.deseos.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {item.deseos.map((d, idx) => (
                          <span
                            key={idx}
                            className="rounded-full bg-[#15803D]/15 px-2 py-0.5 text-[10px] font-bold text-[#14532D]"
                          >
                            🎁 {d}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="mt-3 line-clamp-4 font-serif text-xs leading-relaxed text-[#2C1810]">
                      “{item.respuesta}”
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#B91C1C]/20 pt-2.5">
                    <span className="text-[10px] font-bold text-[#64748B]">
                      Conducta: {item.comportamiento}%
                    </span>
                    <a
                      href="#escritorio"
                      onClick={() => {
                        setPostalActual(item);
                        setResultadoRastreo(item);
                        setPestanaActiva("postal");
                      }}
                      className="rounded-lg bg-[#B91C1C] px-3 py-1 text-[11px] font-extrabold text-white transition hover:bg-[#991B1B]"
                    >
                      Abrir postal →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Asistente Flotante: Toby, el Elfo Ingeniero */}
      <div className="fixed right-3 bottom-9 z-30 flex items-end gap-2">
        {mostrarGloboToby && (
          <div className="relative mb-12 max-w-[215px] rounded-2xl border-2 border-[#15803D] bg-[#FAF3E0] p-3 text-xs text-[#1E293B] shadow-2xl">
            <button
              type="button"
              onClick={() => setMostrarGloboToby(false)}
              className="absolute top-1 right-2 font-bold text-[#991B1B]"
            >
              ×
            </button>
            <p className="font-extrabold text-[#14532D]">Toby, el Elfo Ingeniero</p>
            <p className="mt-1 leading-snug text-[#334155]">{CONSEJOS_TOBY[indiceConsejo]}</p>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setMostrarGloboToby(true);
            setIndiceConsejo((prev) => (prev + 1) % CONSEJOS_TOBY.length);
          }}
          title="Haz clic para hablar con Toby"
          style={{ animation: "elfBob 3s ease-in-out infinite" }}
          className="focus:outline-none"
        >
          <svg width="86" height="128" viewBox="0 0 90 135" fill="none">
            <polygon points="24,42 14,36 25,49" fill="#fde68a" />
            <polygon points="66,42 76,36 65,49" fill="#fde68a" />
            <circle cx="45" cy="42" r="18" fill="#fde68a" />
            <circle cx="36" cy="46" r="3" fill="#fca5a5" opacity="0.7" />
            <circle cx="54" cy="46" r="3" fill="#fca5a5" opacity="0.7" />
            <circle cx="39" cy="40" r="2.2" fill="#1e293b" />
            <circle cx="51" cy="40" r="2.2" fill="#1e293b" />
            <path d="M39,48 Q45,54 51,48" stroke="#991B1B" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M26,33 Q45,6 68,26 L62,34 L26,34 Z" fill="#15803D" />
            <rect x="25" y="30" width="40" height="6" rx="3" fill="#B91C1C" />
            <circle cx="70" cy="26" r="4.5" fill="#FBBF24" />
            <path d="M28,60 L62,60 L68,96 L22,96 Z" fill="#15803D" />
            <polygon points="34,60 45,68 56,60" fill="#B91C1C" />
            <rect x="25" y="78" width="40" height="6" fill="#1e293b" />
            <rect x="41" y="77" width="8" height="8" rx="1.5" stroke="#FBBF24" strokeWidth="2" />
            <rect x="31" y="96" width="10" height="22" fill="#B91C1C" />
            <rect x="49" y="96" width="10" height="22" fill="#B91C1C" />
            <path d="M27,118 L41,118 L41,126 L23,126 Q23,118 27,118 Z" fill="#14532D" />
            <path d="M49,118 L63,118 Q67,118 67,126 L49,126 Z" fill="#14532D" />
            <rect x="31" y="64" width="28" height="22" rx="3" fill="#B91C1C" stroke="#FBBF24" strokeWidth="1.5" />
            <line x1="45" y1="64" x2="45" y2="86" stroke="#FBBF24" strokeWidth="3.5" />
            <line x1="31" y1="75" x2="59" y2="75" stroke="#FBBF24" strokeWidth="3.5" />
          </svg>
        </button>
      </div>

      {/* Pie de Página */}
      <footer className="relative z-10 border-t border-[#FBBF24]/25 bg-[#051210]/90 px-4 py-3 text-center text-[11px] text-[#E2E8F0]/90 backdrop-blur-sm">
        Desarrollado por La Correspondencia de Santa | Autor: Victor Asencio Espino | Derechos reservados 2026
      </footer>
    </div>
  );
}