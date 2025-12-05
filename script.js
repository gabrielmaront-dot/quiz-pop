// 1. Elementos do DOM
const currentStreakSpan = document.getElementById("current-streak");
const highScoreSpan = document.getElementById("high-score");
const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers-container");
const startButton = document.getElementById("start-button");
const feedbackDiv = document.getElementById("feedback");
const celebrationScreen = document.getElementById("celebration-screen");
const restartButton = document.getElementById("restart-button");
const quizContainer = document.querySelector(".quiz-container");
const progressText = document.getElementById("progress-text");
const progressBar = document.getElementById("progress-bar");
const timerContainer = document.getElementById("timer-container");
const timerText = document.getElementById("timer-text");
const timerProgress = document.getElementById("timer-progress");
const hardModeCheckbox = document.getElementById("hard-mode");
const categoryFilter = document.getElementById("category-filter");
const soundToggle = document.getElementById("sound-toggle");

// 1.1 Sistema de Sons (usando Web Audio API para gerar sons)
let audioContext = null;

function initAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    // Resume se estiver suspenso (alguns navegadores suspendem após criação)
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
}

function playSound(frequency, duration, type = 'sine') {
    if (!soundsEnabled) return;
    
    try {
        initAudioContext();
        if (!audioContext) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    } catch (e) {
        // Silenciosamente falha se áudio não estiver disponível
        console.log("Áudio não disponível");
    }
}

function playCorrectSound() {
    // Som de sucesso (notas ascendentes)
    playSound(523.25, 0.1, 'sine'); // C5
    setTimeout(() => playSound(659.25, 0.1, 'sine'), 100); // E5
    setTimeout(() => playSound(783.99, 0.2, 'sine'), 200); // G5
}

function playWrongSound() {
    // Som de erro (nota baixa)
    playSound(200, 0.3, 'sawtooth');
}

function playClickSound() {
    playSound(800, 0.05, 'square');
}

