/* Banco de contenido. Añade nuevos objetos a cada categoría con la misma estructura. */
(function () {
  const q = (id, category, type, prompt, correctAnswers, extra = {}) => ({
    id,
    category,
    type,
    prompt,
    correctAnswers: Array.isArray(correctAnswers) ? correctAnswers : [correctAnswers],
    explanation: extra.explanation || `Respuesta: ${Array.isArray(correctAnswers) ? correctAnswers[0] : correctAnswers}`,
    teacherNote: extra.teacherNote || "Acepta una respuesta equivalente si es gramaticalmente correcta.",
    reward: extra.reward ?? 1,
    difficulty: extra.difficulty || 1,
    ...extra
  });

  const conjugationRows = [
    ["yo", "tener", "tengo", ["tengo", "teno", "tiene", "tenho"]],
    ["tú", "hacer", "haces", ["haces", "hace", "hagas", "faz"]],
    ["ella", "querer", "quiere", ["quiere", "quero", "queres", "quiera"]],
    ["nosotros", "vivir", "vivimos", ["vivimos", "vivemos", "viven", "vivéis"]],
    ["ellos", "ir", "van", ["van", "vais", "voy", "vão"]],
    ["yo", "poner", "pongo", ["pongo", "pono", "pone", "ponho"]],
    ["tú", "venir", "vienes", ["vienes", "venes", "viene", "venís"]],
    ["él", "poder", "puede", ["puede", "pode", "puedo", "podi"]],
    ["nosotros", "estar", "estamos", ["estamos", "somos", "estou", "están"]],
    ["yo", "conocer", "conozco", ["conozco", "conoco", "conoce", "conheço"]],
    ["ellas", "pedir", "piden", ["piden", "peden", "pedem", "pide"]],
    ["usted", "decir", "dice", ["dice", "dices", "diz", "dece"]],
    ["yo", "salir", "salgo", ["salgo", "salo", "sale", "saio"]],
    ["ustedes", "ser", "son", ["son", "sois", "são", "están"]],
    ["yo", "ir", "voy", ["voy", "vou", "va", "voyo"]],
    ["yo", "ser", "soy", ["soy", "sou", "estoy", "seo"]],
    ["yo", "estar", "estoy", ["estoy", "estou", "soy", "esto"]],
    ["yo", "querer", "quiero", ["quiero", "quero", "quiro", "quiere"]],
    ["yo", "poder", "puedo", ["puedo", "posso", "podo", "puede"]],
    ["nosotros", "hacer", "hacemos", ["hacemos", "hazemos", "hacen", "fazemos"]],
    ["ella", "tener", "tiene", ["tiene", "tene", "tengo", "tem"]],
    ["vosotros", "comer", "coméis", ["coméis", "comemos", "comen", "comeis"]],
    ["ellos", "dormir", "duermen", ["duermen", "dormen", "duermes", "dormem"]],
    ["tú", "jugar", "juegas", ["juegas", "jogas", "juega", "jugáis"]],
    ["ella", "empezar", "empieza", ["empieza", "empeza", "empiezo", "comienza"]],
    ["nosotros", "poder", "podemos", ["podemos", "puedemos", "pueden", "pudemos"]],
    ["yo", "traer", "traigo", ["traigo", "trao", "trae", "trago"]],
    ["tú", "saber", "sabes", ["sabes", "sabe", "sepas", "sais"]],
    ["yo", "dar", "doy", ["doy", "dou", "da", "dio"]],
    ["ella", "oír", "oye", ["oye", "oe", "oigo", "ouve"]],
    ["nosotros", "leer", "leemos", ["leemos", "lemos", "leen", "leímos"]],
    ["ellos", "cerrar", "cierran", ["cierran", "cerran", "fecham", "cierra"]],
    ["yo", "ver", "veo", ["veo", "vo", "ve", "véo"]],
    ["tú", "conducir", "conduces", ["conduces", "conduzes", "conduce", "conduzcas"]],
    ["ella", "escribir", "escribe", ["escribe", "escribi", "escreve", "escriba"]]
  ];

  const CONJUGA = conjugationRows.map((row, index) => q(
    `conjuga-${index + 1}`,
    "CONJUGA",
    index % 4 === 0 ? "multiple" : "fill",
    `Completa: <strong>${row[0]}</strong> ___ <small>(${row[1]}, presente)</small>`,
    row[2],
    {
      options: index % 4 === 0 ? row[3] : undefined,
      explanation: `${row[0]} + ${row[1]} → <strong>${row[2]}</strong>.`,
      teacherNote: index < 20 ? "Atención a la interferencia con el portugués." : "Comprueba la terminación y el cambio en la raíz.",
      difficulty: index < 14 ? 1 : index < 27 ? 2 : 3
    }
  ));

  const hayRows = [
    ["En mi barrio ___ una farmacia.", "hay"],
    ["Mi casa ___ dos habitaciones.", "tiene"],
    ["La ciudad ___ muchos parques.", "tiene"],
    ["En la ciudad ___ muchos parques.", "hay"],
    ["En la mesa ___ un libro.", "hay"],
    ["Mi hermano ___ un libro.", "tiene"],
    ["En la clase ___ ocho estudiantes.", "hay"],
    ["La escuela ___ una biblioteca grande.", "tiene"],
    ["¿___ un supermercado cerca?", "hay"],
    ["Marina ___ un perro pequeño.", "tiene"],
    ["En este café no ___ wifi.", "hay"],
    ["Buenos Aires ___ muchos teatros.", "tiene"],
    ["En mi mochila ___ tres cuadernos.", "hay"],
    ["El hotel ___ piscina.", "tiene"],
    ["¿Cuántas ventanas ___ en la sala?", "hay"]
  ];
  const HAY = hayRows.map((row, index) => q(`hay-${index + 1}`, "HAY", "multiple", row[0], row[1], {
    options: index % 3 === 0 ? ["hay", "tiene", "está", "es"] : ["hay", "tiene"],
    explanation: row[1] === "hay"
      ? "Usamos <strong>hay</strong> para decir que algo existe o está presente."
      : "Usamos <strong>tiene</strong> porque el sujeto posee esa cosa o característica.",
    difficulty: index < 8 ? 1 : 2
  }));

  const routineRows = [
    ["Yo / levantarse / a las siete", "Me levanto a las siete."],
    ["Ana / ducharse / por la mañana", "Ana se ducha por la mañana."],
    ["Nosotros / acostarse / tarde", "Nos acostamos tarde."],
    ["Tú / despertarse / temprano", "Te despiertas temprano."],
    ["Ellos / lavarse los dientes", "Ellos se lavan los dientes."],
    ["Yo / vestirse / rápido", "Me visto rápido."],
    ["Vosotras / peinarse / antes de salir", "Os peináis antes de salir."],
    ["Mi padre / afeitarse / cada día", "Mi padre se afeita cada día."],
    ["Nosotros / despertarse / a las ocho", "Nos despertamos a las ocho."],
    ["Usted / sentarse / aquí", "Usted se sienta aquí."],
    ["Los niños / dormirse / a las nueve", "Los niños se duermen a las nueve."],
    ["Yo / llamarse / Paula", "Me llamo Paula."],
    ["Tú / ponerse / la chaqueta", "Te pones la chaqueta."],
    ["Ella / maquillarse / poco", "Ella se maquilla poco."],
    ["Nosotras / prepararse / para la clase", "Nos preparamos para la clase."]
  ];
  const RUTINA = routineRows.map((row, index) => {
    const type = index === 0 || index === 3 || index === 10 ? "wordOrder" : "fill";
    return q(`rutina-${index + 1}`, "RUTINA", type, `Forma una frase: <strong>${row[0]}</strong>`, row[1], {
      words: type === "wordOrder" ? row[1].replace(/[.]/g, "").split(" ") : undefined,
      explanation: `Posible respuesta: <strong>${row[1]}</strong> Recuerda el pronombre reflexivo.`,
      difficulty: index < 6 ? 1 : index < 12 ? 2 : 3
    });
  });

  const timeRows = [
    ["1:00", "Es la una."],
    ["2:00", "Son las dos."],
    ["8:15", "Son las ocho y cuarto."],
    ["10:30", "Son las diez y media."],
    ["9:45", "Son las diez menos cuarto."],
    ["3:10", "Son las tres y diez."],
    ["6:50", "Son las siete menos diez."],
    ["12:30", "Son las doce y media."],
    ["1:15", "Es la una y cuarto."],
    ["4:40", "Son las cinco menos veinte."],
    ["7:05", "Son las siete y cinco."],
    ["11:55", "Son las doce menos cinco."]
  ];
  const HORA = timeRows.map((row, index) => q(`hora-${index + 1}`, "HORA", index % 3 === 0 ? "multiple" : "fill", `¿Qué hora es? <strong>${row[0]}</strong>`, row[1], {
    options: index % 3 === 0 ? [row[1], `Son la ${row[0]}.`, `Es las ${row[0]}.`] : undefined,
    correctAnswers: [row[1]],
    explanation: `Decimos: <strong>${row[1]}</strong>`,
    teacherNote: "Acepta una variante equivalente con minutos, por ejemplo «nueve cuarenta y cinco».",
    difficulty: index < 4 ? 1 : index < 9 ? 2 : 3
  }));

  const mundoRows = [
    ["Ana / Brasil", "Ana es brasileña."],
    ["Pedro / Argentina", "Pedro es argentino."],
    ["Julia y Marta / México", "Julia y Marta son mexicanas."],
    ["Nosotros / España", "Somos españoles."],
    ["Ella / Japón", "Ella es japonesa."],
    ["Marco / Italia", "Marco es italiano."],
    ["Laura / Colombia", "Laura es colombiana."],
    ["Ellos / Francia", "Ellos son franceses."],
    ["Marta / Alemania", "Marta es alemana."],
    ["Nosotras / Perú", "Somos peruanas."],
    ["João y Rui / Portugal", "João y Rui son portugueses."],
    ["Emma / Canadá", "Emma es canadiense."]
  ];
  const MUNDO = mundoRows.map((row, index) => q(`mundo-${index + 1}`, "MUNDO", index === 7 ? "matching" : index % 3 === 0 ? "multiple" : "fill", `Di la nacionalidad: <strong>${row[0]}</strong>`, row[1], {
    options: index % 3 === 0 && index !== 7
      ? [row[1], row[1].replace(/a\.$/, "o."), row[1].replace(/es\.$/, "as."), "No sé"].filter((value, position, values) => values.indexOf(value) === position)
      : undefined,
    pairs: index === 7 ? [
      ["Francia", "francés / francesa"], ["Brasil", "brasileño / brasileña"], ["Japón", "japonés / japonesa"]
    ] : undefined,
    explanation: `<strong>${row[1]}</strong> Las nacionalidades se escriben con minúscula.`,
    difficulty: index < 5 ? 1 : 2
  }));

  const perfectRows = [
    ["yo / hacer", "he hecho"], ["tú / ver", "has visto"], ["ella / abrir", "ha abierto"],
    ["nosotros / volver", "hemos vuelto"], ["ellos / escribir", "han escrito"], ["yo / poner", "he puesto"],
    ["usted / decir", "ha dicho"], ["ellas / romper", "han roto"], ["nosotras / resolver", "hemos resuelto"],
    ["tú / morir", "has muerto"], ["yo / ya / hacer la tarea", "Ya he hecho la tarea."],
    ["nosotros / todavía no / comer", "Todavía no hemos comido."],
    ["ella / aún no / llegar", "Ella aún no ha llegado."], ["ellos / ya / ver la película", "Ellos ya han visto la película."],
    ["yo / nunca / estar en Chile", "Nunca he estado en Chile."], ["¿tú / alguna vez / probar mate?", "¿Has probado mate alguna vez?"],
    ["Marta / esta mañana / escribir dos correos", "Marta ha escrito dos correos esta mañana."],
    ["nosotros / hoy / volver temprano", "Hoy hemos vuelto temprano."]
  ];
  const PERFECTO = perfectRows.map((row, index) => {
    let type = index % 4 === 0 ? "multiple" : index === 8 ? "matching" : index >= 10 && index % 2 === 0 ? "wordOrder" : "fill";
    const pairs = type === "matching" ? [["hacer", "hecho"], ["ver", "visto"], ["escribir", "escrito"], ["volver", "vuelto"]] : undefined;
    const answer = row[1];
    return q(`perfecto-${index + 1}`, "PERFECTO", type, `Forma el pretérito perfecto: <strong>${row[0]}</strong>`, answer, {
      options: type === "multiple" ? [answer, answer.replace(/hecho|visto|escrito|puesto/, "hacido"), answer.replace(/he |ha |han /, "")] : undefined,
      words: type === "wordOrder" ? answer.replace(/[.¿?]/g, "").split(" ") : undefined,
      pairs,
      explanation: `Respuesta: <strong>${answer}</strong>`,
      teacherNote: "Comprueba el auxiliar haber y el participio; ya suele afirmar y todavía/aún no indican algo pendiente.",
      difficulty: index < 6 ? 1 : index < 12 ? 2 : 3
    });
  });

  const objectRows = [
    ["Compro el pan.", ["Lo compro."]],
    ["Veo a María.", ["La veo."]],
    ["Leo los mensajes.", ["Los leo."]],
    ["Tengo las llaves.", ["Las tengo."]],
    ["Voy a comprar la camisa.", ["La voy a comprar.", "Voy a comprarla."]],
    ["Quiero ver el museo.", ["Lo quiero ver.", "Quiero verlo."]],
    ["Ana prepara las empanadas.", ["Ana las prepara."]],
    ["Necesitamos los libros.", ["Los necesitamos."]],
    ["¿Conoces a Pedro?", ["¿Lo conoces?", "Lo conoces."]],
    ["Ellos limpian la casa.", ["Ellos la limpian.", "La limpian."]],
    ["Voy a llamar a mis padres.", ["Los voy a llamar.", "Voy a llamarlos."]],
    ["Ella puede abrir la ventana.", ["Ella la puede abrir.", "Ella puede abrirla.", "La puede abrir.", "Puede abrirla."]]
  ];
  const OBJETO = objectRows.map((row, index) => q(`objeto-${index + 1}`, "OBJETO", index % 4 === 2 ? "wordOrder" : "transformation", `Sustituye el objeto directo: <strong>${row[0]}</strong>`, row[1], {
    words: index % 4 === 2 ? row[1][0].replace(/[.¿?]/g, "").split(" ") : undefined,
    explanation: `Posible respuesta: <strong>${row[1].join(" / ")}</strong>`,
    teacherNote: "El pronombre va antes del verbo conjugado o unido al infinitivo.",
    difficulty: index < 4 ? 1 : index < 9 ? 2 : 3
  }));

  const placeRows = [
    ["El gato está ___ de la mesa.", "debajo"],
    ["La farmacia está ___ del banco.", "al lado"],
    ["El libro está ___ de la mochila.", "dentro"],
    ["La escuela está ___ de mi casa.", "cerca"],
    ["El avión está ___ de las nubes.", "encima"],
    ["El coche está ___ de la casa.", "delante"],
    ["El jardín está ___ de la casa.", "detrás"],
    ["Brasil está ___ de España.", "lejos"]
  ];
  const LUGAR = placeRows.map((row, index) => q(`lugar-${index + 1}`, "LUGAR", "multiple", row[0], row[1], {
    options: [row[1], "encima", "lejos", "dentro"].filter((value, pos, arr) => arr.indexOf(value) === pos),
    explanation: `La palabra adecuada es <strong>${row[1]}</strong>.`,
    difficulty: index < 4 ? 1 : 2
  }));

  const eventSpecs = [
    ["Ladrón amable", "Conjuga en presente: yo + tener. Si aciertas, roba una estrella.", "tengo", "steal", "fill"],
    ["Escudo de plastilina", "Di una frase con «hay». Si es correcta, recibes un escudo.", "Hay una mesa en la clase.", "shield", "oral"],
    ["Ayuda de compañero", "Pide ayuda a otra persona y construid una frase con «nosotros».", "Respuesta oral correcta.", "star", "oral"],
    ["Cambio de camino", "Escribe la hora 8:15 con palabras. Después cambia de posición.", "Son las ocho y cuarto.", "swapPosition", "fill"],
    ["Estrella escondida", "Di una frase completa con «hay».", "Hay un libro en la mesa.", "star", "oral"],
    ["Reto relámpago", "Conjuga: ir (yo), hacer (yo), poder (yo). Separa con comas.", "voy, hago, puedo", "star", "fill"],
    ["Vuelta extra", "Di tu rutina de la mañana con un verbo reflexivo.", "Me levanto / me ducho…", "extraTurn", "oral"],
    ["Mini jefe", "Usa un verbo irregular y «lo/la» en una frase.", "La quiero comprar / Lo puedo hacer.", "doubleStar", "oral"],
    ["Trampolín blando", "Di una nacionalidad y avanza tres casillas.", "Soy brasileño/a.", "forward3", "oral"],
    ["Trueque estelar", "Di una frase con «ya he…» y podrás intercambiar tus estrellas.", "Ya he hecho la tarea.", "swapStars", "oral"],
    ["Nube pegajosa", "Di «todavía no he…» con un participio correcto. Si fallas, pierdes una estrella.", "Todavía no he comido.", "riskStar", "oral"],
    ["Taller de reparación", "Corrige: «Yo tenho dos hermanos».", "Yo tengo dos hermanos.", "shield", "transformation"]
  ];
  const EVENTO = eventSpecs.map((row, index) => q(`evento-${index + 1}`, "EVENTO", row[4], row[1], row[2], {
    title: row[0], effect: row[3], reward: row[3] === "doubleStar" ? 2 : 1,
    explanation: `Posible respuesta: <strong>${row[2]}</strong>`,
    teacherNote: "Marca Correcto para aplicar el efecto de la carta.",
    difficulty: index % 3 + 1
  }));

  const duelSpecs = [
    ["Conjuga «tener» con yo, tú y ella.", "tengo, tienes, tiene"],
    ["¿Quién dice primero una frase correcta con «hay»?", "Hay + objeto/lugar"],
    ["Transforma: «Compro las flores». ", "Las compro."],
    ["Di la hora de dos maneras: 9:45.", "Son las diez menos cuarto / son las nueve y cuarenta y cinco."],
    ["Forma el perfecto de hacer, ver y escribir.", "hecho, visto, escrito"],
    ["Nombra tres países y sus nacionalidades.", "Respuesta oral con concordancia correcta."],
    ["Describe tu mañana con dos verbos reflexivos.", "Me levanto…, me ducho…"],
    ["Corrige: «En mi casa tiene tres habitaciones». ", "Mi casa tiene tres habitaciones / En mi casa hay tres habitaciones."]
  ];
  const DUELO = duelSpecs.map((row, index) => q(`duelo-${index + 1}`, "DUELO", "duel", row[0], row[1], {
    title: "Duelo de palabras", explanation: `Respuesta esperada: <strong>${row[1]}</strong>`, reward: 1, difficulty: index < 3 ? 1 : index < 6 ? 2 : 3
  }));

  const bossSpecs = [
    ["Di qué has hecho hoy usando «ya», un participio irregular y un pronombre directo.", "Ya lo he hecho / Ya la he visto…"],
    ["Describe una ciudad: usa «hay», «tiene» y un adverbio de lugar.", "En la ciudad hay… La ciudad tiene… Está cerca…"],
    ["Cuenta tu rutina con tres verbos: uno reflexivo, uno irregular y una hora.", "Me levanto a…, hago…, voy…"],
    ["Corrige todo: «Yo sou brasilero y ainda no fazido la tarea». ", "Soy brasileño/a y todavía no he hecho la tarea."],
    ["Transforma y amplía: «Ana compra el libro» con pronombre y pretérito perfecto.", "Ana lo ha comprado."],
    ["Misión final: usa «tener», «hay», una nacionalidad y «ya he» en cuatro frases breves.", "Cuatro frases gramaticalmente correctas."]
  ];
  const JEFE = bossSpecs.map((row, index) => q(`jefe-${index + 1}`, "JEFE", "boss", row[0], row[1], {
    title: "Desafío del jefe", explanation: `Posible respuesta: <strong>${row[1]}</strong>`, teacherNote: "Valora la comunicación; acepta pequeñas variaciones que mantengan las estructuras pedidas.", reward: index > 3 ? 2 : 1, difficulty: 3
  }));

  const board = [
    "INICIO", "CONJUGA", "RUTINA", "HORA", "CONJUGA", "HAY", "CONJUGA", "MUNDO", "EVENTO",
    "PERFECTO", "CONJUGA", "HORA", "CONJUGA", "OBJETO", "RUTINA", "CONJUGA", "DUELO", "HAY",
    "CONJUGA", "PERFECTO", "RUTINA", "MUNDO", "CONJUGA", "LUGAR", "HAY", "CONJUGA", "ROBO",
    "PERFECTO", "CONJUGA", "HORA", "RUTINA", "OBJETO", "CONJUGA", "EVENTO", "CONJUGA", "JEFE"
  ];

  const categories = {
    INICIO: { label: "INICIO", icon: "🏠", color: "#f5cc68", bank: "CONJUGA" },
    CONJUGA: { label: "CONJUGA", icon: "💬", color: "#ef9b70", bank: "CONJUGA" },
    HAY: { label: "HAY / TIENE", icon: "🏡", color: "#74b9a0", bank: "HAY" },
    RUTINA: { label: "RUTINA", icon: "⏰", color: "#72aee0", bank: "RUTINA" },
    HORA: { label: "LA HORA", icon: "🕐", color: "#f2c45b", bank: "HORA" },
    MUNDO: { label: "MUNDO", icon: "🌎", color: "#82c880", bank: "MUNDO" },
    PERFECTO: { label: "PERFECTO", icon: "✨", color: "#b58ad0", bank: "PERFECTO" },
    OBJETO: { label: "LO / LA", icon: "🎯", color: "#df83a5", bank: "OBJETO" },
    LUGAR: { label: "LUGAR", icon: "📍", color: "#6fbfc2", bank: "LUGAR" },
    EVENTO: { label: "EVENTO", icon: "🎁", color: "#efb84c", bank: "EVENTO" },
    DUELO: { label: "DUELO", icon: "⚔️", color: "#ed796f", bank: "DUELO" },
    ROBO: { label: "ROBO", icon: "🪄", color: "#9b86d2", bank: "CONJUGA" },
    JEFE: { label: "JEFE", icon: "👑", color: "#e96363", bank: "JEFE" }
  };

  window.GAME_DATA = {
    board,
    categories,
    challenges: { CONJUGA, HAY, RUTINA, HORA, MUNDO, PERFECTO, OBJETO, LUGAR, EVENTO, DUELO, JEFE }
  };
})();
