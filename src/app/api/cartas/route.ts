import { NextResponse } from "next/server";
import { getFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const db = getFirestore();
        const snapshot = await db
            .collection("cartas")
            .orderBy("createdAt", "desc")
            .limit(20)
            .get();

        const cartas = snapshot.docs.map((doc) => {
            const data = doc.data();
            return {
                id: doc.id,
                codigo: data.codigo || `ARTICO-${doc.id.slice(0, 4).toUpperCase()}`,
                nombre: data.nombre || "Anónimo",
                ciudad: data.ciudad || "",
                deseos: Array.isArray(data.deseos) ? data.deseos : [],
                comportamiento:
                    typeof data.comportamiento === "number" ? data.comportamiento : 90,
                sello: typeof data.sello === "string" ? data.sello : "rojo",
                estampilla: typeof data.estampilla === "string" ? data.estampilla : "⭐",
                carta: data.carta || "",
                respuesta: data.respuesta || "",
                createdAt: data.createdAt?.toDate
                    ? data.createdAt.toDate().toISOString()
                    : null,
            };
        });

        return NextResponse.json({ cartas });
    } catch (error) {
        console.error("Error leyendo cartas recientes:", error);
        return NextResponse.json(
            { error: "No pudimos abrir el buzón de cartas recientes." },
            { status: 500 }
        );
    }
}