// 2. Dados do Quiz - Perguntas sobre jogos
const questions = [
    // Jogos Clássicos e Modernos
    {
        question: "Em 'Minecraft', qual item é usado para criar uma tocha?",
        answers: ["Graveto e Pedra", "Carvão e Graveto", "Ferro e Madeira", "Pólvora e Areia"],
        correct: "Carvão e Graveto"
    },
    {
        question: "Qual empresa desenvolveu o jogo 'The Legend of Zelda'?",
        answers: ["Sony", "Microsoft", "Sega", "Nintendo"],
        correct: "Nintendo"
    },
    {
        question: "Qual é o nome do protagonista de 'The Legend of Zelda'?",
        answers: ["Zelda", "Link", "Ganondorf", "Epona"],
        correct: "Link"
    },
    {
        question: "Em 'Super Mario Bros', qual é o nome do irmão do Mario?",
        answers: ["Luigi", "Wario", "Waluigi", "Yoshi"],
        correct: "Luigi"
    },
    {
        question: "Qual empresa desenvolveu o jogo 'Final Fantasy'?",
        answers: ["Square Enix", "Capcom", "Konami", "Bandai Namco"],
        correct: "Square Enix"
    },
    {
        question: "Em 'The Witcher 3', qual é o nome do protagonista?",
        answers: ["Geralt de Rívia", "Ciri", "Yennefer", "Triss"],
        correct: "Geralt de Rívia"
    },
    {
        question: "Qual é o nome do protagonista de 'God of War' (2018)?",
        answers: ["Kratos", "Atreus", "Baldur", "Thor"],
        correct: "Kratos"
    },
    {
        question: "Em 'Among Us', quantos jogadores podem jogar em uma partida?",
        answers: ["4-15 jogadores", "2-10 jogadores", "6-12 jogadores", "8-20 jogadores"],
        correct: "4-15 jogadores"
    },
    {
        question: "Qual é o nome do protagonista de 'Persona 5'?",
        answers: ["Ren Amamiya", "Ryuji Sakamoto", "Ann Takamaki", "Yusuke Kitagawa"],
        correct: "Ren Amamiya"
    },
    {
        question: "Em 'Fortnite', qual é o nome do evento que acontece no final de cada temporada?",
        answers: ["Evento Final", "The End", "Temporada Final", "Evento Especial"],
        correct: "The End"
    },
    {
        question: "Em 'Pokémon', qual é o tipo do Pikachu?",
        answers: ["Água", "Elétrico", "Fogo", "Terra"],
        correct: "Elétrico"
    },
    {
        question: "Em 'Pokémon', qual é o tipo do Charizard?",
        answers: ["Fogo/Voador", "Fogo", "Fogo/Terra", "Fogo/Água"],
        correct: "Fogo/Voador"
    },
    {
        question: "Em 'Genshin Impact', qual é o nome do protagonista masculino?",
        answers: ["Aether", "Lumine", "Paimon", "Diluc"],
        correct: "Aether"
    },
    {
        question: "Em 'League of Legends', qual é o nome do campeão conhecido como 'O Rei Destruído'?",
        answers: ["Viego", "Thresh", "Mordekaiser", "Yorick"],
        correct: "Viego"
    },
    {
        question: "Em 'Dark Souls', qual é o nome do primeiro chefe do jogo?",
        answers: ["Asylum Demon", "Gwyn", "Ornstein", "Artorias"],
        correct: "Asylum Demon"
    },
    {
        question: "Em 'The Elder Scrolls V: Skyrim', qual é o nome do dragão que você enfrenta no início?",
        answers: ["Alduin", "Paarthurnax", "Odahviing", "Durnehviir"],
        correct: "Alduin"
    },
    
    // Novas Perguntas de Jogos
    {
        question: "Qual é o nome do protagonista de 'Red Dead Redemption 2'?",
        answers: ["Arthur Morgan", "John Marston", "Dutch van der Linde", "Micah Bell"],
        correct: "Arthur Morgan"
    },
    {
        question: "Em 'The Last of Us', qual é o nome da protagonista?",
        answers: ["Ellie", "Sarah", "Tess", "Marlene"],
        correct: "Ellie"
    },
    {
        question: "Qual empresa desenvolveu o jogo 'Hollow Knight'?",
        answers: ["Team Cherry", "Supergiant Games", "Playdead", "Heart Machine"],
        correct: "Team Cherry"
    },
    {
        question: "Em 'Overwatch', qual é o nome do personagem que tem um hamster como companheiro?",
        answers: ["Wrecking Ball", "D.Va", "Junkrat", "Roadhog"],
        correct: "Wrecking Ball"
    },
    {
        question: "Qual é o nome do protagonista de 'Assassin's Creed' (primeiro jogo)?",
        answers: ["Altaïr Ibn-La'Ahad", "Ezio Auditore", "Connor Kenway", "Edward Kenway"],
        correct: "Altaïr Ibn-La'Ahad"
    },
    {
        question: "Em 'Terraria', qual é o nome do chefe final do modo normal?",
        answers: ["Wall of Flesh", "Moon Lord", "Plantera", "Golem"],
        correct: "Wall of Flesh"
    },
    {
        question: "Qual é o nome do protagonista de 'Horizon Zero Dawn'?",
        answers: ["Aloy", "Rost", "Sylens", "Erend"],
        correct: "Aloy"
    },
    {
        question: "Em 'Valorant', quantos agentes existem por time em uma partida?",
        answers: ["5 agentes", "4 agentes", "6 agentes", "3 agentes"],
        correct: "5 agentes"
    },
    {
        question: "Qual é o nome do protagonista de 'Doom' (2016)?",
        answers: ["Doom Slayer", "Doomguy", "Doom Marine", "Doom Warrior"],
        correct: "Doom Slayer"
    },
    {
        question: "Em 'Stardew Valley', qual é o nome da cidade onde o jogo se passa?",
        answers: ["Pelican Town", "Stardew Town", "Farmville", "Harvest Town"],
        correct: "Pelican Town"
    },
    {
        question: "Qual empresa desenvolveu o jogo 'Cuphead'?",
        answers: ["Studio MDHR", "Team Cherry", "Supergiant Games", "Heart Machine"],
        correct: "Studio MDHR"
    },
    {
        question: "Em 'Resident Evil', qual é o nome do protagonista principal da série?",
        answers: ["Chris Redfield", "Leon Kennedy", "Jill Valentine", "Claire Redfield"],
        correct: "Chris Redfield"
    },
    {
        question: "Qual é o nome do protagonista de 'Uncharted'?",
        answers: ["Nathan Drake", "Victor Sullivan", "Elena Fisher", "Sam Drake"],
        correct: "Nathan Drake"
    },
    {
        question: "Em 'Fallout', qual é o nome da empresa que criou os Vaults?",
        answers: ["Vault-Tec", "RobCo", "Poseidon Energy", "General Atomics"],
        correct: "Vault-Tec"
    },
    {
        question: "Qual é o nome do protagonista de 'Tomb Raider' (reboot 2013)?",
        answers: ["Lara Croft", "Sam Nishimura", "Reyes", "Jonah Maiava"],
        correct: "Lara Croft"
    },
    {
        question: "Em 'Counter-Strike', qual é o nome do mapa mais famoso?",
        answers: ["Dust II", "Mirage", "Inferno", "Nuke"],
        correct: "Dust II"
    },
    {
        question: "Qual é o nome do protagonista de 'Bioshock Infinite'?",
        answers: ["Booker DeWitt", "Jack", "Subject Delta", "Elizabeth"],
        correct: "Booker DeWitt"
    },
    {
        question: "Em 'Hades', qual é o nome do protagonista?",
        answers: ["Zagreus", "Hades", "Thanatos", "Megaera"],
        correct: "Zagreus"
    },
    {
        question: "Qual é o nome do protagonista de 'Mass Effect'?",
        answers: ["Commander Shepard", "Garrus Vakarian", "Liara T'Soni", "Tali'Zorah"],
        correct: "Commander Shepard"
    },
    {
        question: "Em 'Dead by Daylight', quantos sobreviventes jogam contra 1 assassino?",
        answers: ["4 sobreviventes", "3 sobreviventes", "5 sobreviventes", "2 sobreviventes"],
        correct: "4 sobreviventes"
    },
    {
        question: "Qual é o nome do protagonista de 'Metro 2033'?",
        answers: ["Artyom", "Miller", "Khan", "Bourbon"],
        correct: "Artyom"
    },
    {
        question: "Em 'Borderlands', qual é o nome do planeta onde o jogo se passa?",
        answers: ["Pandora", "Elpis", "Promethea", "Athenas"],
        correct: "Pandora"
    },
    {
        question: "Qual é o nome do protagonista de 'Dishonored'?",
        answers: ["Corvo Attano", "Daud", "Emily Kaldwin", "The Outsider"],
        correct: "Corvo Attano"
    },
    {
        question: "Em 'Apex Legends', quantos jogadores formam um esquadrão?",
        answers: ["3 jogadores", "4 jogadores", "2 jogadores", "5 jogadores"],
        correct: "3 jogadores"
    },
    {
        question: "Qual é o nome do protagonista de 'Control'?",
        answers: ["Jesse Faden", "Dylan Faden", "Emily Pope", "Arish"],
        correct: "Jesse Faden"
    },
    {
        question: "Em 'Subnautica', qual é o nome do planeta aquático onde o jogo se passa?",
        answers: ["Planeta 4546B", "Planeta Aqua", "Planeta Oceano", "Planeta Água"],
        correct: "Planeta 4546B"
    },
    {
        question: "Qual é o nome do protagonista de 'Death Stranding'?",
        answers: ["Sam Porter Bridges", "Fragile", "Mama", "Die-Hardman"],
        correct: "Sam Porter Bridges"
    },
    {
        question: "Em 'Rocket League', quantos jogadores por time no modo padrão?",
        answers: ["3 jogadores", "2 jogadores", "4 jogadores", "5 jogadores"],
        correct: "3 jogadores"
    },
    {
        question: "Qual é o nome do protagonista de 'Sekiro: Shadows Die Twice'?",
        answers: ["Sekiro", "Genichiro", "Isshin", "Emma"],
        correct: "Sekiro"
    },
    {
        question: "Em 'Celeste', qual é o nome da protagonista?",
        answers: ["Madeline", "Theo", "Badeline", "Granny"],
        correct: "Madeline"
    },
    {
        question: "Qual é o nome do protagonista de 'NieR: Automata'?",
        answers: ["2B", "9S", "A2", "Pod 042"],
        correct: "2B"
    },
    
    // Call of Duty
    {
        question: "Em 'Call of Duty: Modern Warfare', qual é o nome do protagonista principal?",
        answers: ["Captain Price", "Soap MacTavish", "Ghost", "Gaz"],
        correct: "Soap MacTavish"
    },
    {
        question: "Qual é o nome do modo multiplayer mais popular de 'Call of Duty'?",
        answers: ["Team Deathmatch", "Search and Destroy", "Domination", "Free-for-All"],
        correct: "Team Deathmatch"
    },
    {
        question: "Em 'Call of Duty: Black Ops', qual é o nome do protagonista?",
        answers: ["Alex Mason", "Frank Woods", "Jason Hudson", "Victor Reznov"],
        correct: "Alex Mason"
    },
    {
        question: "Qual empresa desenvolve a série 'Call of Duty'?",
        answers: ["Activision", "Electronic Arts", "Ubisoft", "Take-Two Interactive"],
        correct: "Activision"
    },
    {
        question: "Em 'Call of Duty: Warzone', quantos jogadores podem jogar em uma partida?",
        answers: ["150 jogadores", "100 jogadores", "200 jogadores", "50 jogadores"],
        correct: "150 jogadores"
    },
    {
        question: "Qual é o nome do personagem icônico de 'Call of Duty' conhecido como 'Ghost'?",
        answers: ["Simon Riley", "John Price", "Soap MacTavish", "Gaz"],
        correct: "Simon Riley"
    },
    {
        question: "Em 'Call of Duty: Modern Warfare 2', qual é o nome do vilão principal?",
        answers: ["General Shepherd", "Vladimir Makarov", "Imran Zakhaev", "Khaled Al-Asad"],
        correct: "General Shepherd"
    },
    {
        question: "Qual é o nome do modo de jogo cooperativo em 'Call of Duty: Black Ops'?",
        answers: ["Zombies", "Spec Ops", "Survival", "Campaign"],
        correct: "Zombies"
    },
    {
        question: "Em 'Call of Duty: Advanced Warfare', qual é o nome do protagonista?",
        answers: ["Jack Mitchell", "Gideon", "Irons", "Cormack"],
        correct: "Jack Mitchell"
    },
    {
        question: "Qual é o nome do mapa mais famoso de 'Call of Duty: Modern Warfare'?",
        answers: ["Nuketown", "Rust", "Shipment", "Dust"],
        correct: "Shipment"
    },
    
    // PERGUNTAS ADICIONAIS POR CATEGORIA
    
    // Clássicos (16 perguntas adicionais - total 20)
    {
        question: "Em 'Pac-Man', quantos fantasmas perseguem o protagonista?",
        answers: ["3 fantasmas", "4 fantasmas", "5 fantasmas", "6 fantasmas"],
        correct: "4 fantasmas"
    },
    {
        question: "Qual é o nome do primeiro jogo da série 'Super Mario Bros'?",
        answers: ["Super Mario Bros", "Super Mario World", "Super Mario 64", "Mario Bros"],
        correct: "Super Mario Bros"
    },
    {
        question: "Em 'Tetris', quantas peças diferentes existem?",
        answers: ["5 peças", "6 peças", "7 peças", "8 peças"],
        correct: "7 peças"
    },
    {
        question: "Qual empresa desenvolveu o jogo 'Donkey Kong'?",
        answers: ["Sega", "Atari", "Nintendo", "Capcom"],
        correct: "Nintendo"
    },
    {
        question: "Em 'Space Invaders', qual é o objetivo principal?",
        answers: ["Destruir naves alienígenas", "Coletar moedas", "Salvar prisioneiros", "Explorar planetas"],
        correct: "Destruir naves alienígenas"
    },
    {
        question: "Qual é o nome do protagonista de 'Sonic the Hedgehog'?",
        answers: ["Tails", "Sonic", "Knuckles", "Shadow"],
        correct: "Sonic"
    },
    {
        question: "Em 'Pong', quantos jogadores podem jogar simultaneamente?",
        answers: ["1 jogador", "2 jogadores", "3 jogadores", "4 jogadores"],
        correct: "2 jogadores"
    },
    {
        question: "Qual é o nome do console da Nintendo lançado em 1985?",
        answers: ["Game Boy", "Nintendo 64", "Nintendo Entertainment System (NES)", "Super Nintendo"],
        correct: "Nintendo Entertainment System (NES)"
    },
    {
        question: "Em 'Galaga', qual é o nome da nave do jogador?",
        answers: ["Fighter", "Galaga", "Space Ship", "Star Fighter"],
        correct: "Fighter"
    },
    {
        question: "Qual é o nome do primeiro jogo da série 'The Legend of Zelda'?",
        answers: ["A Link to the Past", "Ocarina of Time", "The Legend of Zelda", "Breath of the Wild"],
        correct: "The Legend of Zelda"
    },
    {
        question: "Em 'Frogger', qual é o objetivo do jogo?",
        answers: ["Atravessar a estrada e o rio", "Coletar frutas", "Derrotar inimigos", "Resolver puzzles"],
        correct: "Atravessar a estrada e o rio"
    },
    {
        question: "Qual empresa desenvolveu o jogo 'Street Fighter II'?",
        answers: ["SNK", "Capcom", "Namco", "Sega"],
        correct: "Capcom"
    },
    {
        question: "Em 'Centipede', qual é o inimigo principal?",
        answers: ["Aranha", "Centopéia", "Escorpião", "Formiga"],
        correct: "Centopéia"
    },
    {
        question: "Qual é o nome do primeiro jogo da série 'Mega Man'?",
        answers: ["Mega Man 2", "Mega Man X", "Mega Man", "Mega Man Zero"],
        correct: "Mega Man"
    },
    {
        question: "Em 'Duck Hunt', qual é a arma usada para atirar nos patos?",
        answers: ["Pistola de luz (Zapper)", "Controle", "Teclado", "Mouse"],
        correct: "Pistola de luz (Zapper)"
    },
    {
        question: "Qual é o nome do primeiro jogo da série 'Castlevania'?",
        answers: ["Castlevania: Symphony of the Night", "Castlevania", "Castlevania III", "Castlevania II"],
        correct: "Castlevania"
    },
    
    // RPG (5 perguntas adicionais - total 20)
    {
        question: "Em 'Dragon Quest', qual é o nome do protagonista clássico?",
        answers: ["Hero", "Erdrick", "Slime", "Dragon"],
        correct: "Hero"
    },
    {
        question: "Qual é o nome do sistema de batalha por turnos em 'Final Fantasy'?",
        answers: ["Active Time Battle", "Turn-Based Battle", "Real-Time Battle", "Command Battle"],
        correct: "Active Time Battle"
    },
    {
        question: "Em 'Chrono Trigger', qual é o nome do protagonista?",
        answers: ["Crono", "Marle", "Lucca", "Frog"],
        correct: "Crono"
    },
    {
        question: "Qual é o nome do jogo RPG que popularizou o sistema de 'Job System'?",
        answers: ["Final Fantasy V", "Final Fantasy III", "Final Fantasy Tactics", "Bravely Default"],
        correct: "Final Fantasy III"
    },
    {
        question: "Em 'Persona', qual é o nome do sistema que combina RPG com simulação social?",
        answers: ["Social Link", "Confidant", "Social Stats", "Calendar System"],
        correct: "Social Link"
    },
    
    // Ação/Aventura (11 perguntas adicionais - total 20)
    {
        question: "Em 'Prince of Persia', qual é a principal mecânica de gameplay?",
        answers: ["Parkour e acrobacias", "Combate", "Exploração", "Puzzles"],
        correct: "Parkour e acrobacias"
    },
    {
        question: "Qual é o nome do protagonista de 'Jak and Daxter'?",
        answers: ["Jak", "Daxter", "Samos", "Keira"],
        correct: "Jak"
    },
    {
        question: "Em 'Ratchet & Clank', qual é a arma mais icônica?",
        answers: ["OmniWrench", "Blaster", "R.Y.N.O.", "Wrench"],
        correct: "OmniWrench"
    },
    {
        question: "Qual é o nome do protagonista de 'Sly Cooper'?",
        answers: ["Sly Cooper", "Bentley", "Murray", "Carmelita"],
        correct: "Sly Cooper"
    },
    {
        question: "Em 'Infamous', qual é o poder principal do protagonista?",
        answers: ["Eletricidade", "Fogo", "Gelo", "Terra"],
        correct: "Eletricidade"
    },
    {
        question: "Qual é o nome do protagonista de 'Spider-Man' (2018)?",
        answers: ["Peter Parker", "Miles Morales", "Gwen Stacy", "Mary Jane"],
        correct: "Peter Parker"
    },
    {
        question: "Em 'Batman: Arkham', qual é o nome do sistema de combate?",
        answers: ["FreeFlow Combat", "Combo System", "Stealth Combat", "Counter System"],
        correct: "FreeFlow Combat"
    },
    {
        question: "Qual é o nome do protagonista de 'Shadow of the Colossus'?",
        answers: ["Wander", "Mono", "Agro", "Dormin"],
        correct: "Wander"
    },
    {
        question: "Em 'Assassin's Creed', qual é o nome da organização secreta?",
        answers: ["Templários", "Assassinos", "Ordem dos Assassinos", "Irmandade"],
        correct: "Ordem dos Assassinos"
    },
    {
        question: "Qual é o nome do protagonista de 'Infamous: Second Son'?",
        answers: ["Delsin Rowe", "Cole MacGrath", "Zeke", "Kessler"],
        correct: "Delsin Rowe"
    },
    {
        question: "Em 'Tomb Raider', qual é a principal arma de Lara Croft?",
        answers: ["Pistolas", "Arco", "Rifle", "Faca"],
        correct: "Pistolas"
    },
    
    // Battle Royale (19 perguntas adicionais - total 20)
    {
        question: "Em 'PUBG', quantos jogadores competem em uma partida?",
        answers: ["100 jogadores", "99 jogadores", "101 jogadores", "98 jogadores"],
        correct: "100 jogadores"
    },
    {
        question: "Qual é o nome do mapa original de 'PUBG'?",
        answers: ["Erangel", "Miramar", "Vikendi", "Sanhok"],
        correct: "Erangel"
    },
    {
        question: "Em 'Apex Legends', qual é o nome do modo Battle Royale?",
        answers: ["Battle Royale", "Apex Games", "Champion", "Squad"],
        correct: "Apex Games"
    },
    {
        question: "Qual é o nome do evento que reduz a área jogável em Battle Royale?",
        answers: ["Storm", "Circle", "Zone", "Safe Zone"],
        correct: "Circle"
    },
    {
        question: "Em 'Fortnite', qual é o nome do modo Battle Royale?",
        answers: ["Fortnite Battle Royale", "Save the World", "Creative", "Arena"],
        correct: "Fortnite Battle Royale"
    },
    {
        question: "Qual é o nome do item que permite reviver aliados em 'Apex Legends'?",
        answers: ["Phoenix Kit", "Shield Battery", "Syringe", "Respawn Beacon"],
        correct: "Respawn Beacon"
    },
    {
        question: "Em 'Warzone', qual é o nome do sistema de renascimento?",
        answers: ["Gulag", "Buy Station", "Loadout", "Contract"],
        correct: "Gulag"
    },
    {
        question: "Qual é o nome do veículo mais comum em 'PUBG'?",
        answers: ["UAZ", "Buggy", "Motorcycle", "Boat"],
        correct: "UAZ"
    },
    {
        question: "Em 'Fortnite', quantos jogadores por esquadrão no modo padrão?",
        answers: ["4 jogadores", "3 jogadores", "2 jogadores", "Solo"],
        correct: "4 jogadores"
    },
    {
        question: "Qual é o nome do item que revela a localização dos inimigos em 'PUBG'?",
        answers: ["Scope", "Red Dot", "UAV", "Flare Gun"],
        correct: "Flare Gun"
    },
    {
        question: "Em 'Apex Legends', qual é o nome da área final do mapa?",
        answers: ["Ring", "Circle", "Zone", "Final Circle"],
        correct: "Ring"
    },
    {
        question: "Qual é o nome do sistema de loot em 'Warzone'?",
        answers: ["Loadout Drops", "Buy Stations", "Contracts", "Loot Boxes"],
        correct: "Buy Stations"
    },
    {
        question: "Em 'Fortnite', qual é o nome do evento que acontece quando restam poucos jogadores?",
        answers: ["Final Circle", "Storm", "End Game", "Victory Royale"],
        correct: "End Game"
    },
    {
        question: "Qual é o nome do modo solo em Battle Royale?",
        answers: ["Solo", "Single", "Alone", "One"],
        correct: "Solo"
    },
    {
        question: "Em 'PUBG', qual é o nome do sistema de ranking?",
        answers: ["Tier", "Rank", "Division", "Rating"],
        correct: "Tier"
    },
    {
        question: "Qual é o nome do item que permite construir em 'Fortnite'?",
        answers: ["Materials", "Resources", "Wood", "Building Materials"],
        correct: "Materials"
    },
    {
        question: "Em 'Apex Legends', qual é o nome do sistema de ping?",
        answers: ["Ping System", "Communication Wheel", "Mark System", "Callout System"],
        correct: "Ping System"
    },
    {
        question: "Qual é o nome do veículo aéreo em 'Warzone'?",
        answers: ["Helicopter", "Plane", "Drone", "Chopper"],
        correct: "Helicopter"
    },
    {
        question: "Em 'Fortnite', qual é o nome do evento que acontece no início da partida?",
        answers: ["Bus", "Battle Bus", "Drop", "Spawn"],
        correct: "Battle Bus"
    },
    
    // Call of Duty (10 perguntas adicionais - total 20)
    {
        question: "Em 'Call of Duty', qual é o nome do modo de jogo onde você defende ondas de inimigos?",
        answers: ["Zombies", "Survival", "Spec Ops", "Horde Mode"],
        correct: "Zombies"
    },
    {
        question: "Qual é o nome do sistema de killstreak em 'Call of Duty'?",
        answers: ["Killstreak", "Scorestreak", "Reward", "Bonus"],
        correct: "Killstreak"
    },
    {
        question: "Em 'Call of Duty: Warzone', qual é o nome do sistema de renascimento?",
        answers: ["Gulag", "Buy Back", "Respawn", "Revive"],
        correct: "Gulag"
    },
    {
        question: "Qual é o nome do modo de jogo onde você captura pontos no mapa?",
        answers: ["Domination", "Hardpoint", "Control", "Capture the Flag"],
        correct: "Domination"
    },
    {
        question: "Em 'Call of Duty', qual é o nome do sistema de criação de armas?",
        answers: ["Gunsmith", "Weapon Customization", "Loadout", "Armory"],
        correct: "Gunsmith"
    },
    {
        question: "Qual é o nome do modo de jogo onde você planta/desarma uma bomba?",
        answers: ["Search and Destroy", "Demolition", "Sabotage", "Bomb"],
        correct: "Search and Destroy"
    },
    {
        question: "Em 'Call of Duty: Black Ops', qual é o nome do modo Zombies mais famoso?",
        answers: ["Kino der Toten", "Nacht der Untoten", "Five", "Ascension"],
        correct: "Kino der Toten"
    },
    {
        question: "Qual é o nome do sistema de progressão de armas em 'Call of Duty'?",
        answers: ["Weapon Level", "Gunsmith", "Attachment Unlock", "Progression"],
        correct: "Weapon Level"
    },
    {
        question: "Em 'Call of Duty', qual é o nome do modo de jogo com objetivos?",
        answers: ["Objective", "Hardpoint", "Headquarters", "War"],
        correct: "Hardpoint"
    },
    {
        question: "Qual é o nome do sistema de camuflagem de armas em 'Call of Duty'?",
        answers: ["Camos", "Skins", "Weapon Camos", "Paint Jobs"],
        correct: "Camos"
    },
    
    // FPS (15 perguntas adicionais - total 20)
    {
        question: "Em 'Counter-Strike', qual é o nome do modo competitivo?",
        answers: ["Competitive", "Matchmaking", "Ranked", "Pro"],
        correct: "Competitive"
    },
    {
        question: "Qual é o nome do sistema de economia em 'Counter-Strike'?",
        answers: ["Buy Menu", "Economy", "Shop", "Buy System"],
        correct: "Economy"
    },
    {
        question: "Em 'Valorant', quantos agentes existem no jogo?",
        answers: ["20+ agentes", "15+ agentes", "10+ agentes", "25+ agentes"],
        correct: "20+ agentes"
    },
    {
        question: "Qual é o nome do sistema de habilidades em 'Valorant'?",
        answers: ["Abilities", "Skills", "Powers", "Ultimates"],
        correct: "Abilities"
    },
    {
        question: "Em 'Overwatch', quantos heróis existem por time?",
        answers: ["6 heróis", "5 heróis", "4 heróis", "7 heróis"],
        correct: "6 heróis"
    },
    {
        question: "Qual é o nome do modo de jogo principal de 'Overwatch'?",
        answers: ["Quick Play", "Competitive", "Arcade", "Custom"],
        correct: "Quick Play"
    },
    {
        question: "Em 'Doom', qual é o nome do sistema de combate?",
        answers: ["Glory Kill", "Rip and Tear", "Combat", "Kill System"],
        correct: "Glory Kill"
    },
    {
        question: "Qual é o nome do modo de jogo em 'Team Fortress 2'?",
        answers: ["Payload", "Capture the Flag", "Control Points", "King of the Hill"],
        correct: "Payload"
    },
    {
        question: "Em 'Rainbow Six Siege', quantos operadores existem por time?",
        answers: ["5 operadores", "4 operadores", "6 operadores", "3 operadores"],
        correct: "5 operadores"
    },
    {
        question: "Qual é o nome do sistema de destruição em 'Rainbow Six Siege'?",
        answers: ["Destructible Environment", "Breach", "Destroy", "Break"],
        correct: "Destructible Environment"
    },
    {
        question: "Em 'Titanfall', qual é o nome do robô gigante?",
        answers: ["Titan", "Mech", "Robot", "Giant"],
        correct: "Titan"
    },
    {
        question: "Qual é o nome do sistema de movimento em 'Titanfall'?",
        answers: ["Parkour", "Wall Running", "Movement System", "Mobility"],
        correct: "Wall Running"
    },
    {
        question: "Em 'Half-Life', qual é o nome do protagonista?",
        answers: ["Gordon Freeman", "Alyx Vance", "Barney Calhoun", "G-Man"],
        correct: "Gordon Freeman"
    },
    {
        question: "Qual é o nome do modo de jogo em 'Left 4 Dead'?",
        answers: ["Campaign", "Versus", "Survival", "Scavenge"],
        correct: "Campaign"
    },
    {
        question: "Em 'Quake', qual é o nome do modo de jogo mais popular?",
        answers: ["Deathmatch", "Capture the Flag", "Duel", "Team Deathmatch"],
        correct: "Deathmatch"
    },
    
    // Indie (13 perguntas adicionais - total 20)
    {
        question: "Qual empresa desenvolveu o jogo 'Undertale'?",
        answers: ["Toby Fox", "Team Cherry", "Supergiant Games", "Heart Machine"],
        correct: "Toby Fox"
    },
    {
        question: "Em 'Hollow Knight', qual é o nome do protagonista?",
        answers: ["The Knight", "Hornet", "Quirrel", "Zote"],
        correct: "The Knight"
    },
    {
        question: "Qual é o nome do jogo indie sobre uma menina escalando uma montanha?",
        answers: ["Celeste", "Ori", "Hollow Knight", "Cuphead"],
        correct: "Celeste"
    },
    {
        question: "Em 'Stardew Valley', qual é o objetivo principal?",
        answers: ["Gerenciar uma fazenda", "Explorar cavernas", "Fazer amigos", "Todos os anteriores"],
        correct: "Todos os anteriores"
    },
    {
        question: "Qual empresa desenvolveu o jogo 'Bastion'?",
        answers: ["Supergiant Games", "Team Cherry", "Playdead", "Heart Machine"],
        correct: "Supergiant Games"
    },
    {
        question: "Em 'Dead Cells', qual é o estilo de gameplay?",
        answers: ["Roguelike", "Metroidvania", "Platformer", "RPG"],
        correct: "Roguelike"
    },
    {
        question: "Qual é o nome do jogo indie sobre um garoto e sua sombra?",
        answers: ["Limbo", "Inside", "Little Nightmares", "Ori and the Blind Forest"],
        correct: "Limbo"
    },
    {
        question: "Em 'Shovel Knight', qual é a arma principal?",
        answers: ["Shovel", "Sword", "Lance", "Axe"],
        correct: "Shovel"
    },
    {
        question: "Qual é o nome do jogo indie sobre exploração espacial?",
        answers: ["Outer Wilds", "No Man's Sky", "Astroneer", "Subnautica"],
        correct: "Outer Wilds"
    },
    {
        question: "Em 'The Binding of Isaac', qual é o protagonista?",
        answers: ["Isaac", "Magdalene", "Cain", "Judas"],
        correct: "Isaac"
    },
    {
        question: "Qual é o nome do jogo indie sobre um gato explorando uma cidade?",
        answers: ["Stray", "Night in the Woods", "Cat Quest", "Gato Roboto"],
        correct: "Stray"
    },
    {
        question: "Em 'Hades', qual é o nome do estúdio desenvolvedor?",
        answers: ["Supergiant Games", "Team Cherry", "Playdead", "Heart Machine"],
        correct: "Supergiant Games"
    },
    {
        question: "Qual é o nome do jogo indie sobre um peixe explorando o oceano?",
        answers: ["Abzû", "Subnautica", "Aquaria", "Ecco the Dolphin"],
        correct: "Abzû"
    },
    
    // Terror (18 perguntas adicionais - total 20)
    {
        question: "Em 'Resident Evil', qual é o nome do vírus que causa os zumbis?",
        answers: ["T-Virus", "G-Virus", "C-Virus", "Uroboros"],
        correct: "T-Virus"
    },
    {
        question: "Qual é o nome do protagonista de 'Silent Hill'?",
        answers: ["Harry Mason", "James Sunderland", "Heather Mason", "Henry Townshend"],
        correct: "Harry Mason"
    },
    {
        question: "Em 'Outlast', qual é a arma principal do jogador?",
        answers: ["Câmera", "Lanterna", "Nenhuma", "Faca"],
        correct: "Câmera"
    },
    {
        question: "Qual é o nome do jogo de terror sobre um astronauta em uma estação espacial?",
        answers: ["Dead Space", "Alien: Isolation", "Prey", "System Shock"],
        correct: "Dead Space"
    },
    {
        question: "Em 'Amnesia: The Dark Descent', qual é o nome do protagonista?",
        answers: ["Daniel", "Alexander", "Agrippa", "Justine"],
        correct: "Daniel"
    },
    {
        question: "Qual é o nome do jogo de terror sobre uma família em uma casa assombrada?",
        answers: ["Visage", "Layers of Fear", "P.T.", "The Evil Within"],
        correct: "Visage"
    },
    {
        question: "Em 'The Evil Within', qual é o nome do protagonista?",
        answers: ["Sebastian Castellanos", "Joseph Oda", "Juli Kidman", "Ruvik"],
        correct: "Sebastian Castellanos"
    },
    {
        question: "Qual é o nome do jogo de terror sobre um pesadelo?",
        answers: ["Layers of Fear", "Amnesia", "Outlast", "Soma"],
        correct: "Layers of Fear"
    },
    {
        question: "Em 'Alien: Isolation', qual é o nome da protagonista?",
        answers: ["Amanda Ripley", "Ellen Ripley", "Dallas", "Lambert"],
        correct: "Amanda Ripley"
    },
    {
        question: "Qual é o nome do jogo de terror sobre um hospital?",
        answers: ["Outlast 2", "The Evil Within 2", "Silent Hill 2", "Visage"],
        correct: "Outlast 2"
    },
    {
        question: "Em 'Soma', qual é o nome do protagonista?",
        answers: ["Simon Jarrett", "Catherine Chun", "Mark Sarang", "David Munshi"],
        correct: "Simon Jarrett"
    },
    {
        question: "Qual é o nome do jogo de terror sobre um asilo?",
        answers: ["Outlast", "The Evil Within", "Silent Hill", "Resident Evil"],
        correct: "Outlast"
    },
    {
        question: "Em 'Until Dawn', quantos personagens jogáveis existem?",
        answers: ["8 personagens", "7 personagens", "6 personagens", "9 personagens"],
        correct: "8 personagens"
    },
    {
        question: "Qual é o nome do jogo de terror sobre um pesadelo de criança?",
        answers: ["Little Nightmares", "Inside", "Limbo", "Among the Sleep"],
        correct: "Little Nightmares"
    },
    {
        question: "Em 'Phasmophobia', qual é o objetivo principal?",
        answers: ["Identificar fantasmas", "Sobreviver", "Escapar", "Caçar"],
        correct: "Identificar fantasmas"
    },
    {
        question: "Qual é o nome do jogo de terror sobre um culto?",
        answers: ["Outlast 2", "The Evil Within 2", "Resident Evil 4", "Silent Hill"],
        correct: "Outlast 2"
    },
    {
        question: "Em 'The Last of Us', qual é o nome do fungo que causa a infecção?",
        answers: ["Cordyceps", "T-Virus", "G-Virus", "Uroboros"],
        correct: "Cordyceps"
    },
    {
        question: "Qual é o nome do jogo de terror sobre um navio?",
        answers: ["Soma", "Amnesia: The Dark Descent", "Call of Cthulhu", "The Sinking City"],
        correct: "Soma"
    },
    
    // Survival (19 perguntas adicionais - total 20)
    {
        question: "Em 'Minecraft', qual é o modo de jogo de sobrevivência?",
        answers: ["Survival Mode", "Creative Mode", "Adventure Mode", "Hardcore Mode"],
        correct: "Survival Mode"
    },
    {
        question: "Qual é o nome do jogo de sobrevivência em um planeta alienígena?",
        answers: ["Subnautica", "No Man's Sky", "Astroneer", "The Forest"],
        correct: "Subnautica"
    },
    {
        question: "Em 'The Forest', qual é o objetivo principal?",
        answers: ["Sobreviver e encontrar o filho", "Construir uma base", "Explorar", "Combater canibais"],
        correct: "Sobreviver e encontrar o filho"
    },
    {
        question: "Qual é o nome do jogo de sobrevivência com zumbis?",
        answers: ["7 Days to Die", "DayZ", "Project Zomboid", "State of Decay"],
        correct: "7 Days to Die"
    },
    {
        question: "Em 'Don't Starve', qual é o principal recurso que você precisa gerenciar?",
        answers: ["Fome", "Sanidade", "Vida", "Todos os anteriores"],
        correct: "Todos os anteriores"
    },
    {
        question: "Qual é o nome do jogo de sobrevivência em um mundo pós-apocalíptico?",
        answers: ["The Long Dark", "Frostpunk", "This War of Mine", "Sheltered"],
        correct: "The Long Dark"
    },
    {
        question: "Em 'Rust', qual é o objetivo principal?",
        answers: ["Sobreviver e construir", "Explorar", "Combater outros jogadores", "Todos os anteriores"],
        correct: "Todos os anteriores"
    },
    {
        question: "Qual é o nome do jogo de sobrevivência em um navio?",
        answers: ["Raft", "Subnautica", "The Forest", "Stranded Deep"],
        correct: "Raft"
    },
    {
        question: "Em 'Green Hell', qual é o ambiente do jogo?",
        answers: ["Floresta amazônica", "Deserto", "Tundra", "Ilha tropical"],
        correct: "Floresta amazônica"
    },
    {
        question: "Qual é o nome do jogo de sobrevivência com dinossauros?",
        answers: ["ARK: Survival Evolved", "The Isle", "Beast of Bermuda", "Path of Titans"],
        correct: "ARK: Survival Evolved"
    },
    {
        question: "Em 'Valheim', qual é o estilo do jogo?",
        answers: ["Viking", "Medieval", "Fantasia", "Futurista"],
        correct: "Viking"
    },
    {
        question: "Qual é o nome do jogo de sobrevivência em um mundo gelado?",
        answers: ["The Long Dark", "Frostpunk", "Icewind Dale", "Frozen State"],
        correct: "The Long Dark"
    },
    {
        question: "Em 'Conan Exiles', qual é o ambiente do jogo?",
        answers: ["Mundo de Conan", "Fantasia", "Medieval", "Pós-apocalíptico"],
        correct: "Mundo de Conan"
    },
    {
        question: "Qual é o nome do jogo de sobrevivência em um espaço sideral?",
        answers: ["Space Engineers", "Empyrion", "Astroneer", "No Man's Sky"],
        correct: "Space Engineers"
    },
    {
        question: "Em 'Grounded', qual é o tamanho do jogador?",
        answers: ["Tamanho de formiga", "Tamanho normal", "Gigante", "Microscópico"],
        correct: "Tamanho de formiga"
    },
    {
        question: "Qual é o nome do jogo de sobrevivência em um mundo aberto?",
        answers: ["The Forest", "Green Hell", "Stranded Deep", "Todos os anteriores"],
        correct: "Todos os anteriores"
    },
    {
        question: "Em 'This War of Mine', qual é o estilo do jogo?",
        answers: ["2D", "3D", "Isométrico", "Primeira pessoa"],
        correct: "2D"
    },
    {
        question: "Qual é o nome do jogo de sobrevivência com construção?",
        answers: ["Minecraft", "Terraria", "Starbound", "Todos os anteriores"],
        correct: "Todos os anteriores"
    },
    {
        question: "Em 'DayZ', qual é o objetivo principal?",
        answers: ["Sobreviver em um mundo com zumbis", "Construir uma base", "Explorar", "Combater outros jogadores"],
        correct: "Sobreviver em um mundo com zumbis"
    },
    
    // Esportes (19 perguntas adicionais - total 20)
    {
        question: "Em 'FIFA', qual é o nome do modo de carreira?",
        answers: ["Career Mode", "Manager Mode", "Player Career", "Todos os anteriores"],
        correct: "Todos os anteriores"
    },
    {
        question: "Qual é o nome do jogo de basquete mais popular?",
        answers: ["NBA 2K", "NBA Live", "Basketball", "Hoops"],
        correct: "NBA 2K"
    },
    {
        question: "Em 'Rocket League', qual é o objetivo do jogo?",
        answers: ["Marcar gols com carros", "Corrida", "Combate", "Exploração"],
        correct: "Marcar gols com carros"
    },
    {
        question: "Qual é o nome do jogo de futebol americano?",
        answers: ["Madden NFL", "NFL 2K", "Football", "Gridiron"],
        correct: "Madden NFL"
    },
    {
        question: "Em 'Tony Hawk's Pro Skater', qual é o objetivo principal?",
        answers: ["Fazer manobras e combos", "Corrida", "Combate", "Exploração"],
        correct: "Fazer manobras e combos"
    },
    {
        question: "Qual é o nome do jogo de tênis mais popular?",
        answers: ["Top Spin", "Virtua Tennis", "Tennis", "Wimbledon"],
        correct: "Top Spin"
    },
    {
        question: "Em 'WWE 2K', qual é o modo de jogo principal?",
        answers: ["Exhibition", "Career Mode", "Universe Mode", "Todos os anteriores"],
        correct: "Todos os anteriores"
    },
    {
        question: "Qual é o nome do jogo de golfe mais popular?",
        answers: ["PGA Tour", "Tiger Woods PGA Tour", "Golf", "The Golf Club"],
        correct: "PGA Tour"
    },
    {
        question: "Em 'F1', qual é o nome do modo de carreira?",
        answers: ["Career Mode", "My Team", "Championship", "Time Trial"],
        correct: "Career Mode"
    },
    {
        question: "Qual é o nome do jogo de beisebol mais popular?",
        answers: ["MLB The Show", "R.B.I. Baseball", "Baseball", "The Show"],
        correct: "MLB The Show"
    },
    {
        question: "Em 'Forza Horizon', qual é o estilo do jogo?",
        answers: ["Corrida em mundo aberto", "Corrida em pista", "Simulação", "Arcade"],
        correct: "Corrida em mundo aberto"
    },
    {
        question: "Qual é o nome do jogo de hóquei no gelo?",
        answers: ["NHL", "EA Sports NHL", "Hockey", "Ice Hockey"],
        correct: "NHL"
    },
    {
        question: "Em 'Gran Turismo', qual é o estilo do jogo?",
        answers: ["Simulação de corrida", "Arcade", "Mundo aberto", "Combate"],
        correct: "Simulação de corrida"
    },
    {
        question: "Qual é o nome do jogo de boxe mais popular?",
        answers: ["Fight Night", "Boxing", "Punch-Out!!", "Real Boxing"],
        correct: "Fight Night"
    },
    {
        question: "Em 'Mario Kart', quantos jogadores podem jogar simultaneamente?",
        answers: ["4 jogadores", "2 jogadores", "8 jogadores", "12 jogadores"],
        correct: "4 jogadores"
    },
    {
        question: "Qual é o nome do jogo de vôlei?",
        answers: ["Volleyball", "Spike Volleyball", "Beach Volleyball", "Volleyball Nations"],
        correct: "Spike Volleyball"
    },
    {
        question: "Em 'Dirt Rally', qual é o estilo do jogo?",
        answers: ["Rally", "Circuito", "Drift", "Off-road"],
        correct: "Rally"
    },
    {
        question: "Qual é o nome do jogo de esqui?",
        answers: ["Steep", "SSX", "Ski", "Alpine Skiing"],
        correct: "Steep"
    },
    {
        question: "Em 'Pro Evolution Soccer', qual é o nome atual da série?",
        answers: ["eFootball", "PES", "FIFA", "Soccer"],
        correct: "eFootball"
    },
    
    // MOBA (19 perguntas adicionais - total 20)
    {
        question: "Em 'League of Legends', quantos campeões existem aproximadamente?",
        answers: ["150+ campeões", "100+ campeões", "200+ campeões", "50+ campeões"],
        correct: "150+ campeões"
    },
    {
        question: "Qual é o nome do mapa principal de 'League of Legends'?",
        answers: ["Summoner's Rift", "Twisted Treeline", "Howling Abyss", "Crystal Scar"],
        correct: "Summoner's Rift"
    },
    {
        question: "Em 'Dota 2', quantos heróis existem aproximadamente?",
        answers: ["120+ heróis", "100+ heróis", "150+ heróis", "80+ heróis"],
        correct: "120+ heróis"
    },
    {
        question: "Qual é o nome do item mais caro em 'League of Legends'?",
        answers: ["Rabadon's Deathcap", "Infinity Edge", "Trinity Force", "Zhonya's Hourglass"],
        correct: "Rabadon's Deathcap"
    },
    {
        question: "Em 'Dota 2', qual é o nome do modo de jogo principal?",
        answers: ["All Pick", "Ranked Matchmaking", "Turbo", "Ability Draft"],
        correct: "All Pick"
    },
    {
        question: "Qual é o nome do sistema de runas em 'League of Legends'?",
        answers: ["Runes", "Masteries", "Runes Reforged", "Keystones"],
        correct: "Runes Reforged"
    },
    {
        question: "Em 'Heroes of the Storm', quantos heróis existem?",
        answers: ["90+ heróis", "70+ heróis", "100+ heróis", "50+ heróis"],
        correct: "90+ heróis"
    },
    {
        question: "Qual é o nome do objetivo principal em MOBAs?",
        answers: ["Destruir o Nexus/Ancient", "Matar heróis", "Coletar recursos", "Controlar território"],
        correct: "Destruir o Nexus/Ancient"
    },
    {
        question: "Em 'League of Legends', qual é o nome das rotas?",
        answers: ["Top, Jungle, Mid, ADC, Support", "Top, Mid, Bot", "Lane 1, 2, 3", "Esquerda, Centro, Direita"],
        correct: "Top, Jungle, Mid, ADC, Support"
    },
    {
        question: "Qual é o nome do sistema de níveis em MOBAs?",
        answers: ["Level System", "Experience", "Gold", "Items"],
        correct: "Level System"
    },
    {
        question: "Em 'Dota 2', qual é o nome do sistema de atributos?",
        answers: ["Strength, Agility, Intelligence", "Attack, Defense, Magic", "Power, Speed, Health", "Damage, Armor, Mana"],
        correct: "Strength, Agility, Intelligence"
    },
    {
        question: "Qual é o nome do modo de jogo ARAM em 'League of Legends'?",
        answers: ["All Random All Mid", "All Rush All Mid", "All Round All Mid", "All Rank All Mid"],
        correct: "All Random All Mid"
    },
    {
        question: "Em 'Smite', qual é a perspectiva do jogo?",
        answers: ["Terceira pessoa", "Primeira pessoa", "Isométrica", "Top-down"],
        correct: "Terceira pessoa"
    },
    {
        question: "Qual é o nome do sistema de compra de itens em MOBAs?",
        answers: ["Shop", "Store", "Vendor", "Merchant"],
        correct: "Shop"
    },
    {
        question: "Em 'League of Legends', qual é o nome do sistema de ranking?",
        answers: ["Ranked", "Ladder", "League", "Division"],
        correct: "Ranked"
    },
    {
        question: "Qual é o nome do modo de jogo Turbo em 'Dota 2'?",
        answers: ["Turbo Mode", "Fast Mode", "Quick Match", "Speed Mode"],
        correct: "Turbo Mode"
    },
    {
        question: "Em 'Heroes of the Storm', qual é a principal diferença?",
        answers: ["Sem itens, talentos", "Com itens", "Sem níveis", "Com runas"],
        correct: "Sem itens, talentos"
    },
    {
        question: "Qual é o nome do sistema de jungla em MOBAs?",
        answers: ["Jungle", "Forest", "Wild", "Neutral"],
        correct: "Jungle"
    },
    {
        question: "Em 'League of Legends', qual é o nome do sistema de invocadores?",
        answers: ["Summoner Spells", "Abilities", "Skills", "Powers"],
        correct: "Summoner Spells"
    },
    
    // Multiplayer (19 perguntas adicionais - total 20)
    {
        question: "Em 'Among Us', quantos jogadores podem jogar em uma partida?",
        answers: ["4-15 jogadores", "2-10 jogadores", "6-12 jogadores", "8-20 jogadores"],
        correct: "4-15 jogadores"
    },
    {
        question: "Qual é o nome do modo de jogo cooperativo em 'Left 4 Dead'?",
        answers: ["Campaign", "Versus", "Survival", "Scavenge"],
        correct: "Campaign"
    },
    {
        question: "Em 'Overcooked', qual é o objetivo principal?",
        answers: ["Cozinhar em equipe", "Sobreviver", "Explorar", "Combater"],
        correct: "Cozinhar em equipe"
    },
    {
        question: "Qual é o nome do jogo de party game mais popular?",
        answers: ["Mario Party", "Jackbox Games", "Fall Guys", "Among Us"],
        correct: "Mario Party"
    },
    {
        question: "Em 'Gang Beasts', qual é o objetivo?",
        answers: ["Lutar e sobreviver", "Correr", "Construir", "Explorar"],
        correct: "Lutar e sobreviver"
    },
    {
        question: "Qual é o nome do modo de jogo Battle Royale em 'Fall Guys'?",
        answers: ["Battle Royale", "Race", "Survival", "Team"],
        correct: "Race"
    },
    {
        question: "Em 'It Takes Two', quantos jogadores são necessários?",
        answers: ["2 jogadores", "1 jogador", "3 jogadores", "4 jogadores"],
        correct: "2 jogadores"
    },
    {
        question: "Qual é o nome do jogo de party game sobre quedas?",
        answers: ["Fall Guys", "Gang Beasts", "Human: Fall Flat", "Party Animals"],
        correct: "Fall Guys"
    },
    {
        question: "Em 'Monaco: What's Yours Is Mine', qual é o objetivo?",
        answers: ["Roubar em equipe", "Sobreviver", "Explorar", "Combater"],
        correct: "Roubar em equipe"
    },
    {
        question: "Qual é o nome do modo de jogo cooperativo em 'Borderlands'?",
        answers: ["Co-op", "Multiplayer", "Campaign", "Raid"],
        correct: "Co-op"
    },
    {
        question: "Em 'Keep Talking and Nobody Explodes', qual é o objetivo?",
        answers: ["Desarmar bomba em equipe", "Sobreviver", "Explorar", "Combater"],
        correct: "Desarmar bomba em equipe"
    },
    {
        question: "Qual é o nome do jogo de party game sobre física?",
        answers: ["Human: Fall Flat", "Gang Beasts", "Totally Accurate Battle Simulator", "Goat Simulator"],
        correct: "Human: Fall Flat"
    },
    {
        question: "Em 'Lovers in a Dangerous Spacetime', quantos jogadores podem jogar?",
        answers: ["1-4 jogadores", "2-4 jogadores", "1-2 jogadores", "2-6 jogadores"],
        correct: "1-4 jogadores"
    },
    {
        question: "Qual é o nome do modo de jogo cooperativo em 'Payday 2'?",
        answers: ["Heist", "Raid", "Mission", "Campaign"],
        correct: "Heist"
    },
    {
        question: "Em 'TowerFall Ascension', qual é o objetivo?",
        answers: ["Combate em arena", "Sobreviver", "Explorar", "Construir"],
        correct: "Combate em arena"
    },
    {
        question: "Qual é o nome do jogo de party game sobre dança?",
        answers: ["Just Dance", "Dance Central", "Dance Dance Revolution", "Beat Saber"],
        correct: "Just Dance"
    },
    {
        question: "Em 'Crawl', quantos jogadores podem jogar?",
        answers: ["1-4 jogadores", "2-4 jogadores", "1-2 jogadores", "2-6 jogadores"],
        correct: "1-4 jogadores"
    },
    {
        question: "Qual é o nome do modo de jogo cooperativo em 'Trine'?",
        answers: ["Co-op", "Multiplayer", "Campaign", "Adventure"],
        correct: "Co-op"
    },
    {
        question: "Em 'Overcooked 2', quantos jogadores podem jogar?",
        answers: ["1-4 jogadores", "2-4 jogadores", "1-2 jogadores", "2-6 jogadores"],
        correct: "1-4 jogadores"
    },
    
    // Perguntas de Jogos de Luta
    {
        question: "Qual franquia de jogos de luta popularizou o uso de combos complexos de vários hits?",
        answers: ["The King of Fighters", "Mortal Kombat", "Street Fighter", "Killer Instinct"],
        correct: "Street Fighter"
    },
    {
        question: "Qual jogo de luta é conhecido pelo seu sistema de 'Fatalities' e violência gráfica?",
        answers: ["Tekken", "Soulcalibur", "Mortal Kombat", "Street Fighter"],
        correct: "Mortal Kombat"
    },
    {
        question: "Em Street Fighter, qual é o nome do golpe especial de Ryu e Ken (bola de fogo)?",
        answers: ["Shoryuken", "Tatsumaki Senpukyaku", "Hadouken", "Sonic Boom"],
        correct: "Hadouken"
    },
    {
        question: "Qual série de jogos de luta utiliza armas brancas como elemento central do combate?",
        answers: ["Tekken", "Virtua Fighter", "Soulcalibur", "Dead or Alive"],
        correct: "Soulcalibur"
    },
    {
        question: "Qual jogo de luta foi um dos pioneiros no uso de gráficos poligonais (3D)?",
        answers: ["Street Fighter II", "Tekken", "Virtua Fighter", "Mortal Kombat 3"],
        correct: "Virtua Fighter"
    },
    {
        question: "Em The King of Fighters, quantos personagens compõem uma equipe padrão?",
        answers: ["2", "3", "1", "4"],
        correct: "3"
    },
    {
        question: "Qual o nome do famoso uppercut com salto de Ryu e Ken em Street Fighter?",
        answers: ["Hadouken", "Tatsumaki", "Shoryuken", "Focus Attack"],
        correct: "Shoryuken"
    },
    {
        question: "Em Tekken, qual o nome do torneio em que os lutadores competem?",
        answers: ["World Fighting Tournament", "King of the Iron Fist Tournament", "Ultimate Fighting Championship", "Street Fighter League"],
        correct: "King of the Iron Fist Tournament"
    },
    {
        question: "Qual jogo de luta é conhecido por ter um sistema de combate mais focado em 'grappling' (agarrar/luta de chão)?",
        answers: ["Dragon Ball FighterZ", "Soulcalibur", "Dead or Alive", "Virtua Fighter"],
        correct: "Virtua Fighter"
    },
    {
        question: "Qual franquia da SNK é conhecida por ter personagens como Kyo Kusanagi e Iori Yagami?",
        answers: ["Samurai Shodown", "Fatal Fury", "The King of Fighters (KOF)", "Garou: Mark of the Wolves"],
        correct: "The King of Fighters (KOF)"
    },
    {
        question: "Em Mortal Kombat, o que é um 'Brutality'?",
        answers: ["Um golpe especial", "Um finalizador rápido e violento", "Um movimento defensivo", "Um ataque de projétil"],
        correct: "Um finalizador rápido e violento"
    },
    {
        question: "Qual jogo de luta tem um sistema de 'Parry' que permite anular o dano do ataque inimigo?",
        answers: ["Mortal Kombat", "Street Fighter III: 3rd Strike", "Tekken 7", "Dragon Ball FighterZ"],
        correct: "Street Fighter III: 3rd Strike"
    },
    {
        question: "Qual o nome do movimento de esmagamento de armadura em Tekken 7?",
        answers: ["Rage Art", "Power Crush", "Heat Dash", "Bound"],
        correct: "Power Crush"
    },
    {
        question: "Qual série de jogos de luta é desenvolvida pela Team Ninja e conhecida pela mecânica de 'Hold' (agarrar/reversão)?",
        answers: ["Tekken", "Soulcalibur", "Dead or Alive (DOA)", "Guilty Gear"],
        correct: "Dead or Alive (DOA)"
    },
    {
        question: "Em Street Fighter, qual personagem é famoso pelo golpe 'Sonic Boom'?",
        answers: ["E. Honda", "Guile", "Blanka", "Vega"],
        correct: "Guile"
    },
    {
        question: "Qual jogo de luta usa o sistema de combate 3x3 com assistências de personagens?",
        answers: ["Street Fighter V", "Tekken 8", "Marvel vs. Capcom / Dragon Ball FighterZ", "Mortal Kombat 1"],
        correct: "Marvel vs. Capcom / Dragon Ball FighterZ"
    },
    {
        question: "Qual o nome do protagonista de Fatal Fury, que aparece em The King of Fighters?",
        answers: ["Ryo Sakazaki", "Haohmaru", "Terry Bogard", "Kyo Kusanagi"],
        correct: "Terry Bogard"
    },
    {
        question: "Em Mortal Kombat, quem é o deus do trovão protetor da Terra?",
        answers: ["Liu Kang", "Sub-Zero", "Raiden", "Shao Kahn"],
        correct: "Raiden"
    },
    {
        question: "Qual jogo de luta é conhecido por seu sistema de 'Wall Carry' (combos que levam o inimigo até a parede)?",
        answers: ["Street Fighter", "Tekken", "Mortal Kombat", "Killer Instinct"],
        correct: "Tekken"
    },
    {
        question: "Qual série de jogos de luta é desenvolvida pela Arc System Works e conhecida por gráficos em cel-shading?",
        answers: ["Tekken", "Soulcalibur", "Guilty Gear / BlazBlue", "Dead or Alive"],
        correct: "Guilty Gear / BlazBlue"
    },
    {
        question: "Em Street Fighter, qual personagem se transforma em um gigante verde elétrico?",
        answers: ["Zangief", "Blanka", "Dhalsim", "Dee Jay"],
        correct: "Blanka"
    },
    {
        question: "Em Mortal Kombat, o que é um 'Friendship'?",
        answers: ["Um finalizador violento", "Um movimento amigável no final da luta", "Um ataque de projétil", "Um golpe especial"],
        correct: "Um movimento amigável no final da luta"
    },
    {
        question: "Qual jogo de luta é conhecido pelo seu sistema de 'Tag-Team' (troca de personagens) em tempo real?",
        answers: ["Mortal Kombat X", "Street Fighter Alpha", "Tekken Tag Tournament", "Virtua Fighter 5"],
        correct: "Tekken Tag Tournament"
    },
    {
        question: "Em The King of Fighters, quem é o famoso líder da Equipe Japonesa?",
        answers: ["Goro Daimon", "Benimaru Nikaido", "Kyo Kusanagi", "Ryo Sakazaki"],
        correct: "Kyo Kusanagi"
    },
    {
        question: "Qual série de jogos de luta utiliza o sistema de 'Ring Out' (sair da arena) como forma de derrota?",
        answers: ["Tekken", "Dead or Alive", "Soulcalibur", "Street Fighter"],
        correct: "Soulcalibur"
    },
    {
        question: "Qual jogo de luta introduziu o conceito de 'Super Combo Gauge'?",
        answers: ["Mortal Kombat II", "Street Fighter Alpha", "Tekken 3", "The King of Fighters '95"],
        correct: "Street Fighter Alpha"
    },
    {
        question: "Em Tekken, qual personagem é conhecido por seu 'Mishimia Fighting Style'?",
        answers: ["Paul Phoenix", "Jin Kazama / Kazuya Mishima", "King", "Eddy Gordo"],
        correct: "Jin Kazama / Kazuya Mishima"
    },
    {
        question: "Qual jogo de luta permite aos jogadores usar 'Transformações' que mudam drasticamente o moveset?",
        answers: ["Street Fighter V", "Mortal Kombat 11", "Dragon Ball FighterZ", "Tekken 7"],
        correct: "Dragon Ball FighterZ"
    },
    {
        question: "Em Dead or Alive, qual o nome do sistema que permite reversões automáticas de golpes?",
        answers: ["Parry", "Hold System", "Block", "Stun"],
        correct: "Hold System"
    },
    {
        question: "Qual franquia de jogos de luta é conhecida por seus personagens com design 'anime'?",
        answers: ["Tekken", "Mortal Kombat", "Guilty Gear / BlazBlue", "Virtua Fighter"],
        correct: "Guilty Gear / BlazBlue"
    },
    {
        question: "Em Mortal Kombat, quem é o ninja que usa gelo?",
        answers: ["Scorpion", "Reptile", "Sub-Zero", "Smoke"],
        correct: "Sub-Zero"
    },
    {
        question: "Em Street Fighter, o que é um 'V-Skill'?",
        answers: ["Um golpe especial forte", "Uma técnica única que carrega o V-Gauge", "Um ataque de projétil", "Um movimento defensivo"],
        correct: "Uma técnica única que carrega o V-Gauge"
    },
    {
        question: "Qual jogo de luta é conhecido por ter um urso e um canguru como personagens?",
        answers: ["Mortal Kombat", "Tekken (Kuma e Roger)", "Street Fighter", "Killer Instinct"],
        correct: "Tekken (Kuma e Roger)"
    },
    {
        question: "Qual o nome da série de jogos de luta da SNK que se passa no Japão feudal?",
        answers: ["The King of Fighters", "Fatal Fury", "Samurai Shodown", "Art of Fighting"],
        correct: "Samurai Shodown"
    },
    {
        question: "Em Soulcalibur, qual o nome da espada maligna que corrompe seus usuários?",
        answers: ["Soul Blade", "Soul Edge", "Soul Calibur", "Soul Reaver"],
        correct: "Soul Edge"
    },
    {
        question: "Qual jogo de luta foi o primeiro a usar o 'Drive System' (Drive Impact, Drive Rush) em sua jogabilidade?",
        answers: ["Tekken 7", "Mortal Kombat 11", "Street Fighter 6", "Guilty Gear Strive"],
        correct: "Street Fighter 6"
    },
    {
        question: "Em Tekken, quem é o famoso lutador de capoeira?",
        answers: ["King", "Eddy Gordo", "Hwoarang", "Lei Wulong"],
        correct: "Eddy Gordo"
    },
    {
        question: "Qual jogo de luta é conhecido por ter personagens da Marvel e da Capcom em um crossover?",
        answers: ["Capcom vs. SNK", "Marvel vs. Capcom", "Street Fighter X Tekken", "Injustice"],
        correct: "Marvel vs. Capcom"
    },
    {
        question: "Em Mortal Kombat, o que é um 'X-Ray' ou 'Krusching Blow'?",
        answers: ["Um movimento defensivo", "Um ataque devastador com visão de ossos quebrando", "Um item de cura", "Um ataque de projétil"],
        correct: "Um ataque devastador com visão de ossos quebrando"
    },
    {
        question: "Qual jogo de luta utiliza um sistema de 'Instinct Mode' (Modo Instinto) para bônus de combate?",
        answers: ["Tekken 7", "Killer Instinct", "Street Fighter V", "Dead or Alive 6"],
        correct: "Killer Instinct"
    },
    {
        question: "Em Street Fighter, quem é o vilão que usa uma garra afiada e máscara?",
        answers: ["M. Bison", "Sagat", "Vega", "Balrog"],
        correct: "Vega"
    },
    {
        question: "Qual jogo de luta introduziu o conceito de 'Max Mode' (Modo Maximização)?",
        answers: ["Fatal Fury", "The King of Fighters '97", "Art of Fighting", "Samurai Shodown"],
        correct: "The King of Fighters '97"
    },
    {
        question: "Em Tekken, qual é a principal unidade de medida para o dano?",
        answers: ["Life Points", "Hit Points (HP)", "Rage", "Health Bar"],
        correct: "Health Bar"
    },
    {
        question: "Qual jogo de luta se passa no universo da DC Comics com heróis e vilões?",
        answers: ["Mortal Kombat vs. DC Universe", "Injustice: Gods Among Us", "Marvel vs. Capcom", "Killer Instinct"],
        correct: "Injustice: Gods Among Us"
    },
    {
        question: "Em Soulcalibur, qual personagem usa uma espada gigante e é o 'herói' da franquia?",
        answers: ["Nightmare", "Mitsurugi", "Siegfried", "Ivy"],
        correct: "Siegfried"
    },
    {
        question: "Qual franquia de jogos de luta é conhecida por seu estilo gráfico 'Pixel Art' nostálgico?",
        answers: ["Tekken", "Mortal Kombat 1", "The King of Fighters (anteriores)", "Street Fighter V"],
        correct: "The King of Fighters (anteriores)"
    },
    {
        question: "Em Mortal Kombat, quem é o ninja que usa fogo?",
        answers: ["Sub-Zero", "Scorpion", "Rain", "Smoke"],
        correct: "Scorpion"
    },
    {
        question: "Qual o nome do movimento de Street Fighter V que permite aos jogadores cancelar ataques em troca de barra de V-Gauge?",
        answers: ["EX Move", "V-Reversal", "Crush Counter", "V-Trigger"],
        correct: "V-Trigger"
    },
    {
        question: "Em Tekken, qual personagem é famoso por seus '10 Hit Combos' pré-programados?",
        answers: ["Bryan Fury", "Hwoarang", "Law", "Todos os anteriores"],
        correct: "Todos os anteriores"
    },
    {
        question: "Qual jogo de luta é conhecido por seu sistema de 'Clash' (colisão de golpes) no universo DC?",
        answers: ["Mortal Kombat 11", "Injustice", "Tekken 7", "Street Fighter V"],
        correct: "Injustice"
    },
    {
        question: "Em Street Fighter, quem é o mestre de Ryu e Ken?",
        answers: ["Gouken", "Chun-Li", "Sagat", "Akuma"],
        correct: "Gouken"
    },
    {
        question: "Qual franquia de jogos de luta utiliza o sistema de 'Rage Art' e 'Rage Drive'?",
        answers: ["Street Fighter", "Mortal Kombat", "Tekken", "Guilty Gear"],
        correct: "Tekken"
    },
    {
        question: "Em Mortal Kombat, qual personagem usa correntes e um anzol como arma?",
        answers: ["Sub-Zero", "Scorpion", "Ermac", "Reptile"],
        correct: "Scorpion"
    },
    {
        question: "Qual jogo de luta da SNK tem foco em combate lento e baseado em um medidor de 'Power'?",
        answers: ["The King of Fighters", "Fatal Fury", "Samurai Shodown", "Art of Fighting"],
        correct: "Samurai Shodown"
    },
    {
        question: "Qual jogo de luta tem a mecânica de 'Heat' para combos agressivos?",
        answers: ["Street Fighter 6", "Tekken 8", "Mortal Kombat 1", "Guilty Gear Strive"],
        correct: "Tekken 8"
    },
    {
        question: "Qual série de jogos de luta é conhecida por seus gráficos 2D de alta resolução e animações fluidas?",
        answers: ["Tekken", "Mortal Kombat", "Guilty Gear / BlazBlue", "Virtua Fighter"],
        correct: "Guilty Gear / BlazBlue"
    },
    {
        question: "Em Street Fighter, qual o nome do golpe de rodopio aéreo de Chun-Li?",
        answers: ["Kikoken", "Spinning Bird Kick", "Lightning Kick", "Hyakuretsukyaku"],
        correct: "Spinning Bird Kick"
    },
    {
        question: "Qual jogo de luta tem um modo 'Krpyt' para desbloquear itens e lore?",
        answers: ["Tekken", "Mortal Kombat", "Soulcalibur", "Street Fighter"],
        correct: "Mortal Kombat"
    },
    {
        question: "Em Tekken, qual personagem é um leopardo mascarado e lutador de Lucha Libre?",
        answers: ["Law", "King", "Yoshimitsu", "Jack"],
        correct: "King"
    },
    {
        question: "Qual jogo de luta da SNK foi o primeiro a permitir que os jogadores selecionassem equipes de três personagens?",
        answers: ["Fatal Fury", "Art of Fighting", "The King of Fighters '94", "Samurai Shodown"],
        correct: "The King of Fighters '94"
    },
    {
        question: "Em Soulcalibur, qual o nome da espada purificadora que protege o mundo?",
        answers: ["Soul Edge", "Soul Calibur", "Soul Reaver", "Soul Blade"],
        correct: "Soul Calibur"
    },
    {
        question: "Qual jogo de luta utiliza um sistema de 'Drive Gauge' com 6 barras para movimentos agressivos e defensivos?",
        answers: ["Tekken 8", "Street Fighter 6", "Guilty Gear Strive", "Mortal Kombat 1"],
        correct: "Street Fighter 6"
    },
    {
        question: "Em Mortal Kombat, qual personagem usa a técnica de teletransporte e lança o grito 'Get over here!'?",
        answers: ["Raiden", "Sub-Zero", "Scorpion", "Liu Kang"],
        correct: "Scorpion"
    },
    {
        question: "Qual franquia de jogos de luta é conhecida por seus 'Endings' (finais) que se cruzam na história principal?",
        answers: ["Street Fighter", "Tekken", "Mortal Kombat", "Dead or Alive"],
        correct: "Tekken"
    },
    {
        question: "Qual jogo de luta é conhecido por seu sistema de 'Potemkin Buster' (agarrão) icônico?",
        answers: ["Street Fighter", "Tekken", "Guilty Gear", "Mortal Kombat"],
        correct: "Guilty Gear"
    },
    {
        question: "Em Street Fighter, qual personagem é o vilão principal e líder da Shadaloo?",
        answers: ["Akuma", "Sagat", "M. Bison", "Gill"],
        correct: "M. Bison"
    },
    {
        question: "Qual jogo de luta introduziu o conceito de 'Custom Combos' (combos personalizados) no medidor?",
        answers: ["Street Fighter II", "Street Fighter Alpha 2", "Tekken 3", "Mortal Kombat 3"],
        correct: "Street Fighter Alpha 2"
    },
    {
        question: "Em Tekken, qual é a principal motivação de Heihachi Mishima?",
        answers: ["Ganhar dinheiro", "Conquistar o mundo", "Jogar seu filho (e neto) de um penhasco", "Achar sua esposa"],
        correct: "Jogar seu filho (e neto) de um penhasco"
    },
    {
        question: "Qual jogo de luta da SNK tem a mecânica de 'Rage Gauge' (medidor de raiva) que aumenta o dano?",
        answers: ["The King of Fighters", "Art of Fighting", "Samurai Shodown", "Fatal Fury"],
        correct: "Samurai Shodown"
    },
    {
        question: "Em Dead or Alive, qual o nome do sistema de fases com múltiplos níveis e 'Danger Zones'?",
        answers: ["Arena Break", "Multi-Tier Stages", "Ring Out", "Hold System"],
        correct: "Multi-Tier Stages"
    },
    {
        question: "Em Mortal Kombat, qual personagem é um monge Shaolin que usa um chapéu de lâmina?",
        answers: ["Kung Lao", "Liu Kang", "Raiden", "Jax"],
        correct: "Kung Lao"
    },
    {
        question: "Qual jogo de luta é conhecido por seu sistema de 'Roman Cancel' para estender combos?",
        answers: ["Street Fighter V", "Tekken 7", "Guilty Gear", "Mortal Kombat 11"],
        correct: "Guilty Gear"
    },
    {
        question: "Em Tekken, qual o nome do principal antagonista da franquia?",
        answers: ["Yoshimitsu", "Jin Kazama", "Heihachi Mishima", "Kazuya Mishima"],
        correct: "Heihachi Mishima"
    },
    {
        question: "Qual jogo de luta permite aos jogadores usar 'Assistência' de personagens chamados 'Kameos'?",
        answers: ["Tekken 8", "Street Fighter 6", "Mortal Kombat 1", "Dragon Ball FighterZ"],
        correct: "Mortal Kombat 1"
    },
    {
        question: "Qual franquia de jogos de luta popularizou o combate em 3D, mas com foco em movimentos laterais (Side-stepping)?",
        answers: ["Virtua Fighter", "Soulcalibur", "Tekken", "Dead or Alive"],
        correct: "Tekken"
    },
    {
        question: "Em Street Fighter, qual personagem é famoso pelo seu 'Spinning Piledriver' (agarrão aéreo)?",
        answers: ["E. Honda", "Zangief", "Dhalsim", "Balrog"],
        correct: "Zangief"
    },
    {
        question: "Em Mortal Kombat, o que é um 'Mercy'?",
        answers: ["Um golpe finalizador", "Um movimento que revive o oponente com pouca vida", "Uma animação de vitória", "Um ataque de projétil"],
        correct: "Um movimento que revive o oponente com pouca vida"
    },
    {
        question: "Qual jogo de luta introduziu o sistema de 'Crush Counter' (Contra-Ataque de Esmagamento)?",
        answers: ["Tekken 7", "Street Fighter V", "Mortal Kombat 11", "Guilty Gear Strive"],
        correct: "Street Fighter V"
    },
    {
        question: "Em Tekken, quem é o famoso lutador que usa um machado e é um ninja/robô?",
        answers: ["King", "Raven", "Yoshimitsu", "Gigas"],
        correct: "Yoshimitsu"
    },
    {
        question: "Qual série de jogos de luta é conhecida por ter uma alta velocidade de jogo e uso de combos aéreos?",
        answers: ["Street Fighter", "Tekken", "Killer Instinct / Dragon Ball FighterZ", "Virtua Fighter"],
        correct: "Killer Instinct / Dragon Ball FighterZ"
    },
    {
        question: "Em Soulcalibur, qual personagem é uma guerreira oriental que usa um bastão?",
        answers: ["Ivy", "Kilik", "Taki", "Xianghua"],
        correct: "Kilik"
    },
    {
        question: "Qual jogo de luta permite aos jogadores usar a barra de 'Ki' para aumentar o poder de seus ataques?",
        answers: ["Street Fighter", "Tekken", "Dragon Ball FighterZ", "Injustice"],
        correct: "Dragon Ball FighterZ"
    },
    {
        question: "Em Mortal Kombat, quem é o ninja que usa fumaça e invisibilidade?",
        answers: ["Rain", "Noob Saibot", "Smoke", "Ermac"],
        correct: "Smoke"
    },
    {
        question: "Qual o nome da franquia da Capcom que utiliza o sistema de combate 3x3 e assistências?",
        answers: ["Street Fighter", "Capcom vs. SNK", "Marvel vs. Capcom", "Darkstalkers"],
        correct: "Marvel vs. Capcom"
    },
    {
        question: "Em Tekken, qual o nome da forma demoníaca de Kazuya e Jin?",
        answers: ["Devil Gene", "Rage Art", "Power Crush", "Mishima Curse"],
        correct: "Devil Gene"
    },
    {
        question: "Qual jogo de luta utiliza o sistema de 'Drive Parry' para recuperar Drive Gauge e vida temporária?",
        answers: ["Tekken 8", "Street Fighter 6", "Mortal Kombat 1", "Guilty Gear Strive"],
        correct: "Street Fighter 6"
    },
    {
        question: "Em The King of Fighters, quem é o famoso mestre de Karatê Kyokugenryu?",
        answers: ["Kyo Kusanagi", "Iori Yagami", "Ryo Sakazaki", "Terry Bogard"],
        correct: "Ryo Sakazaki"
    },
    {
        question: "Qual jogo de luta é conhecido por ter 'C-C-C-C-Combo Breaker!' em sua jogabilidade?",
        answers: ["Mortal Kombat", "Tekken", "Killer Instinct", "Street Fighter"],
        correct: "Killer Instinct"
    },
    {
        question: "Em Dead or Alive, qual personagem é conhecido por seu estilo de luta 'Jeet Kune Do'?",
        answers: ["Hayabusa", "Jann Lee", "Kasumi", "Tina"],
        correct: "Jann Lee"
    },
    {
        question: "Qual franquia de jogos de luta é conhecida por seus diálogos pré-luta exclusivos entre personagens?",
        answers: ["Street Fighter", "Tekken", "Mortal Kombat / Injustice", "Soulcalibur"],
        correct: "Mortal Kombat / Injustice"
    },
    {
        question: "Em Street Fighter, quem é o lutador de Muay Thai com uma cicatriz no peito?",
        answers: ["Balrog", "Sagat", "E. Honda", "Adon"],
        correct: "Sagat"
    },
    {
        question: "Qual jogo de luta introduziu o conceito de 'Drive Impact' para absorver hits e contra-atacar?",
        answers: ["Tekken 8", "Street Fighter 6", "Mortal Kombat 1", "Guilty Gear Strive"],
        correct: "Street Fighter 6"
    },
    {
        question: "Em Tekken, qual personagem é um lutador de wrestling (Lucha Libre) que usa uma máscara de leopardo?",
        answers: ["Craig Marduk", "King", "Armor King", "Ambos B e C"],
        correct: "Ambos B e C"
    },
    {
        question: "Qual jogo de luta é conhecido por seu sistema de 'Awakening' (Despertar) para aumentar os atributos no final da luta?",
        answers: ["Street Fighter V", "Mortal Kombat 11", "Dragon Ball FighterZ / Guilty Gear", "Tekken 7"],
        correct: "Dragon Ball FighterZ / Guilty Gear"
    },
    {
        question: "Em Soulcalibur, qual personagem é o vilão que possui a Soul Edge e tem um braço demoníaco?",
        answers: ["Ivy", "Siegfried", "Nightmare", "Astaroth"],
        correct: "Nightmare"
    },
    {
        question: "Qual franquia de jogos de luta popularizou o uso de sprites digitalizados de atores reais?",
        answers: ["Street Fighter", "Mortal Kombat", "Tekken", "Killer Instinct"],
        correct: "Mortal Kombat"
    },
    {
        question: "Em Street Fighter, qual o nome do golpe especial de E. Honda (série de socos rápidos)?",
        answers: ["Hundred Hand Slap", "Super Zutsuki", "Oicho Throw", "Sumo Splash"],
        correct: "Hundred Hand Slap"
    },
    {
        question: "Em The King of Fighters, quem é a icônica lutadora de roupas vermelhas e artes marciais chinesas?",
        answers: ["Mai Shiranui", "Yuri Sakazaki", "Athena Asamiya", "King"],
        correct: "Mai Shiranui"
    },
    {
        question: "Em Tekken, qual o nome do sistema que permite revidar um golpe em 3D (agarrar/parry)?",
        answers: ["Parry", "Reversal / Catch", "Sidestep", "Rage Art"],
        correct: "Reversal / Catch"
    },
    {
        question: "Qual jogo de luta tem um sistema de 'Meters' (medidores) de barra de ataque e barra de defesa?",
        answers: ["Tekken 7", "Street Fighter 6", "Guilty Gear Strive", "Mortal Kombat 11"],
        correct: "Mortal Kombat 11"
    }
];

