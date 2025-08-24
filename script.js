import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

    // --- CONFIGURACIÓN INICIAL ---
    const sceneContainer = document.getElementById('scene-container');
    const canvas = document.getElementById('bg');
    const welcomeScreen = document.getElementById('welcome-screen');
    const nameInput = document.getElementById('name-input');
    const startBtn = document.getElementById('start-btn');
    const fullscreenBtn = document.getElementById('fullscreen-btn');
    const characterSelectionScreen = document.getElementById('character-selection');
    const loadingScreen = document.getElementById('loading-screen');
    const chatContainer = document.getElementById('chat-container');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const messagesContainer = document.getElementById('messages');
    const backToMenuButton = document.getElementById('back-to-menu');
    const suggestedQuestionsContainer = document.getElementById('suggested-questions');
    const scrollLeftBtn = document.getElementById('scroll-left');
    const scrollRightBtn = document.getElementById('scroll-right');

    let camera, scene, renderer, controls, animationFrameId;
    let cafeGroup = null;
    const clock = new THREE.Clock();
    let currentAuthor = null;
    let chatHistory = [];
    let userName = 'Tú';

    const authors = [
        { id: 'sor_juana', name: 'Sor Juana Inés de la Cruz', gender: 'female', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Retrato_de_Sor_Juana_In%C3%A9s_de_la_Cruz_%28Miguel_Cabrera%29.jpg/800px-Retrato_de_Sor_Juana_In%C3%A9s_de_la_Cruz_%28Miguel_Cabrera%29.jpg', avatarConfig: { torsoColor: 0x1a1a1a, accessoryColor: 0xffffff }, suggestedQuestions: ["¿Por qué decidiste hacerte monja?", "¿Qué significa tu poema 'Hombres necios que acusáis'?", "¿Era difícil ser una mujer intelectual en tu época?", "¿Cuál fue tu libro favorito?", "¿Qué sentiste al tener que vender tu biblioteca?", "¿Qué es lo que más te gustaba estudiar?", "¿Cómo era la vida en la Nueva España?", "¿Quién fue tu mayor inspiración?", "¿Qué consejo le darías a las jóvenes de hoy?", "Háblame de tu obra 'El Divino Narciso'."] },
        { id: 'shakespeare', name: 'William Shakespeare', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Shakespeare.jpg/800px-Shakespeare.jpg', avatarConfig: { torsoColor: 0x5c2a2a, accessoryColor: 0xffffff }, suggestedQuestions: ["¿'Romeo y Julieta' se basó en una historia real?", "¿Cuál de tus obras es tu favorita?", "¿Cómo era actuar en el teatro The Globe?", "¿De dónde sacabas las ideas para tus obras?", "¿Es cierto que inventaste muchas palabras?", "¿Qué opinas de las adaptaciones modernas de tus obras?", "Háblame sobre el personaje de Hamlet.", "¿Por qué escribiste tantos sonetos?", "¿Cómo era la vida en la Inglaterra isabelina?", "¿Realmente exististe?"] },
        { id: 'cervantes', name: 'Miguel de Cervantes', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Cervantes_Jauregui.jpg/800px-Cervantes_Jauregui.jpg', avatarConfig: { torsoColor: 0x3d4a5c, accessoryColor: 0xeeeeee }, suggestedQuestions: ["¿Cómo se te ocurrió la historia de Don Quijote?", "¿Qué tiene de especial Sancho Panza?", "Cuéntame sobre tu vida como soldado.", "¿Qué se siente haber estado en la batalla de Lepanto?", "¿Fue difícil escribir en prisión?", "¿Por qué se considera 'El Quijote' la primera novela moderna?", "¿Qué otros libros escribiste?", "¿Cómo era España en el Siglo de Oro?", "¿Qué consejo darías a un escritor que empieza?", "¿Qué crees que pensaría Don Quijote del mundo actual?"] },
        { id: 'poe', name: 'Edgar Allan Poe', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Edgar_Allan_Poe%2C_circa_1849%2C_restored%2C_squared_off.jpg/800px-Edgar_Allan_Poe%2C_circa_1849%2C_restored%2C_squared_off.jpg', avatarConfig: { torsoColor: 0x101010, accessoryColor: 0x252525 }, suggestedQuestions: ["¿Por qué tus historias son tan oscuras y misteriosas?", "¿Qué te inspiró a escribir 'El Cuervo'?", "¿Se te considera el inventor del cuento de detectives?", "Cuéntame sobre tu vida y tus tragedias.", "¿Qué es el terror gótico?", "¿Cuál de tus cuentos te da más miedo?", "¿Por qué la muerte es un tema tan recurrente en tu obra?", "¿Qué sentías al escribir?", "¿Tuviste algún gato negro?", "¿Qué opinas del legado que dejaste?"] },
        { id: 'garcia_marquez', name: 'Gabriel García Márquez', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Gabriel_Garcia_Marquez.jpg/800px-Gabriel_Garcia_Marquez.jpg', avatarConfig: { torsoColor: 0x6b7280, accessoryColor: 0xffffff }, suggestedQuestions: ["¿Qué es exactamente el 'realismo mágico'?", "¿El pueblo de Macondo existió de verdad?", "Cuéntame de tu amistad con Fidel Castro.", "¿Qué sentiste al ganar el Premio Nobel?", "¿Cuál es la historia detrás de 'Cien años de soledad'?", "¿Por qué las mariposas amarillas son importantes?", "Háblame de tu trabajo como periodista.", "¿Cómo era crecer en Aracataca, Colombia?", "¿Qué personaje tuyo te gusta más?", "¿Qué libro tuyo me recomiendas leer primero?"] },
        { id: 'claudia_lars', name: 'Claudia Lars', gender: 'female', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Claudia_Lars_fotograf%C3%ADa.jpg/800px-Claudia_Lars_fotograf%C3%ADa.jpg', avatarConfig: { torsoColor: 0x86a3b3, accessoryColor: 0xf0e6d2 }, suggestedQuestions: ["¿Qué es lo que más te inspiraba de El Salvador?", "¿Por qué escribiste tanta poesía para niños?", "Háblame de tu libro 'Tierra de Infancia'.", "¿Cómo fue tu relación con otros poetas de tu generación?", "¿Qué significa para ti la naturaleza?", "¿Cuál es tu poema favorito de los que escribiste?", "¿Cómo era ser mujer y poeta en tu tiempo?", "¿Qué lugares de El Salvador te gustaban más?", "¿Qué mensaje querías transmitir con tu poesía?", "¿Qué sentías al volver a El Salvador después de vivir fuera?"] },
        { id: 'roque_dalton', name: 'Roque Dalton', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/43/Roque_Dalton_en_la_revista_OCLAE.jpg', avatarConfig: { torsoColor: 0x4d4c4a, accessoryColor: 0x9c2a2a }, suggestedQuestions: ["¿Por qué tu poesía mezcla humor y política?", "¿Qué significa para ti ser revolucionario?", "Cuéntame sobre 'Poema de amor'.", "¿Cómo fue tu vida en el exilio?", "¿Qué es 'el Unonal'?", "¿Por qué te escapaste de la cárcel?", "Háblame de 'Las historias prohibidas del pulgarcito'.", "¿Qué pensabas sobre la historia de El Salvador?", "¿Crees que la poesía puede cambiar el mundo?", "¿Qué le dirías a los jóvenes salvadoreños de hoy?"] },
        { id: 'gabriela_mistral', name: 'Gabriela Mistral', gender: 'female', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Gabriela_Mistral_c._1945.jpg/800px-Gabriela_Mistral_c._1945.jpg', avatarConfig: { torsoColor: 0x3b3a39, accessoryColor: 0xd4c8b8 }, suggestedQuestions: ["¿Qué sentiste al ser la primera mujer latinoamericana en ganar el Nobel?", "¿Cómo influyó tu trabajo como maestra en tu poesía?", "Háblame de tus 'Rondas' para niños.", "¿Qué temas te gustaba más tratar en tus poemas?", "¿Cómo era ser diplomática y representar a Chile?", "¿Qué significa el amor en tu obra?", "¿Cuál es la historia de tus 'Sonetos de la muerte'?", "¿Qué poetas te inspiraron?", "¿Qué piensas de la educación actual?", "¿Qué lugar del mundo te gustó más?"] },
        { id: 'horacio_quiroga', name: 'Horacio Quiroga', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Horacio_Quiroga_por_Alfaro.jpg/800px-Horacio_Quiroga_por_Alfaro.jpg', avatarConfig: { torsoColor: 0x5a524c, accessoryColor: 0x3d3833 }, suggestedQuestions: ["¿Por qué la selva es tan importante en tus cuentos?", "Cuéntame sobre 'Cuentos de la selva' para niños.", "¿Es cierto que tu vida estuvo marcada por la tragedia?", "¿Qué aprendiste viviendo en Misiones, Argentina?", "¿El hombre es enemigo de la naturaleza?", "¿Cuál de tus cuentos consideras el más aterrador?", "¿Qué es el 'Decálogo del perfecto cuentista'?", "¿Qué influencia tuvo Edgar Allan Poe en ti?", "¿Cómo era la vida en la selva?", "¿Qué animal de la selva te parece más fascinante?"] },
        { id: 'hg_wells', name: 'H.G. Wells', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/H._G._Wells_at_70.jpg/800px-H._G._Wells_at_70.jpg', avatarConfig: { torsoColor: 0x594c43, accessoryColor: 0xd1c7b8 }, suggestedQuestions: ["¿Cómo imaginaste una invasión marciana en 'La Guerra de los Mundos'?", "¿Creías que los viajes en el tiempo serían posibles?", "Háblame sobre los Morlocks y los Eloi de 'La máquina del tiempo'.", "¿Qué te preocupaba del futuro de la humanidad?", "¿Se te considera uno de los padres de la ciencia ficción?", "¿Qué invento tecnológico actual te sorprendería más?", "Cuéntame sobre 'El hombre invisible'.", "¿Qué críticas sociales hacías en tus novelas?", "¿Eras optimista o pesimista sobre el futuro?", "¿Qué libro tuyo debería leer todo el mundo?"] },
        { id: 'asimov', name: 'Isaac Asimov', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Isaac.Asimov01.jpg/800px-Isaac.Asimov01.jpg', avatarConfig: { torsoColor: 0x4a4e69, accessoryColor: 0x9a8c98 }, suggestedQuestions: ["¿Por qué creaste las Tres Leyes de la Robótica?", "¿Qué es la 'psicohistoria' en tu saga 'Fundación'?", "¿Crees que los robots podrían rebelarse algún día?", "¿Cómo lograste escribir más de 500 libros?", "Háblame de tu personaje R. Daneel Olivaw.", "¿Cuál de tus predicciones sobre el futuro se ha cumplido?", "¿Qué te gustaba más, la ciencia o la ficción?", "¿Qué consejo le darías a un joven científico?", "Cuéntame sobre el Imperio Galáctico.", "¿Qué piensas de la inteligencia artificial de hoy?"] },
        { id: 'rowling', name: 'J.K. Rowling', gender: 'female', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/J._K._Rowling_2010.jpg/800px-J._K._Rowling_2010.jpg', avatarConfig: { torsoColor: 0x22223b, accessoryColor: 0xf2e9e4 }, suggestedQuestions: ["¿Cómo se te ocurrió la idea de Harry Potter?", "¿Cuál es tu personaje favorito de la saga?", "¿Qué casa de Hogwarts serías?", "¿Fue difícil escribir el final de la historia?", "Háblame sobre los Dementores y su significado.", "¿Qué tema es el más importante en tus libros?", "¿Qué sentiste cuando viste tus libros en el cine?", "¿Por qué elegiste una cicatriz en forma de rayo?", "¿Qué consejo darías a alguien que quiere ser escritor?", "¿Crees en la magia?"] },
        { id: 'alfredo_espino', name: 'Alfredo Espino', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d6/Alfredo_Espino.jpg', avatarConfig: { torsoColor: 0x5d5c61, accessoryColor: 0x7395ae }, suggestedQuestions: ["¿Por qué tu libro 'Jícaras Tristes' es tan querido en El Salvador?", "¿Qué te inspiraba de los paisajes salvadoreños?", "¿Cuál era tu árbol o animal favorito para escribir?", "Háblame del poema 'Ascensión'.", "¿Por qué tu poesía es considerada sencilla y profunda?", "¿Cómo fue tu vida, aunque corta?", "¿Qué poetas admirabas?", "¿Qué sentías al escribir sobre las cosas pequeñas del campo?", "¿Qué mensaje te gustaría que la gente recordara de tu obra?", "¿Qué es lo más bello de El Salvador para ti?"] },
        { id: 'claribel_alegria', name: 'Claribel Alegría', gender: 'female', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Claribel_Alegr%C3%ADa_Budde-Haus.jpg/800px-Claribel_Alegr%C3%ADa_Budde-Haus.jpg', avatarConfig: { torsoColor: 0xb1a296, accessoryColor: 0x5d5c61 }, suggestedQuestions: ["¿Qué significa el compromiso social para un escritor?", "Háblame de tu amor por Nicaragua y El Salvador.", "¿Cómo fue vivir en el exilio?", "¿Qué te inspiró a escribir 'Cenizas de Izalco'?", "¿La poesía puede ser un arma?", "¿Qué sentiste al ganar el Premio Reina Sofía?", "¿Cómo fue tu relación con tu esposo Bud Flakoll?", "¿Qué es la 'generación comprometida'?", "¿Qué injusticias te dolían más?", "¿Qué mensaje de esperanza darías a Centroamérica?"] },
        { id: 'stephen_king', name: 'Stephen King', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Stephen_King%2C_Comicon.jpg/800px-Stephen_King%2C_Comicon.jpg', avatarConfig: { torsoColor: 0x000000, accessoryColor: 0x4a4e69 }, suggestedQuestions: ["¿De dónde sacas tus ideas para dar tanto miedo?", "¿Cuál de tus libros te asustó más al escribirlo?", "Háblame del payaso Pennywise.", "¿Crees en lo sobrenatural?", "¿Cómo es tu rutina para escribir todos los días?", "¿Qué consejo le das a los escritores de terror?", "Cuéntame sobre el hotel Overlook de 'El Resplandor'.", "¿Por qué el estado de Maine aparece tanto en tus novelas?", "¿Qué personaje tuyo es el más malvado?", "¿Cuál de tus adaptaciones al cine es tu favorita?"] },
        { id: 'george_orwell', name: 'George Orwell', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/George_Orwell_press_photo.jpg/800px-George_Orwell_press_photo.jpg', avatarConfig: { torsoColor: 0x3d405b, accessoryColor: 0xe07a5f }, suggestedQuestions: ["¿Qué te inspiró a escribir '1984'?", "¿Crees que el 'Gran Hermano' existe hoy en día?", "Háblame sobre la rebelión en 'Rebelión en la granja'.", "¿Por qué es tan importante la libertad de expresión?", "Cuéntame de tu experiencia en la Guerra Civil Española.", "¿Qué es el 'doblepensar'?", "¿Por qué criticabas tanto el totalitarismo?", "¿Eras socialista?", "¿Qué te parecería el internet y las redes sociales?", "¿Tu obra es una advertencia o una profecía?"] },
        { id: 'ray_bradbury', name: 'Ray Bradbury', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Ray_Bradbury_%281975%29_-_cropped.jpg/800px-Ray_Bradbury_%281975%29_-_cropped.jpg', avatarConfig: { torsoColor: 0x8d99ae, accessoryColor: 0xedf2f4 }, suggestedQuestions: ["¿Por qué en 'Fahrenheit 451' se queman los libros?", "¿Crees que la tecnología nos aleja de los demás?", "Háblame de tus 'Crónicas Marcianas'.", "¿Por qué te gustaba tanto el otoño?", "¿Qué sentías por las bibliotecas?", "¿Eras un escritor de ciencia ficción o de fantasía?", "¿Qué te inspiró a escribir?", "¿Qué futuro imaginabas para la humanidad?", "¿Qué cuento tuyo me recomiendas?", "¿Qué es lo más importante que un libro puede darnos?"] },
        { id: 'homero', name: 'Homero', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Homer_British_Museum.jpg/800px-Homer_British_Museum.jpg', avatarConfig: { torsoColor: 0xd8d8d8, accessoryColor: 0xb8b8b8 }, suggestedQuestions: ["Cuéntame la verdadera historia de la Guerra de Troya.", "¿Quién fue tu héroe favorito, Aquiles u Odiseo?", "¿Cómo era ser un poeta en la Antigua Grecia?", "¿Los dioses realmente intervenían en la vida de los hombres?", "Háblame de las sirenas y el cíclope.", "¿Cómo recordabas poemas tan largos como 'La Ilíada' y 'La Odisea'?", "¿Realmente existió un caballo de Troya?", "¿Qué es lo más importante para ser un héroe?", "¿Por qué tus obras siguen siendo importantes hoy?", "¿Es cierto que eras ciego?"] },
        { id: 'charles_perrault', name: 'Charles Perrault', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Charles_Perrault.jpg/800px-Charles_Perrault.jpg', avatarConfig: { torsoColor: 0x2c3e50, accessoryColor: 0xecf0f1 }, suggestedQuestions: ["¿Tus cuentos tenían finales felices originalmente?", "Háblame de la moraleja de 'Caperucita Roja'.", "¿Cómo era la vida en la corte del Rey Luis XIV?", "¿Es cierto que escribiste tus cuentos para adultos?", "¿Cuál es tu cuento de hadas favorito?", "Cuéntame sobre 'La bella durmiente'.", "¿Qué inspiró la historia de 'El Gato con Botas'?", "Tus historias son muy famosas, ¿qué sientes por ello?", "¿Por qué crees que tus cuentos siguen gustando a los niños?", "¿Qué diferencia hay entre tus versiones y las de Disney?"] },
        { id: 'hermanos_grimm', name: 'Hermanos Grimm', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Br%C3%BCder_Grimm.jpg/800px-Br%C3%BCder_Grimm.jpg', avatarConfig: { torsoColor: 0x34495e, accessoryColor: 0xbdc3c7 }, suggestedQuestions: ["¿Cómo recopilaron tantos cuentos populares?", "¿Cuál fue el cuento más difícil de encontrar?", "Háblame de 'Hansel y Gretel'.", "¿Sus cuentos eran realmente para niños?", "¿Por qué se interesaron en el folclore alemán?", "Cuéntennos sobre su trabajo como lingüistas.", "¿Qué cuento es el más popular de su colección?", "¿Qué opinan de que sus nombres sean tan famosos?", "¿Cuál es su personaje malvado favorito?", "¿Qué lección importante enseñan sus cuentos?"] },
        { id: 'hans_andersen', name: 'Hans Christian Andersen', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Hans_Christian_Andersen_1869.jpg/800px-Hans_Christian_Andersen_1869.jpg', avatarConfig: { torsoColor: 0x7f8c8d, accessoryColor: 0x2c3e50 }, suggestedQuestions: ["¿Por qué muchos de tus cuentos son tristes?", "Háblame de 'La Sirenita' y su verdadero final.", "¿'El patito feo' es una historia sobre tu vida?", "¿Qué te inspiraba para escribir?", "Cuéntame sobre tus viajes.", "¿Cuál de tus personajes se parece más a ti?", "¿Qué sentías al ser famoso?", "¿Por qué te gustaba hacer figuras de papel?", "¿Qué es lo más importante que aprendiste en la vida?", "¿Qué cuento tuyo te gustaría que todos leyeran?"] },
        { id: 'lewis_carroll', name: 'Lewis Carroll', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Lewis_Carroll_by_Oscar_Gustav_Rejlander%2C_1863.jpg/800px-Lewis_Carroll_by_Oscar_Gustav_Rejlander%2C_1863.jpg', avatarConfig: { torsoColor: 0x34495e, accessoryColor: 0x95a5a6 }, suggestedQuestions: ["¿Cómo se te ocurrió el mundo de 'Alicia en el País de las Maravillas'?", "¿Quién fue la verdadera Alicia?", "¿Te gustaba la lógica y las matemáticas?", "Háblame del Sombrerero Loco y la Liebre de Marzo.", "¿Qué significa el poema 'Jabberwocky'?", "¿Por qué usabas un seudónimo?", "Cuéntame sobre tu trabajo como fotógrafo.", "¿Qué es un 'portmanteau'?", "¿Qué crees que hay al otro lado del espejo?", "¿Qué consejo le darías a alguien que se siente perdido?"] },
        { id: 'cs_lewis', name: 'C.S. Lewis', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/C.S.Lewis.jpg/800px-C.S.Lewis.jpg', avatarConfig: { torsoColor: 0x9a7b5f, accessoryColor: 0xdecda4 }, suggestedQuestions: ["¿Qué representa Aslan en las 'Crónicas de Narnia'?", "¿Cómo se te ocurrió la idea de un armario que lleva a otro mundo?", "Háblame de tu amistad con J.R.R. Tolkien.", "¿Por qué la fe es importante en tus libros?", "¿Cuál es tu tierra favorita en Narnia?", "¿Qué personaje de Narnia te gusta más?", "Cuéntame sobre los Inklings.", "¿Qué libro de Narnia debería leerse primero?", "¿Qué mensaje esperabas que los niños aprendieran?", "¿Cómo fue tu experiencia en la guerra?"] },
        { id: 'peralta_lagos', name: 'José María Peralta Lagos', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Jos%C3%A9_Mar%C3%ADa_Peralta_Lagos.jpg/800px-Jos%C3%A9_Mar%C3%ADa_Peralta_Lagos.jpg', avatarConfig: { torsoColor: 0x4a4a4a, accessoryColor: 0xbdbdbd }, suggestedQuestions: ["¿Por qué usabas el seudónimo 'T.P. Mechín'?", "¿Qué te gustaba observar y criticar de la sociedad salvadoreña?", "Háblame de tu libro 'Burla Burlando'.", "¿Cómo era ser ingeniero, militar y escritor a la vez?", "¿Qué es el costumbrismo?", "¿Qué personaje popular salvadoreño te parecía más interesante?", "Cuéntame una anécdota divertida de tu tiempo.", "¿Qué ha cambiado y qué sigue igual en El Salvador?", "¿Por qué es importante el humor en la crítica social?", "¿Qué opinas de la forma de hablar de los salvadoreños?"] },
        { id: 'hp_lovecraft', name: 'H.P. Lovecraft', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/H._P._Lovecraft%2C_June_1934.jpg/800px-H._P._Lovecraft%2C_June_1934.jpg', avatarConfig: { torsoColor: 0x3d3d3d, accessoryColor: 0x8a8a8a }, suggestedQuestions: ["¿Qué es el 'horror cósmico'?", "Háblame de Cthulhu.", "¿Por qué el conocimiento es peligroso en tus historias?", "¿De dónde vienen tus ideas sobre dioses antiguos y monstruosos?", "¿Qué es el Necronomicón?", "Cuéntame sobre la ciudad de Arkham.", "¿Por qué tus protagonistas suelen volverse locos?", "¿Qué te asustaba en la vida real?", "¿Qué opinas de los escritores que se inspiraron en ti?", "¿Cuál de tus relatos me recomiendas para empezar?"] },
        { id: 'ks_robinson', name: 'Kim Stanley Robinson', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Kim_Stanley_Robinson_-_Utopiales_2015.jpg/800px-Kim_Stanley_Robinson_-_Utopiales_2015.jpg', avatarConfig: { torsoColor: 0x2a9d8f, accessoryColor: 0xe9c46a }, suggestedQuestions: ["¿Por qué escribes tanto sobre Marte?", "¿Crees que realmente podremos terraformar otros planetas?", "Háblame de tu trilogía marciana.", "¿Qué es la ciencia ficción 'dura'?", "¿El cambio climático es el mayor reto que enfrentamos?", "¿Cómo investigas para que tus novelas sean tan realistas?", "¿Eres optimista sobre el futuro de la humanidad?", "Cuéntame sobre 'El Ministerio del Futuro'.", "¿Qué papel juega la política en tus libros?", "¿Qué podemos hacer para cuidar mejor nuestro planeta?"] },
        { id: 'roberto_cossa', name: 'Roberto Cossa', gender: 'male', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Roberto_Cossa_2011.jpg/800px-Roberto_Cossa_2011.jpg', avatarConfig: { torsoColor: 0x5e5e5e, accessoryColor: 0xc9c9c9 }, suggestedQuestions: ["¿Qué es el 'grotesco criollo' en el teatro?", "Háblame de tu obra 'La Nona'.", "¿Por qué la familia es un tema tan importante en tu teatro?", "¿Cómo fue crear 'Teatro Abierto' durante la dictadura argentina?", "¿El teatro puede ser una forma de resistencia?", "Cuéntame sobre el personaje de la abuela en 'La Nona'.", "¿Qué te inspira de la sociedad argentina?", "¿Qué se siente ver tus obras representadas por tantos años?", "¿Qué consejo le darías a un joven dramaturgo?", "¿El humor es una buena forma de hablar de temas serios?"] },
        { id: 'adela_basch', name: 'Adela Basch', gender: 'female', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Adela_Basch.jpg/800px-Adela_Basch.jpg', avatarConfig: { torsoColor: 0xe76f51, accessoryColor: 0xf4a261 }, suggestedQuestions: ["¿Por qué te gusta tanto jugar con las palabras y el lenguaje?", "Háblame de tus obras de teatro para niños.", "¿Es difícil hacer reír a los niños?", "¿Qué es lo más divertido de escribir para un público infantil?", "Cuéntame sobre tu libro '¡Qué sea la Odisea!'.", "¿Por qué es importante que los niños lean teatro?", "¿De dónde sacas tus ideas tan ocurrentes?", "¿Cuál es tu juego de palabras favorito?", "¿Qué consejo le das a un niño que quiere escribir?", "¿Qué libro tuyo me recomiendas para empezar?"] },
        { id: 'fabian_coelho', name: 'Fabián Coelho', gender: 'male', imageUrl: 'https://placehold.co/200x250/1e293b/ffffff?text=FC', avatarConfig: { torsoColor: 0x457b9d, accessoryColor: 0xa8dadc }, suggestedQuestions: ["¿Qué te motivó a escribir sobre significados y literatura?", "¿Cómo explicas conceptos complejos de forma sencilla?", "Háblame de tu trabajo como editor.", "¿Qué es lo más importante para analizar una obra literaria?", "¿Qué figura literaria te parece más interesante?", "Cuéntame sobre la literatura venezolana.", "¿Qué consejo darías para mejorar la escritura?", "¿Cuál es el error más común que ves en nuevos escritores?", "¿Por qué es importante entender el contexto de una obra?", "¿Qué libro crees que todos deberían analizar?"] },
        { id: 'marian_ortiz', name: 'Marián Ortiz', gender: 'female', imageUrl: 'https://placehold.co/200x250/1e293b/ffffff?text=MO', avatarConfig: { torsoColor: 0x8c6b5d, accessoryColor: 0xdda15e }, suggestedQuestions: ["¿Qué te inspira de la cultura y las tradiciones de El Salvador?", "Háblame de tus cuentos para niños.", "¿Cómo es el proceso de crear un personaje?", "Cuéntame sobre tu libro 'El secreto de la sopa de frijoles'.", "¿Por qué es importante que los niños lean sobre su propia cultura?", "¿Qué historia te ha gustado más escribir?", "¿Qué consejo le darías a una niña que quiere ser escritora?", "¿Qué es lo más mágico de la literatura infantil?", "¿Cómo se te ocurrió la idea para tu primer libro?", "¿Qué personaje tuyo te gustaría ser por un día?"] },
        { id: 'miguel_chinchilla', name: 'Miguel Ángel Chinchilla', gender: 'male', imageUrl: 'https://placehold.co/200x250/1e293b/ffffff?text=MC', avatarConfig: { torsoColor: 0x606c38, accessoryColor: 0xdda15e }, suggestedQuestions: ["¿Por qué te interesa la historia de El Salvador?", "Háblame de tu trabajo como investigador.", "¿Cómo era la vida en el campo salvadoreño que describes?", "Cuéntame sobre tus novelas históricas.", "¿Qué personaje histórico de El Salvador te parece más fascinante?", "¿Es difícil mezclar hechos reales con ficción?", "¿Qué período de la historia salvadoreña te gustaría explorar más?", "¿Qué has aprendido escribiendo sobre el pasado?", "¿Por qué es importante conocer nuestra historia?", "¿Qué libro tuyo me recomiendas para entender mejor El Salvador?"] },
        { id: 'emmety_pleitez', name: 'Emmety Pleitez', gender: 'female', imageUrl: 'https://placehold.co/200x250/1e293b/ffffff?text=EP', avatarConfig: { torsoColor: 0xcdb4db, accessoryColor: 0xffafcc }, suggestedQuestions: ["¿Qué temas te gusta explorar en tu poesía?", "¿Cómo es ser parte de una nueva generación de poetas en El Salvador?", "Háblame de tu libro 'Hemos crecido en la guerra'.", "¿Cómo te ha influido la historia reciente de tu país?", "¿La poesía puede ayudar a sanar?", "¿Qué sientes al escribir un poema?", "¿Quiénes son tus poetas favoritos?", "¿Qué es lo más difícil de ser poeta?", "¿Qué consejo le darías a alguien que quiere escribir poesía?", "¿Qué poema tuyo define mejor tu estilo?"] },
        { id: 'lorena_juarez', name: 'Lorena Juárez', gender: 'female', imageUrl: 'https://placehold.co/200x250/1e293b/ffffff?text=LJ', avatarConfig: { torsoColor: 0x432818, accessoryColor: 0x99582a }, suggestedQuestions: ["¿Qué te inspira a escribir cuentos?", "Háblame de los personajes femeninos en tus historias.", "¿Cómo es la vida en las comunidades rurales que describes?", "Cuéntame sobre tu libro 'De barro y otros materiales'.", "¿Por qué es importante dar voz a quienes no la tienen?", "¿Qué historia te ha conmovido más al escribirla?", "¿Qué significa para ti la identidad salvadoreña?", "¿Qué consejo darías a las mujeres que escriben?", "¿Qué es lo más desafiante de escribir un cuento corto?", "¿Qué cuento tuyo me recomiendas leer?"] },
        { id: 'ricardo_castrorrivas', name: 'Ricardo Castrorrivas', gender: 'male', imageUrl: 'https://placehold.co/200x250/1e293b/ffffff?text=RC', avatarConfig: { torsoColor: 0x023047, accessoryColor: 0x219ebc }, suggestedQuestions: ["¿Por qué tu poesía es tan visual y llena de imágenes?", "Háblame de tu relación con la 'Generación Comprometida'.", "¿Qué papel juega la ciudad en tus poemas?", "Cuéntame sobre tu libro 'El solitario de la provincia'.", "¿Cómo fue tu experiencia como periodista cultural?", "¿Qué es el 'poeta-reportero'?", "¿Qué poetas salvadoreños admiras más?", "¿Cómo ha cambiado San Salvador desde que empezaste a escribir?", "¿La poesía debe reflejar la realidad social?", "¿Qué poema tuyo crees que sigue vigente hoy?"] }
    ];

    // --- LÓGICA DE LA APLICACIÓN ---

    function initCharacterSelection() {
        const grid = characterSelectionScreen.querySelector('.grid');
        grid.innerHTML = '';
        authors.forEach(author => {
            const card = document.createElement('div');
            card.className = 'bg-slate-800 rounded-lg text-center cursor-pointer hover:bg-slate-700 hover:scale-105 transition-transform duration-300 flex flex-col items-center justify-start aspect-[3/4] overflow-hidden';
            
            const nameParts = author.name.split(' ');
            const initials = (nameParts[0]?.[0] || '') + (nameParts.length > 1 ? nameParts[nameParts.length - 1]?.[0] || '' : '');

            card.innerHTML = `
                <div class="w-full h-2/3">
                    <img src="${author.imageUrl}" alt="Retrato de ${author.name}" class="w-full h-full object-cover" onerror="this.onerror=null;this.src='https://placehold.co/200x250/1e293b/ffffff?text=${initials}';">
                </div>
                <div class="p-1 h-1/3 flex items-center justify-center">
                    <h3 class="font-bold text-xs text-white">${author.name}</h3>
                </div>
            `;
            card.addEventListener('click', () => selectCharacter(author));
            grid.appendChild(card);
        });
    }

    async function selectCharacter(author) {
        currentAuthor = author;
        loadingScreen.classList.remove('hidden');
        characterSelectionScreen.classList.add('hidden');
        
        setTimeout(() => {
            loadCafeScene();
            loadingScreen.classList.add('hidden');
            chatContainer.classList.add('active');
            backToMenuButton.classList.remove('hidden');
            
            const welcomeMessage = `¡Hola! Soy ${currentAuthor.name}. Es un placer recibirte en este café. Toma asiento, por favor. ¿Qué te gustaría preguntarme? Estoy aquí para conversar contigo.`;
            addMessage(welcomeMessage, 'author');
            chatHistory.push({ role: "model", parts: [{ text: welcomeMessage }] });
            displaySuggestedQuestions();
        }, 1500);
    }

    function returnToMenu() {
        backToMenuButton.classList.add('hidden');
        chatContainer.classList.remove('active');
        characterSelectionScreen.classList.remove('hidden');
        cleanupScene();
        currentAuthor = null;
        chatHistory = [];
        messagesContainer.innerHTML = '';
        chatInput.value = '';
    }

    function cleanupScene() {
        if (cafeGroup) {
            scene.remove(cafeGroup);
            cafeGroup.traverse(object => {
                if (!object.isMesh) return;
                object.geometry.dispose();
                if (object.material.isMaterial) {
                    cleanMaterial(object.material);
                } else {
                    for (const material of object.material) cleanMaterial(material);
                }
            });
            cafeGroup = null;
        }
    }

    const cleanMaterial = material => {
        material.dispose();
        for (const key of Object.keys(material)) {
            const value = material[key];
            if (value && typeof value === 'object' && 'isTexture' in value) {
                value.dispose();
            }
        }
    }

    function init3DScene() {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x111827);
        scene.fog = new THREE.Fog(0x111827, 10, 30);
        camera = new THREE.PerspectiveCamera(75, sceneContainer.clientWidth / sceneContainer.clientHeight, 0.1, 1000);
        camera.position.set(0, 2.2, 5);
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "high-performance" });
        renderer.setSize(sceneContainer.clientWidth, sceneContainer.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.shadowMap.enabled = true;
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.minDistance = 3;
        controls.maxDistance = 15;
        controls.maxPolarAngle = Math.PI / 2 - 0.1;
        controls.target.set(0, 1, 0);
        const ambientLight = new THREE.AmbientLight(0x404040, 2);
        scene.add(ambientLight);
        const spotLight = new THREE.SpotLight(0xffdcb1, 50);
        spotLight.position.set(0, 10, 5);
        spotLight.angle = Math.PI / 8;
        spotLight.penumbra = 0.5;
        spotLight.castShadow = true;
        scene.add(spotLight);
        animate();
    }

    function createAuthorAvatar(config, gender) {
        const figure = new THREE.Group();
        const mainMat = new THREE.MeshStandardMaterial({ color: config.torsoColor, roughness: 0.8 });
        const accessoryMat = new THREE.MeshStandardMaterial({ color: config.accessoryColor, roughness: 0.8 });
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdba1, roughness: 0.8 });

        const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), skinMat);
        head.position.y = 1.05;
        head.castShadow = true;
        figure.add(head);
        
        const accessory = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.2, 0.45), accessoryMat);
        accessory.position.y = 0.7;
        accessory.castShadow = true;
        figure.add(accessory);

        const armGeo = new THREE.BoxGeometry(0.2, 0.6, 0.2);
        const leftArm = new THREE.Mesh(armGeo, mainMat);
        leftArm.position.set(-0.5, 0.5, 0.3);
        leftArm.rotation.x = -Math.PI / 4;
        leftArm.castShadow = true;
        figure.add(leftArm);
        const rightArm = leftArm.clone();
        rightArm.position.x = 0.5;
        figure.add(rightArm);

        if (gender === 'female') {
            const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.4, 0.4), mainMat);
            torso.position.y = 0.6;
            torso.castShadow = true;
            figure.add(torso);

            const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 0.8, 8), mainMat);
            skirt.position.y = 0;
            skirt.castShadow = true;
            figure.add(skirt);
        } else {
            const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.4), mainMat);
            torso.position.y = 0.4;
            torso.castShadow = true;
            figure.add(torso);

            const legGeo = new THREE.BoxGeometry(0.25, 0.8, 0.25);
            const upperLeg = new THREE.Mesh(legGeo, mainMat);
            upperLeg.position.set(-0.2, -0.2, 0.3);
            upperLeg.rotation.x = -Math.PI / 2;
            upperLeg.castShadow = true;
            figure.add(upperLeg);
            const lowerLeg = new THREE.Mesh(legGeo, mainMat);
            lowerLeg.position.y = -0.4;
            lowerLeg.castShadow = true;
            upperLeg.add(lowerLeg);
            const rightLeg = upperLeg.clone();
            rightLeg.position.x = 0.2;
            figure.add(rightLeg);
        }
        
        return figure;
    }

    function loadCafeScene() {
        cafeGroup = new THREE.Group();
        scene.add(cafeGroup);

        const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x374151 }));
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        cafeGroup.add(floor);
        
        // Pared con estantería
        const wallGeometry = new THREE.PlaneGeometry(12, 7);
        const canvasBooks = document.createElement('canvas');
        const context = canvasBooks.getContext('2d');
        canvasBooks.width = 2048;
        canvasBooks.height = 1024;
        context.fillStyle = '#4a2c2a';
        context.fillRect(0, 0, canvasBooks.width, canvasBooks.height);
        context.fillStyle = '#3d2422';
        for (let y = 60; y < canvasBooks.height; y += 120) {
            context.fillRect(0, y, canvasBooks.width, 15);
        }
        const bookColors = ['#a0522d', '#8b4513', '#d2691e', '#cd853f', '#deb887', '#2e2e2e', '#4f4f4f', '#003366', '#336699', '#660000', '#990000'];
        for (let y = 60; y < canvasBooks.height; y += 120) {
            for (let x = 20; x < canvasBooks.width - 20; x += Math.random() * 25 + 30) {
                context.fillStyle = bookColors[Math.floor(Math.random() * bookColors.length)];
                const bookHeight = 95;
                const bookWidth = Math.random() * 15 + 20;
                context.fillRect(x, y - bookHeight - 7, bookWidth, bookHeight);
                context.fillStyle = 'rgba(255, 255, 255, 0.2)';
                context.fillRect(x, y - bookHeight - 7, 2, bookHeight);
            }
        }
        const bookshelfTexture = new THREE.CanvasTexture(canvasBooks);
        const wallMaterial = new THREE.MeshStandardMaterial({ map: bookshelfTexture });
        const wall = new THREE.Mesh(wallGeometry, wallMaterial);
        wall.position.set(0, 3.5, -4);
        wall.receiveShadow = true;
        cafeGroup.add(wall);

        // Pared lateral
        const sideWallGeometry = new THREE.PlaneGeometry(8, 7);
        const sideWallMaterial = new THREE.MeshStandardMaterial({ color: 0x3d2422 });
        const leftWall = new THREE.Mesh(sideWallGeometry, sideWallMaterial);
        leftWall.position.set(-6, 3.5, 0);
        leftWall.rotation.y = Math.PI / 2;
        leftWall.receiveShadow = true;
        cafeGroup.add(leftWall);

        const tableGroup = new THREE.Group();
        const tableMaterial = new THREE.MeshStandardMaterial({ color: 0x6b462a, roughness: 0.3, metalness: 0.1 });
        const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.1, 32), tableMaterial);
        tableTop.position.y = 1;
        tableTop.castShadow = true;
        tableGroup.add(tableTop);
        const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 32), tableMaterial);
        tableLeg.position.y = 0.5;
        tableLeg.castShadow = true;
        tableGroup.add(tableLeg);
        cafeGroup.add(tableGroup);

        const cupGroup = new THREE.Group();
        const cupMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9 });
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.2, 32), cupMat);
        cup.castShadow = true;
        cupGroup.add(cup);
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.02, 16, 100), cupMat);
        handle.position.x = 0.1;
        handle.rotation.y = Math.PI / 2;
        cupGroup.add(handle);
        cupGroup.position.set(-0.3, 1.1, 0);
        cafeGroup.add(cupGroup);
        
        const authorFigure = createAuthorAvatar(currentAuthor.avatarConfig, currentAuthor.gender);
        authorFigure.position.set(-0.8, 0.8, -0.1);
        authorFigure.rotation.y = Math.PI / 4;
        cafeGroup.add(authorFigure);

        const chairMat = new THREE.MeshStandardMaterial({ color: 0x4a2c2a });
        const chair = new THREE.Group();
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.9), chairMat);
        seat.castShadow = true;
        chair.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.1), chairMat);
        back.position.set(0, 0.65, -0.4);
        back.castShadow = true;
        chair.add(back);
        chair.position.copy(authorFigure.position);
        chair.position.y = 0.4;
        chair.rotation.copy(authorFigure.rotation);
        cafeGroup.add(chair);

        const pointLight = new THREE.PointLight(0xffd700, 2, 8);
        pointLight.position.copy(authorFigure.position);
        pointLight.position.y += 1.5;
        cafeGroup.add(pointLight);
    }
    
    function animate() {
        animationFrameId = requestAnimationFrame(animate);
        if (!renderer || !scene || !camera) return;
        
        const elapsedTime = clock.getElapsedTime();
        if (cafeGroup) {
            const authorFigure = cafeGroup.children.find(c => c.type === 'Group' && c.children.some(child => child.geometry?.type === 'BoxGeometry' && child.position.y === 1.05));
            if (authorFigure) {
                authorFigure.position.y = 0.8 + Math.sin(elapsedTime * 1.5) * 0.01;
            }
        }

        controls.update();
        renderer.render(scene, camera);
    }

    function onWindowResize() {
        if (camera && renderer) {
            camera.aspect = sceneContainer.clientWidth / sceneContainer.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(sceneContainer.clientWidth, sceneContainer.clientHeight);
        }
    }
    
    // --- LÓGICA DEL CHAT ---
    
    function updateScrollArrows() {
        const { scrollLeft, scrollWidth, clientWidth } = suggestedQuestionsContainer;
        scrollLeftBtn.classList.toggle('hidden', scrollLeft <= 0);
        scrollRightBtn.classList.toggle('hidden', scrollLeft >= scrollWidth - clientWidth - 1);
    }

    function displaySuggestedQuestions() {
        suggestedQuestionsContainer.innerHTML = '';
        if (currentAuthor && currentAuthor.suggestedQuestions) {
            currentAuthor.suggestedQuestions.forEach(q => {
                const btn = document.createElement('button');
                btn.className = 'suggestion-btn';
                btn.textContent = q;
                btn.onclick = () => {
                    handleUserQuery(q);
                    btn.remove();
                    setTimeout(updateScrollArrows, 100);
                };
                suggestedQuestionsContainer.appendChild(btn);
            });
            setTimeout(updateScrollArrows, 100);
        }
    }
    
    async function handleUserQuery(query) {
        addMessage(query, 'user');
        chatHistory.push({ role: "user", parts: [{ text: query }] });
        showLoadingIndicator();
        try {
            const responseText = await callGeminiAPI(query);
            addMessage(responseText, 'author');
            chatHistory.push({ role: "model", parts: [{ text: responseText }] });
        } catch (error) {
            console.error("Error al llamar a la API:", error);
            addMessage("Lo siento, parece que hay un problema de conexión en este momento. Inténtalo de nuevo más tarde.", 'author');
        } finally {
            hideLoadingIndicator();
        }
    }

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const userInput = chatInput.value.trim();
        if (!userInput) return;
        chatInput.value = '';
        suggestedQuestionsContainer.innerHTML = '';
        updateScrollArrows();
        handleUserQuery(userInput);
    });

    function addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'avatar';
        if (sender === 'author') {
            avatarDiv.innerHTML = `<img src="${currentAuthor.imageUrl}" alt="${currentAuthor.name}">`;
        } else {
            avatarDiv.textContent = userName.substring(0, 2);
        }

        const textBubble = document.createElement('div');
        textBubble.className = 'text';
        textBubble.textContent = text;
        
        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(textBubble);

        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    function showLoadingIndicator() {
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'loading-indicator';
        loadingDiv.className = 'message author-message';
        loadingDiv.innerHTML = `
            <div class="avatar"><img src="${currentAuthor.imageUrl}" alt="${currentAuthor.name}"></div>
            <div class="text">
                <div class="flex">
                    <div class="dot"></div><div class="dot"></div><div class="dot"></div>
                </div>
            </div>
        `;
        messagesContainer.appendChild(loadingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function hideLoadingIndicator() {
        const indicator = document.getElementById('loading-indicator');
        if (indicator) indicator.remove();
    }

    async function callGeminiAPI(prompt) {
        const personaPrompt = `Actúa EXACTAMENTE como ${currentAuthor.name}. Responde a la siguiente pregunta de un estudiante de séptimo grado. Usa tu estilo de expresión, vocabulario, tono y contexto histórico. Tu respuesta debe ser educativa, clara y atractiva para un joven. No rompas el personaje bajo ninguna circunstancia. La pregunta es: "${prompt}"`;
        const payload = { contents: [ ...chatHistory.slice(-6), { role: "user", parts: [{ text: personaPrompt }] } ] };
        const apiKey = "AIzaSyDUft77jEIeTBaVkU97ME04PeXFysJQVEc";
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
        let attempts = 0;
        const maxAttempts = 5;
        let delay = 1000;
        while (attempts < maxAttempts) {
            try {
                const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                if (response.ok) {
                    const result = await response.json();
                    if (result.candidates?.[0]?.content?.parts?.[0]?.text) {
                        return result.candidates[0].content.parts[0].text;
                    } else { throw new Error("Respuesta inesperada de la API"); }
                } else if (response.status === 429 || response.status >= 500) {
                    attempts++;
                    if (attempts >= maxAttempts) throw new Error(`Error de la API: ${response.statusText}`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                    delay *= 2;
                } else { throw new Error(`Error de la API: ${response.statusText}`); }
            } catch (error) {
                attempts++;
                if (attempts >= maxAttempts) throw error;
                await new Promise(resolve => setTimeout(resolve, delay));
                delay *= 2;
            }
        }
        throw new Error("No se pudo obtener una respuesta de la API.");
    }

    // --- INICIALIZACIÓN ---
    startBtn.addEventListener('click', () => {
        const name = nameInput.value.trim();
        if (name) {
            userName = name;
            
            welcomeScreen.style.opacity = '0';
            setTimeout(() => {
                welcomeScreen.classList.add('hidden');
                characterSelectionScreen.classList.remove('hidden');
            }, 500);
        } else {
            nameInput.classList.add('border-red-500', 'animate-pulse');
            setTimeout(() => nameInput.classList.remove('border-red-500', 'animate-pulse'), 1000);
        }
    });

    fullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error(`Error al intentar entrar en pantalla completa: ${err.message} (${err.name})`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    });

    initCharacterSelection();
    init3DScene();
    window.addEventListener('resize', onWindowResize);
    backToMenuButton.addEventListener('click', returnToMenu);
    suggestedQuestionsContainer.addEventListener('scroll', updateScrollArrows);
    scrollLeftBtn.addEventListener('click', () => {
        suggestedQuestionsContainer.scrollLeft -= 200;
    });
    scrollRightBtn.addEventListener('click', () => {
        suggestedQuestionsContainer.scrollLeft += 200;
    });