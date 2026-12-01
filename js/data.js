/* =====================================================================
   LA VILLA · MASIA DEL REY — datos del plan
   Todo lo que cambia (fechas, gente, habitaciones, estado) vive aquí.
   ===================================================================== */

const IMG = (id, w = 720) =>
  `https://a0.muscache.com/im/pictures/hosting/Hosting-1436251215643560052/original/${id}.jpeg?im_w=${w}`;

window.VILLA = {
  nombre: "La Villa",
  sub: "Masia del Rey",
  lugar: "Les Coves de Vinromà · La Salzadella, Castelló",
  coords: { lat: 40.3900416, lng: 0.1349716 },
  airbnb: "https://www.airbnb.es/rooms/1436251215643560052",

  // Fechas: pon "YYYY-MM-DD" cuando estén cerradas y aparece la cuenta atrás.
  fechas: { inicio: null, fin: null },

  grupo: { min: 30, max: 38 },

  datos: [
    { n: "250.000", u: "m²", t: "de finca privada y vallada, sin vecinos" },
    { n: "6", u: "hab.", t: "con 2 camas de 150 y sofá cama cada una" },
    { n: "8", u: "baños", t: "uno dentro de cada habitación" },
    { n: "36", u: "camas", t: "contando los sofás cama" },
  ],

  // El "cartel": lo que trae la casa, en orden de importancia.
  cartel: [
    { t: "Piscina infinita", nivel: 1 },
    { t: "Pádel", nivel: 1 },
    { t: "Fútbol 7 de césped", nivel: 1 },
    { t: "Barbacoa junto a la piscina", nivel: 2 },
    { t: "Billar", nivel: 2 },
    { t: "Futbolín", nivel: 2 },
    { t: "Terrazas con vistas", nivel: 3 },
    { t: "Porche cubierto", nivel: 3 },
    { t: "Cocina completa", nivel: 3 },
    { t: "Wifi", nivel: 3 },
    { t: "Parking dentro de la finca", nivel: 3 },
  ],

  // Galería, de mejor a peor. cat: ext | int | hab | dep
  fotos: [
    { id: "8b4ecf12-c2ee-4fe1-85fd-aca67e856ef6", cat: "ext", t: "La piscina infinita frente a la masía" },
    { id: "825b58d4-b2c1-42f7-98b3-56d6824e99ca", cat: "ext", t: "Piscina con rocas y vistas al valle" },
    { id: "ee509ccf-831b-4cbe-8168-60d571d706e8", cat: "ext", t: "Césped y tumbonas" },
    { id: "a362e40b-6c78-47e0-9487-24d499d6f222", cat: "ext", t: "La masía y la terraza principal" },
    { id: "a22f75dc-3f30-47af-97c2-de63d96c2b4e", cat: "ext", t: "Mesa bajo el olivo" },
    { id: "5d95cdf4-c2e1-4e22-8e31-d3cb7043d27c", cat: "int", t: "Gran salón con futbolín" },
    { id: "3afdc79a-9c50-4e06-b0ce-7cd5b9fcf947", cat: "ext", t: "Puffs junto a la piscina" },
    { id: "6932db69-2c1c-47aa-a0c3-69e508f93574", cat: "ext", t: "Vistas desde la terraza" },
    { id: "f3068246-88a1-45e3-8895-b40905c30e8e", cat: "int", t: "Comedor con billar" },
    { id: "290a618e-5b0a-4ed3-9880-10d910a8b2f8", cat: "dep", t: "Campo de fútbol 7" },
    { id: "9a0de32d-6548-4845-86c5-e2e7034adea2", cat: "dep", t: "Pista de pádel" },
    { id: "062e0d9d-9444-4e17-a995-1274d025ae84", cat: "ext", t: "Porche con mesas" },
    { id: "c6ba5e07-7a5b-4c74-ae6a-1a606591ed9b", cat: "int", t: "Salón de piedra" },
    { id: "3c004db2-65e2-436c-81da-9d8926d11e0f", cat: "int", t: "Comedor" },
    { id: "f3a39791-4363-4884-9938-f1c23bb8f1ae", cat: "int", t: "Sofá XXL del gran salón" },
    { id: "212823ce-1d27-41d9-91bd-ce09ed047cdb", cat: "int", t: "Cocina" },
    { id: "7261ad36-926a-4978-a67b-0abe93d7088e", cat: "hab", t: "Dormitorio 4" },
    { id: "08e6c8ae-1cd7-437d-9c3c-a21954c28399", cat: "hab", t: "Dormitorio 2" },
    { id: "7a9c7a8e-7a9b-4b19-826a-8b0c9851b27e", cat: "hab", t: "Dormitorio 5" },
    { id: "868bcfcd-55ff-4550-8b7f-114b355c35c9", cat: "hab", t: "Dormitorio 3" },
    { id: "3d11d9a4-7ae6-4328-a940-d79767d20a60", cat: "hab", t: "Dormitorio 6" },
    { id: "68efebb3-9fcd-492b-b2b5-81129ea00136", cat: "hab", t: "Dormitorio 1" },
    { id: "1f3cadad-df70-484b-9f85-8d686ace0e05", cat: "ext", t: "Porche de la nave" },
    { id: "82cc8815-ba66-40a3-a2d3-f931c49f50ba", cat: "ext", t: "Los montes de alrededor" },
    { id: "6f2ae339-2119-455f-8428-781c8f1fc768", cat: "ext", t: "La playa de la piscina" },
    { id: "ffc67724-52dc-466d-96ab-33c984ad528b", cat: "dep", t: "Campo de fútbol, otra vista" },
    { id: "4e5942e8-93ac-437e-a256-8f8277f867fe", cat: "dep", t: "Pádel, otra vista" },
    { id: "e899af90-7153-4447-bdc3-9c72e0b811ce", cat: "int", t: "Uno de los baños" },
  ],

  // Habitaciones. people: nombres asignados (máx. 6 por habitación).
  // planta: "baja" | "alta" (estimado a partir de las fotos)
  habitaciones: [
    { id: "d1", nombre: "Dormitorio 1", planta: "baja", foto: "68efebb3-9fcd-492b-b2b5-81129ea00136", people: [] },
    { id: "d2", nombre: "Dormitorio 2", planta: "baja", foto: "08e6c8ae-1cd7-437d-9c3c-a21954c28399", people: [] },
    { id: "d3", nombre: "Dormitorio 3", planta: "alta", foto: "868bcfcd-55ff-4550-8b7f-114b355c35c9", people: [] },
    { id: "d4", nombre: "Dormitorio 4", planta: "alta", foto: "7261ad36-926a-4978-a67b-0abe93d7088e", people: [] },
    { id: "d5", nombre: "Dormitorio 5", planta: "alta", foto: "7a9c7a8e-7a9b-4b19-826a-8b0c9851b27e", people: [] },
    { id: "d6", nombre: "Dormitorio 6", planta: "alta", foto: "3d11d9a4-7ae6-4328-a940-d79767d20a60", people: [] },
  ],
  // Plazas extra si sois más de 36 (colchones, sofás del gran salón…)
  extras: { plazas: 2, donde: "sofá XXL del gran salón", people: [] },

  // Estado del plan. estado: "ok" | "pendiente" | "en-curso"
  estado: [
    { t: "Casa elegida", d: "Masia del Rey, villa entera", estado: "ok" },
    { t: "Fechas", d: "Por cerrar entre todos", estado: "pendiente" },
    { t: "Lista de gente", d: "Entre 30 y 38 personas", estado: "en-curso" },
    { t: "Reparto de habitaciones", d: "6 personas por habitación", estado: "pendiente" },
    { t: "Pagos", d: "Precio por persona por calcular", estado: "pendiente" },
    { t: "Coches y transporte", d: "Quién lleva a quién", estado: "pendiente" },
  ],

  // Música: solo estas canciones, en este orden. bpm/offset sirven para que los pads vayan a tempo.
  playlist: [
    { type: "file", titulo: "Heute Nacht", artista: "Kiki Solvej", src: "music/heute-nacht.mp3", bpm: 142.01, offset: 0.158 },
    { type: "file", titulo: "Tekk Стиль 175", artista: "Russian Village Boys", src: "music/tekk-stil-175.mp3", bpm: 174.85, offset: 0.101 },
    { type: "file", titulo: "Werewolf Disco Club", artista: "I Hate Models", src: "music/werewolf-disco-club.mp3", bpm: 145.99, offset: 0.119 },
    { type: "file", titulo: "Europaträume", artista: "Brutalismus 3000", src: "music/europatraume.mp3", bpm: 167.22, offset: 0.015 },
  ],
};

window.IMG = IMG;