// 2.5 Adicionar categorias às perguntas
const categoryMap = {
    // Clássicos
    0: "Clássicos", 1: "Clássicos", 2: "Clássicos", 3: "Clássicos", 4: "RPG",
    // RPG e Ação
    5: "RPG", 6: "Ação/Aventura", 7: "Multiplayer", 8: "RPG", 9: "Battle Royale",
    // Pokémon e RPG
    10: "RPG", 11: "RPG", 12: "RPG", 13: "MOBA", 14: "RPG", 15: "RPG",
    // Ação/Aventura
    16: "Ação/Aventura", 17: "Ação/Aventura", 18: "Indie", 19: "FPS", 20: "Ação/Aventura",
    21: "Indie", 22: "Ação/Aventura", 23: "FPS", 24: "FPS", 25: "Indie",
    26: "Indie", 27: "Terror", 28: "Ação/Aventura", 29: "RPG", 30: "Ação/Aventura",
    31: "FPS", 32: "RPG", 33: "Indie", 34: "RPG", 35: "Terror",
    36: "RPG", 37: "RPG", 38: "FPS", 39: "Indie", 40: "RPG",
    41: "Survival", 42: "Ação/Aventura", 43: "Esportes", 44: "Ação/Aventura", 45: "Indie",
    46: "RPG",
    // Call of Duty
    47: "Call of Duty", 48: "Call of Duty", 49: "Call of Duty", 50: "Call of Duty",
    51: "Call of Duty", 52: "Call of Duty", 53: "Call of Duty", 54: "Call of Duty",
    55: "Call of Duty", 56: "Call of Duty",
    // Novas perguntas adicionadas (índices 57 a 239)
    // Clássicos (16 perguntas - índices 57-72)
    57: "Clássicos", 58: "Clássicos", 59: "Clássicos", 60: "Clássicos", 61: "Clássicos", 62: "Clássicos", 63: "Clássicos", 64: "Clássicos",
    65: "Clássicos", 66: "Clássicos", 67: "Clássicos", 68: "Clássicos", 69: "Clássicos", 70: "Clássicos", 71: "Clássicos", 72: "Clássicos",
    // RPG (5 perguntas - índices 73-77)
    73: "RPG", 74: "RPG", 75: "RPG", 76: "RPG", 77: "RPG",
    // Ação/Aventura (11 perguntas - índices 78-88)
    78: "Ação/Aventura", 79: "Ação/Aventura", 80: "Ação/Aventura", 81: "Ação/Aventura", 82: "Ação/Aventura", 83: "Ação/Aventura",
    84: "Ação/Aventura", 85: "Ação/Aventura", 86: "Ação/Aventura", 87: "Ação/Aventura", 88: "Ação/Aventura",
    // Battle Royale (19 perguntas - índices 89-107)
    89: "Battle Royale", 90: "Battle Royale", 91: "Battle Royale", 92: "Battle Royale", 93: "Battle Royale", 94: "Battle Royale",
    95: "Battle Royale", 96: "Battle Royale", 97: "Battle Royale", 98: "Battle Royale", 99: "Battle Royale", 100: "Battle Royale",
    101: "Battle Royale", 102: "Battle Royale", 103: "Battle Royale", 104: "Battle Royale", 105: "Battle Royale", 106: "Battle Royale", 107: "Battle Royale",
    // Call of Duty (10 perguntas - índices 108-117)
    108: "Call of Duty", 109: "Call of Duty", 110: "Call of Duty", 111: "Call of Duty", 112: "Call of Duty",
    113: "Call of Duty", 114: "Call of Duty", 115: "Call of Duty", 116: "Call of Duty", 117: "Call of Duty",
    // FPS (15 perguntas - índices 118-132)
    118: "FPS", 119: "FPS", 120: "FPS", 121: "FPS", 122: "FPS", 123: "FPS", 124: "FPS", 125: "FPS",
    126: "FPS", 127: "FPS", 128: "FPS", 129: "FPS", 130: "FPS", 131: "FPS", 132: "FPS",
    // Indie (13 perguntas - índices 133-145)
    133: "Indie", 134: "Indie", 135: "Indie", 136: "Indie", 137: "Indie", 138: "Indie", 139: "Indie",
    140: "Indie", 141: "Indie", 142: "Indie", 143: "Indie", 144: "Indie", 145: "Indie",
    // Terror (18 perguntas - índices 146-163)
    146: "Terror", 147: "Terror", 148: "Terror", 149: "Terror", 150: "Terror", 151: "Terror", 152: "Terror", 153: "Terror",
    154: "Terror", 155: "Terror", 156: "Terror", 157: "Terror", 158: "Terror", 159: "Terror", 160: "Terror", 161: "Terror",
    162: "Terror", 163: "Terror",
    // Survival (19 perguntas - índices 164-182)
    164: "Survival", 165: "Survival", 166: "Survival", 167: "Survival", 168: "Survival", 169: "Survival", 170: "Survival",
    171: "Survival", 172: "Survival", 173: "Survival", 174: "Survival", 175: "Survival", 176: "Survival", 177: "Survival",
    178: "Survival", 179: "Survival", 180: "Survival", 181: "Survival", 182: "Survival",
    // Esportes (19 perguntas - índices 183-201)
    183: "Esportes", 184: "Esportes", 185: "Esportes", 186: "Esportes", 187: "Esportes", 188: "Esportes", 189: "Esportes",
    190: "Esportes", 191: "Esportes", 192: "Esportes", 193: "Esportes", 194: "Esportes", 195: "Esportes", 196: "Esportes",
    197: "Esportes", 198: "Esportes", 199: "Esportes", 200: "Esportes", 201: "Esportes",
    // MOBA (19 perguntas - índices 202-220)
    202: "MOBA", 203: "MOBA", 204: "MOBA", 205: "MOBA", 206: "MOBA", 207: "MOBA", 208: "MOBA",
    209: "MOBA", 210: "MOBA", 211: "MOBA", 212: "MOBA", 213: "MOBA", 214: "MOBA", 215: "MOBA",
    216: "MOBA", 217: "MOBA", 218: "MOBA", 219: "MOBA", 220: "MOBA",
    // Multiplayer (19 perguntas - índices 221-239)
    221: "Multiplayer", 222: "Multiplayer", 223: "Multiplayer", 224: "Multiplayer", 225: "Multiplayer", 226: "Multiplayer", 227: "Multiplayer",
    228: "Multiplayer", 229: "Multiplayer", 230: "Multiplayer", 231: "Multiplayer", 232: "Multiplayer", 233: "Multiplayer", 234: "Multiplayer",
    235: "Multiplayer", 236: "Multiplayer", 237: "Multiplayer", 238: "Multiplayer", 239: "Multiplayer",
    // Luta (100 perguntas - índices 240 a 339)
    240: "Luta", 241: "Luta", 242: "Luta", 243: "Luta", 244: "Luta", 245: "Luta", 246: "Luta", 247: "Luta", 248: "Luta", 249: "Luta",
    250: "Luta", 251: "Luta", 252: "Luta", 253: "Luta", 254: "Luta", 255: "Luta", 256: "Luta", 257: "Luta", 258: "Luta", 259: "Luta",
    260: "Luta", 261: "Luta", 262: "Luta", 263: "Luta", 264: "Luta", 265: "Luta", 266: "Luta", 267: "Luta", 268: "Luta", 269: "Luta",
    270: "Luta", 271: "Luta", 272: "Luta", 273: "Luta", 274: "Luta", 275: "Luta", 276: "Luta", 277: "Luta", 278: "Luta", 279: "Luta",
    280: "Luta", 281: "Luta", 282: "Luta", 283: "Luta", 284: "Luta", 285: "Luta", 286: "Luta", 287: "Luta", 288: "Luta", 289: "Luta",
    290: "Luta", 291: "Luta", 292: "Luta", 293: "Luta", 294: "Luta", 295: "Luta", 296: "Luta", 297: "Luta", 298: "Luta", 299: "Luta",
    300: "Luta", 301: "Luta", 302: "Luta", 303: "Luta", 304: "Luta", 305: "Luta", 306: "Luta", 307: "Luta", 308: "Luta", 309: "Luta",
    310: "Luta", 311: "Luta", 312: "Luta", 313: "Luta", 314: "Luta", 315: "Luta", 316: "Luta", 317: "Luta", 318: "Luta", 319: "Luta",
    320: "Luta", 321: "Luta", 322: "Luta", 323: "Luta", 324: "Luta", 325: "Luta", 326: "Luta", 327: "Luta", 328: "Luta", 329: "Luta",
    330: "Luta", 331: "Luta", 332: "Luta", 333: "Luta", 334: "Luta", 335: "Luta", 336: "Luta", 337: "Luta", 338: "Luta", 339: "Luta"
};

