export const MAX_CARTA_LENGTH = 500;
const MAX_STORED_LETTERS = 50;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro extends CartaInput {
  id: string;
  respuesta: string;
  fecha: string;
}

type PlantillaRespuesta = (datos: CartaInput) => string;

const PLANTILLAS: PlantillaRespuesta[] = [
  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Querido/a ${nombre}, muchas gracias por escribirme desde ${ciudad}. Tu carta llegó esta mañana al taller entre risas y aroma a galletas de jengibre. Los elfos ya están revisando cada detalle en sus mesas de trabajo mientras Rodolfo pule su nariz brillante para iluminar el camino hacia ${ciudad}. ¡Sigue manteniendo ese espíritu tan bonito! Con todo mi cariño, Santa Claus.`,

  ({ nombre, ciudad }) =>
    `¡Saludos nevados hasta ${ciudad}, ${nombre}! Qué alegría tan grande recibir tu carta en el Polo Norte. Gracias por tomarte el tiempo de compartir tus deseos conmigo. Ahora mismo los elfos están preparando el trineo y cargando los sacos mágicos para nuestra gran noche. Rodolfo y el resto de los renos ya practican su vuelo sobre las nubes pensando en visitar ${ciudad}. ¡Feliz Navidad! Con afecto, Santa.`,

  ({ nombre, ciudad }) =>
    `¡Ho, ho, ho! Mi estimado/a ${nombre}, tu carta desde ${ciudad} me sacó una enorme sonrisa junto a la chimenea. Te agradezco de corazón tus palabras y tu ilusión. Aquí en el Polo Norte, los elfos cantan villancicos mientras ajustan las campanillas del trineo, y Rodolfo lidera con entusiasmo los ensayos nocturnos. ¡Muy pronto pasaremos por los cielos de ${ciudad}! Un abrazo invernal, Santa Claus.`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre} en ${ciudad}, ¡muchas gracias por tu maravillosa carta! Uno de mis elfos mensajeros la trajo volando directo a mi escritorio y la leí con una taza de chocolate caliente. El trineo ya está casi listo, los juguetes brillan en el taller y Rodolfo está más que preparado para guiar nuestro viaje rumbo a ${ciudad}. Nunca dejes de creer en la magia de estas fiestas. Con cariño, Santa.`,

  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! ¡Qué hermoso mensaje me enviaste desde ${ciudad}, ${nombre}! Gracias por acordarte de mí y de todo el equipo del Polo Norte. Los elfos han trabajado con muchísima dedicación envolviendo sueños y buenos deseos, y Rodolfo ya tiene la ruta marcada en nuestro mapa estelar para que el trineo sobrevuele ${ciudad} en Nochebuena. ¡Te mando un abrazo enorme! Sinceramente, Santa Claus.`,
];

/**
 * Genera una respuesta cálida y festiva de Santa Claus usando plantillas locales.
 * Diseñada para poder reemplazarse fácilmente en el futuro por una llamada a un modelo de IA.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const semilla = nombre.length + ciudad.length + carta.length;
  const indice = (semilla + Math.floor(Math.random() * PLANTILLAS.length)) % PLANTILLAS.length;
  return PLANTILLAS[indice]({ nombre, ciudad, carta });
}

const globalStore = globalThis as typeof globalThis & {
  __santaCartasRecientes?: CartaRegistro[];
};

function getStore(): CartaRegistro[] {
  if (!globalStore.__santaCartasRecientes) {
    globalStore.__santaCartasRecientes = [];
  }
  return globalStore.__santaCartasRecientes;
}

export function guardarCarta(input: CartaInput): CartaRegistro {
  const respuesta = generarRespuesta(input);
  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta,
    fecha: new Date().toISOString(),
  };

  const store = getStore();
  store.unshift(registro);
  if (store.length > MAX_STORED_LETTERS) {
    store.length = MAX_STORED_LETTERS;
  }

  return registro;
}

export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getStore()];
}