// Adiciona categorias às perguntas
questions.forEach((q, index) => {
    q.category = categoryMap[index] || "Geral";
});

// 3. Estado do Jogo
let currentQuestionIndex = 0;
let currentStreak = 0;
let highScore = 0;
let hasAnswered = false;
let questionsAnswered = 0;
let questionsAnsweredSet = new Set(); // Para rastrear perguntas únicas respondidas
let totalCorrect = 0; // Total de respostas corretas
let totalWrong = 0; // Total de respostas erradas
let filteredQuestions = [...questions]; // Perguntas filtradas por categoria
let isHardMode = false; // Modo difícil ativado
let timerInterval = null; // Interval do timer
let timeLeft = 30; // Tempo restante no timer
let soundsEnabled = true; // Sons habilitados
let currentAnswerButtons = []; // Botões de resposta atuais para navegação por teclado

// 4. Funções do LocalStorage
function loadHighScore() {
    const savedHighScore = localStorage.getItem("quizHighScore");
    if (savedHighScore !== null) {
        highScore = parseInt(savedHighScore, 10);
        highScoreSpan.textContent = highScore;
    } else {
        highScore = 0;
        highScoreSpan.textContent = "0";
    }
}

function saveHighScore() {
    if (currentStreak > highScore) {
        highScore = currentStreak;
        localStorage.setItem("quizHighScore", highScore.toString());
        highScoreSpan.textContent = highScore;
    }
}

// 4.5 Funções de Categoria e Filtro
function populateCategories() {
    const categories = [...new Set(questions.map(q => q.category))].sort();
    categoryFilter.innerHTML = '<option value="all">Todas as Categorias</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categoryFilter.appendChild(option);
    });
}

function filterQuestionsByCategory() {
    const selectedCategory = categoryFilter.value;
    if (selectedCategory === "all") {
        filteredQuestions = [...questions];
    } else {
        filteredQuestions = questions.filter(q => q.category === selectedCategory);
    }
    
    // Verifica se há perguntas na categoria selecionada
    if (filteredQuestions.length === 0) {
        alert(`Não há perguntas na categoria "${selectedCategory}". Por favor, selecione outra categoria.`);
        categoryFilter.value = "all";
        filteredQuestions = [...questions];
    }
    
    // Reseta o jogo quando muda categoria
    restartQuiz();
    
    // Garante que o índice está dentro do range
    if (currentQuestionIndex >= filteredQuestions.length) {
        currentQuestionIndex = 0;
    }
    
    // Limpa o set de perguntas respondidas para começar do zero com a nova categoria
    questionsAnsweredSet.clear();
}

// 4.6 Funções de Timer
function startTimer() {
    if (!isHardMode || !timerContainer) return;
    
    timeLeft = 30;
    timerContainer.classList.remove("hidden");
    updateTimerDisplay();
    
    if (timerInterval) clearInterval(timerInterval);
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            // Resposta automática como errada - pega uma resposta que não é a correta
            if (!hasAnswered && filteredQuestions[currentQuestionIndex]) {
                const question = filteredQuestions[currentQuestionIndex];
                const allButtons = answersContainer.querySelectorAll(".answer-btn");
                // Encontra uma resposta errada (não a correta)
                const wrongButton = Array.from(allButtons).find(btn => 
                    btn.dataset.answer !== question.correct
                );
                if (wrongButton) {
                    checkAnswer(wrongButton.dataset.answer, wrongButton);
                } else if (allButtons[0]) {
                    // Fallback: pega a primeira se não encontrar errada
                    checkAnswer(allButtons[0].dataset.answer, allButtons[0]);
                }
            }
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    if (timerContainer) {
        timerContainer.classList.add("hidden");
    }
}

function updateTimerDisplay() {
    if (!timerText || !timerProgress) return;
    
    timerText.textContent = timeLeft;
    
    // Atualiza círculo do timer
    const circumference = 2 * Math.PI * 45; // raio = 45 (283 aproximadamente)
    const progress = timeLeft / 30;
    const offset = circumference - (progress * circumference);
    
    // Garante que o stroke-dasharray está definido
    if (!timerProgress.style.strokeDasharray) {
        timerProgress.style.strokeDasharray = circumference;
    }
    
    timerProgress.style.strokeDashoffset = offset;
    
    // Muda cor quando tempo está acabando
    if (timeLeft <= 10) {
        timerProgress.style.stroke = "#f44336";
    } else if (timeLeft <= 20) {
        timerProgress.style.stroke = "#ff9800";
    } else {
        timerProgress.style.stroke = "#4caf50";
    }
}

// 4.7 Função para atualizar barra de progresso
function updateProgressBar() {
    if (!progressBar) return;
    const progress = (questionsAnsweredSet.size / filteredQuestions.length) * 100;
    progressBar.style.width = `${progress}%`;
}

// 4.8 Suporte a Teclado
function setupKeyboardSupport() {
    document.addEventListener('keydown', (e) => {
        // Ignora se estiver na tela de comemoração
        if (!celebrationScreen.classList.contains('hidden')) return;
        
        // Números 1-4 para selecionar respostas
        if (e.key >= '1' && e.key <= '4' && !hasAnswered && currentAnswerButtons.length > 0) {
            const index = parseInt(e.key) - 1;
            if (currentAnswerButtons[index]) {
                playClickSound();
                currentAnswerButtons[index].click();
            }
        }
        
        // Enter para próxima pergunta
        if (e.key === 'Enter' && hasAnswered && startButton.style.display !== 'none') {
            startButton.click();
        }
        
        // Espaço para iniciar
        if (e.key === ' ' && startButton.style.display !== 'none' && !hasAnswered) {
            e.preventDefault();
            startButton.click();
        }
    });
}

// 5. Funções do Jogo
function showQuestion() {
    // Verifica se todas as perguntas foram respondidas
    if (questionsAnsweredSet.size >= filteredQuestions.length || filteredQuestions.length === 0) {
        showCelebration();
        return;
    }

    // Garante que o índice está dentro do range
    if (currentQuestionIndex >= filteredQuestions.length) {
        currentQuestionIndex = 0;
    }

    // Encontra próxima pergunta não respondida usando índice do array filtrado
    // Cria um array de índices disponíveis (não respondidos)
    const availableIndices = [];
    for (let i = 0; i < filteredQuestions.length; i++) {
        if (!questionsAnsweredSet.has(i)) {
            availableIndices.push(i);
        }
    }
    
    // Se não há perguntas disponíveis, mostra comemoração
    if (availableIndices.length === 0) {
        showCelebration();
        return;
    }
    
    // Seleciona um índice aleatório das perguntas disponíveis
    const randomIndex = Math.floor(Math.random() * availableIndices.length);
    currentQuestionIndex = availableIndices[randomIndex];

    // Verifica se a pergunta existe
    if (!filteredQuestions[currentQuestionIndex]) {
        showCelebration();
        return;
    }

    const question = filteredQuestions[currentQuestionIndex];
    const questionContainer = document.getElementById("question-container");
    
    // Para o timer anterior
    stopTimer();
    
    // Remove decorações e atualiza pergunta (sem setTimeout para garantir sincronização)
    if (questionContainer) {
        questionContainer.style.opacity = "1";
        questionContainer.innerHTML = `<p id="question-text">${question.question}</p>`;
    }
    
    // Atualiza contador de progresso
    if (progressText) {
        progressText.textContent = `Pergunta ${questionsAnsweredSet.size + 1} de ${filteredQuestions.length}`;
    }
    
    // Atualiza barra de progresso
    updateProgressBar();
    
    // Limpa e cria botões imediatamente (sem setTimeout)
    if (answersContainer) {
        answersContainer.style.opacity = "1";
        answersContainer.innerHTML = "";
    }
    currentAnswerButtons = [];
    
    if (feedbackDiv) {
        feedbackDiv.textContent = "";
        feedbackDiv.className = "feedback";
    }
    
    hasAnswered = false;
    if (startButton) {
        startButton.style.display = "none";
    }

    // Embaralha as respostas para esta pergunta
    const shuffledAnswers = [...question.answers];
    for (let i = shuffledAnswers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledAnswers[i], shuffledAnswers[j]] = [shuffledAnswers[j], shuffledAnswers[i]];
    }

    // Cria botões de resposta dinamicamente com respostas embaralhadas
    shuffledAnswers.forEach((answer, index) => {
        const button = document.createElement("button");
        const letter = String.fromCharCode(65 + index); // A, B, C, D
        button.textContent = `${letter}) ${answer}`;
        button.classList.add("answer-btn");
        // Armazena a resposta no botão para comparação precisa
        button.dataset.answer = answer;
        button.addEventListener("click", () => {
            playClickSound();
            checkAnswer(answer, button);
        });
        if (answersContainer) {
            answersContainer.appendChild(button);
        }
        currentAnswerButtons.push(button);
    });
    
    // Inicia timer se modo difícil estiver ativo
    startTimer();
    
    // Foca no primeiro botão para navegação por teclado
    if (currentAnswerButtons[0]) {
        currentAnswerButtons[0].focus();
    }
}

function checkAnswer(selectedAnswer, button) {
    if (hasAnswered) return; // Previne múltiplos cliques
    
    // Verifica se a pergunta existe
    if (!filteredQuestions[currentQuestionIndex]) {
        return;
    }
    
    hasAnswered = true;
    const question = filteredQuestions[currentQuestionIndex];
    const allButtons = answersContainer.querySelectorAll(".answer-btn");
    
    // Desabilita todos os botões
    allButtons.forEach(btn => btn.disabled = true);

    // Encontra o botão correto usando dataset para comparação precisa
    const correctButton = Array.from(allButtons).find(btn => 
        btn.dataset.answer === question.correct
    );

    // Para o timer
    stopTimer();
    
    if (selectedAnswer === question.correct) {
        // Resposta correta
        currentStreak++;
        totalCorrect++;
        button.classList.add("correct");
        feedbackDiv.textContent = `✅ Correto! Streak: ${currentStreak}`;
        feedbackDiv.classList.add("correct");
        
        // Toca som de correto
        playCorrectSound();
        
        // Animação de pulse no streak
        currentStreakSpan.style.animation = "none";
        setTimeout(() => {
            currentStreakSpan.style.animation = "streakPulse 0.5s ease";
        }, 10);
        
        // Atualiza o recorde se necessário
        saveHighScore();
    } else {
        // Resposta errada
        currentStreak = 0;
        totalWrong++;
        button.classList.add("wrong");
        if (correctButton) {
            correctButton.classList.add("correct");
        }
        feedbackDiv.textContent = `❌ Errado! Streak zerado. A resposta correta era: ${question.correct}`;
        feedbackDiv.classList.add("wrong");
        
        // Toca som de erro
        playWrongSound();
    }

    // Atualiza o streak na tela
    currentStreakSpan.textContent = currentStreak;

    // Marca pergunta como respondida
    questionsAnsweredSet.add(currentQuestionIndex);
    questionsAnswered = questionsAnsweredSet.size;

    // Verifica se todas as perguntas foram respondidas
    if (questionsAnsweredSet.size >= filteredQuestions.length) {
        // Mostra tela de comemoração após um pequeno delay
        setTimeout(() => {
            showCelebration();
        }, 1500);
    } else {
        // Prepara para próxima pergunta (não precisa incrementar, pois showQuestion escolhe aleatoriamente)
        startButton.innerHTML = '<span class="button-emoji">🚀</span><span class="button-text">PRÓXIMA</span><span class="button-sparkles">✨</span>';
        startButton.style.display = "flex";
    }
}

// Função para mostrar tela de comemoração
function showCelebration() {
    // Para o timer
    stopTimer();
    
    // Atualiza estatísticas finais
    document.getElementById("final-streak").textContent = currentStreak;
    document.getElementById("final-record").textContent = highScore;
    document.getElementById("total-questions").textContent = filteredQuestions.length;
    
    // Calcula porcentagem de acerto
    const accuracy = filteredQuestions.length > 0 ? Math.round((totalCorrect / filteredQuestions.length) * 100) : 0;

    // Mensagem personalizada baseada no desempenho
    const messageDiv = document.getElementById("celebration-message");
    if (totalCorrect === filteredQuestions.length) {
        messageDiv.textContent = `PERFEITO! Você acertou TODAS as ${filteredQuestions.length} perguntas! 🏆✨`;
    } else if (accuracy >= 80) {
        messageDiv.textContent = `INCRÍVEL! Você acertou ${totalCorrect} de ${filteredQuestions.length} (${accuracy}%)! 🌟🎉`;
    } else if (accuracy >= 50) {
        messageDiv.textContent = `PARABÉNS! Você acertou ${totalCorrect} de ${filteredQuestions.length} (${accuracy}%)! 🎊`;
    } else {
        messageDiv.textContent = `Você completou todas as perguntas! Acertou ${totalCorrect} de ${filteredQuestions.length} (${accuracy}%)! 🎉`;
    }

    // Esconde o quiz e mostra a comemoração
    quizContainer.style.display = "none";
    celebrationScreen.classList.remove("hidden");
}

// Função para reiniciar o quiz
function restartQuiz() {
    // Para o timer
    stopTimer();
    
    // Reseta todas as variáveis
    currentQuestionIndex = 0;
    currentStreak = 0;
    questionsAnswered = 0;
    questionsAnsweredSet.clear();
    hasAnswered = false;
    totalCorrect = 0;
    totalWrong = 0;
    currentAnswerButtons = [];
    timeLeft = 30;
    
    // Garante que o índice está dentro do range
    if (filteredQuestions.length > 0 && currentQuestionIndex >= filteredQuestions.length) {
        currentQuestionIndex = 0;
    }
    
    // Atualiza a tela
    if (currentStreakSpan) {
        currentStreakSpan.textContent = "0";
    }
    if (progressText) {
        progressText.textContent = `Pergunta 0 de ${filteredQuestions.length}`;
    }
    updateProgressBar();
    
    // Esconde comemoração e mostra quiz
    if (celebrationScreen) {
        celebrationScreen.classList.add("hidden");
    }
    if (quizContainer) {
        quizContainer.style.display = "block";
    }
    
    // Reseta elementos
    const questionContainer = document.getElementById("question-container");
    if (questionContainer) {
        questionContainer.style.opacity = "1";
        questionContainer.innerHTML = `
            <div class="question-decoration">💭</div>
            <p id="question-text">Aperte em Iniciar para começar a diversão! 🎉</p>
            <div class="question-decoration">💭</div>
        `;
    }
    if (answersContainer) {
        answersContainer.style.opacity = "1";
        answersContainer.innerHTML = "";
    }
    if (feedbackDiv) {
        feedbackDiv.textContent = "";
        feedbackDiv.className = "feedback";
    }
    if (startButton) {
        startButton.innerHTML = '<span class="button-emoji">🚀</span><span class="button-text">INICIAR</span><span class="button-sparkles">✨</span>';
        startButton.style.display = "flex";
    }
}

// 6. Event Listeners
startButton.addEventListener("click", () => {
    showQuestion();
});

restartButton.addEventListener("click", () => {
    restartQuiz();
});

// Event listeners para controles
if (hardModeCheckbox) {
    hardModeCheckbox.addEventListener("change", (e) => {
        isHardMode = e.target.checked;
        if (!isHardMode) {
            stopTimer();
        }
    });
}

if (categoryFilter) {
    categoryFilter.addEventListener("change", filterQuestionsByCategory);
}

if (soundToggle) {
    soundToggle.addEventListener("change", (e) => {
        soundsEnabled = e.target.checked;
        // Inicializa áudio na primeira interação
        if (soundsEnabled) {
            initAudioContext();
        }
    });
}

// Inicializa áudio na primeira interação do usuário
document.addEventListener('click', () => {
    if (soundsEnabled && !audioContext) {
        initAudioContext();
    }
}, { once: true });

// 7. Inicialização
window.addEventListener("load", () => {
    loadHighScore();
    if (currentStreakSpan) {
        currentStreakSpan.textContent = "0";
    }
    
    // Inicializa filteredQuestions
    filteredQuestions = [...questions];
    
    // Inicializa funções
    if (categoryFilter) {
        populateCategories();
    }
    setupKeyboardSupport();
    updateProgressBar();
    
    // Inicializa barra de progresso
    if (progressText && filteredQuestions.length > 0) {
        progressText.textContent = `Pergunta 0 de ${filteredQuestions.length}`;
    }
    
    // Inicializa timer SVG se existir
    if (timerProgress) {
        const circumference = 2 * Math.PI * 45;
        timerProgress.style.strokeDasharray = circumference;
        timerProgress.style.strokeDashoffset = circumference;
    }
});

