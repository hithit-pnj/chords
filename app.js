/* ============================================
   PIANO CHORDS - APPLICATION
   Version 2.0 avec Tone.js, Métronome, Export
   ============================================ */

// ============================================
// CONFIG - Constantes et données
// ============================================

const CONFIG = {
    MAX_SLOTS: 16,
    DEFAULT_TEMPO: 120,
    BEATS_PER_MEASURE: 4,
    MEASURES_PER_CHORD: 1,
    AUTOSAVE_KEY: 'pianoChords_session',
    AUTOSAVE_INTERVAL: 5000
};

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Notation française
const NOTE_FR = {
    'C': 'Do', 'C#': 'Do#', 'D': 'Ré', 'D#': 'Ré#', 'E': 'Mi', 'F': 'Fa',
    'F#': 'Fa#', 'G': 'Sol', 'G#': 'Sol#', 'A': 'La', 'A#': 'La#', 'B': 'Si'
};

// Notation américaine
const NOTE_US = {
    'C': 'C', 'C#': 'C#', 'D': 'D', 'D#': 'D#', 'E': 'E', 'F': 'F',
    'F#': 'F#', 'G': 'G', 'G#': 'G#', 'A': 'A', 'A#': 'A#', 'B': 'B'
};

// Classification des intervalles pour l'affichage visuel
// core = notes de base (fondamentale, tierce, quinte)
// seventh = septième
// extension = 9ème, 11ème, 13ème naturelles
// altered = altérations (b5, #5, b9, #9, #11, b13)
const INTERVAL_TYPES = {
    0: 'root',      // Fondamentale
    2: 'altered',   // 2nde (sus2)
    3: 'core',      // Tierce mineure
    4: 'core',      // Tierce majeure
    5: 'altered',   // 4te (sus4)
    6: 'altered',   // Quinte diminuée (b5)
    7: 'core',      // Quinte juste
    8: 'altered',   // Quinte augmentée (#5)
    9: 'extension', // Sixte / 13ème
    10: 'seventh',  // Septième mineure
    11: 'seventh',  // Septième majeure
    12: 'root',     // Octave (rare)
    13: 'altered',  // 9ème mineure (b9)
    14: 'extension',// 9ème majeure
    15: 'altered',  // 9ème augmentée (#9)
    17: 'extension',// 11ème juste
    18: 'altered',  // 11ème augmentée (#11)
    20: 'altered',  // 13ème mineure (b13)
    21: 'extension' // 13ème majeure
};

// Noms des intervalles pour l'affichage
const INTERVAL_NAMES = {
    0: 'Fond.',
    2: '2',
    3: '3m',
    4: '3M',
    5: '4',
    6: 'b5',
    7: '5',
    8: '#5',
    9: '6/13',
    10: '7m',
    11: '7M',
    13: 'b9',
    14: '9',
    15: '#9',
    17: '11',
    18: '#11',
    20: 'b13',
    21: '13'
};

// Intervalles des accords (demi-tons depuis la fondamentale)
const CHORD_INTERVALS = {
    // === TRIADES ===
    major: [0, 4, 7],
    minor: [0, 3, 7],
    dim: [0, 3, 6],
    aug: [0, 4, 8],
    sus2: [0, 2, 7],
    sus4: [0, 5, 7],
    
    // === ACCORDS DE SIXTE ===
    '6': [0, 4, 7, 9],
    'm6': [0, 3, 7, 9],
    '6/9': [0, 4, 7, 9, 14],
    'm6/9': [0, 3, 7, 9, 14],
    
    // === ACCORDS DE SEPTIÈME ===
    maj7: [0, 4, 7, 11],
    min7: [0, 3, 7, 10],
    dom7: [0, 4, 7, 10],
    dim7: [0, 3, 6, 9],
    'm7b5': [0, 3, 6, 10],          // demi-diminué (ø)
    'minMaj7': [0, 3, 7, 11],       // mineur majeur 7
    'augMaj7': [0, 4, 8, 11],       // augmenté majeur 7
    'aug7': [0, 4, 8, 10],          // augmenté 7
    '7sus4': [0, 5, 7, 10],
    '7sus2': [0, 2, 7, 10],
    
    // === ACCORDS DE SEPTIÈME ALTÉRÉS ===
    '7b5': [0, 4, 6, 10],
    '7#5': [0, 4, 8, 10],
    '7b9': [0, 4, 7, 10, 13],
    '7#9': [0, 4, 7, 10, 15],
    '7b5b9': [0, 4, 6, 10, 13],
    '7b5#9': [0, 4, 6, 10, 15],
    '7#5b9': [0, 4, 8, 10, 13],
    '7#5#9': [0, 4, 8, 10, 15],
    '7alt': [0, 4, 6, 10, 13, 15],  // accord altéré complet
    
    // === ACCORDS DE NEUVIÈME ===
    maj9: [0, 4, 7, 11, 14],
    min9: [0, 3, 7, 10, 14],
    dom9: [0, 4, 7, 10, 14],
    '9sus4': [0, 5, 7, 10, 14],
    'add9': [0, 4, 7, 14],
    'mAdd9': [0, 3, 7, 14],
    
    // === ACCORDS DE ONZIÈME ===
    maj11: [0, 4, 7, 11, 14, 17],
    min11: [0, 3, 7, 10, 14, 17],
    dom11: [0, 4, 7, 10, 14, 17],
    '11': [0, 7, 10, 14, 17],       // 11 sans tierce (sus)
    '7#11': [0, 4, 7, 10, 18],      // lydien dominant
    'maj7#11': [0, 4, 7, 11, 18],   // lydien
    '9#11': [0, 4, 7, 10, 14, 18],
    
    // === ACCORDS DE TREIZIÈME ===
    maj13: [0, 4, 7, 11, 14, 21],
    min13: [0, 3, 7, 10, 14, 21],
    dom13: [0, 4, 7, 10, 14, 21],
    '13': [0, 4, 7, 10, 21],        // 13 simplifié
    '13b9': [0, 4, 7, 10, 13, 21],
    '13#9': [0, 4, 7, 10, 15, 21],
    '13#11': [0, 4, 7, 10, 14, 18, 21],
    
    // === ACCORDS ADD ===
    'add11': [0, 4, 7, 17],
    'mAdd11': [0, 3, 7, 17],
    'add13': [0, 4, 7, 21],
    
    // === POWER CHORD ===
    '5': [0, 7],                    // power chord
    
    // === CLUSTERS / SPÉCIAL ===
    'maj7#5': [0, 4, 8, 11],
    'm7#5': [0, 3, 8, 10],
    'dim7M': [0, 3, 6, 11],         // diminué majeur 7
    '9b5': [0, 4, 6, 10, 14],
    '9#5': [0, 4, 8, 10, 14],
    'm9b5': [0, 3, 6, 10, 14],
    'mMaj9': [0, 3, 7, 11, 14],     // mineur majeur 9
    '7b13': [0, 4, 7, 10, 20],
    '7#9#11': [0, 4, 7, 10, 15, 18],
    '7b9#11': [0, 4, 7, 10, 13, 18],
    '7b9b13': [0, 4, 7, 10, 13, 20],
    '7#9b13': [0, 4, 7, 10, 15, 20]
};

// Symboles des accords (pour l'affichage)
const CHORD_SYMBOLS = {
    // Triades
    major: '', minor: 'm', dim: 'dim', aug: 'aug', sus2: 'sus2', sus4: 'sus4',
    // Sixtes
    '6': '6', 'm6': 'm6', '6/9': '6/9', 'm6/9': 'm6/9',
    // Septièmes
    maj7: 'maj7', min7: 'm7', dom7: '7', dim7: 'dim7',
    'm7b5': 'm7b5', 'minMaj7': 'm(maj7)', 'augMaj7': 'aug(maj7)', 'aug7': 'aug7',
    '7sus4': '7sus4', '7sus2': '7sus2',
    // Septièmes altérées
    '7b5': '7b5', '7#5': '7#5', '7b9': '7b9', '7#9': '7#9',
    '7b5b9': '7b5b9', '7b5#9': '7b5#9', '7#5b9': '7#5b9', '7#5#9': '7#5#9', '7alt': '7alt',
    // Neuvièmes
    maj9: 'maj9', min9: 'm9', dom9: '9', '9sus4': '9sus4',
    'add9': 'add9', 'mAdd9': 'm(add9)',
    // Onzièmes
    maj11: 'maj11', min11: 'm11', dom11: '11', '11': '11(sus)',
    '7#11': '7#11', 'maj7#11': 'maj7#11', '9#11': '9#11',
    // Treizièmes
    maj13: 'maj13', min13: 'm13', dom13: '13', '13': '13',
    '13b9': '13b9', '13#9': '13#9', '13#11': '13#11',
    // Add
    'add11': 'add11', 'mAdd11': 'm(add11)', 'add13': 'add13',
    // Power
    '5': '5',
    // Spécial
    'maj7#5': 'maj7#5', 'm7#5': 'm7#5', 'dim7M': 'dim(maj7)',
    '9b5': '9b5', '9#5': '9#5', 'm9b5': 'm9b5', 'mMaj9': 'm(maj9)',
    '7b13': '7b13', '7#9#11': '7#9#11', '7b9#11': '7b9#11',
    '7b9b13': '7b9b13', '7#9b13': '7#9b13'
};

// Catégories d'accords pour le sélecteur
const CHORD_CATEGORIES = {
    'Tous': null, // Spécial: affiche tous les accords
    'Triades': ['major', 'minor', 'dim', 'aug', 'sus2', 'sus4', '5'],
    'Sixtes': ['6', 'm6', '6/9', 'm6/9'],
    'Septièmes': ['maj7', 'min7', 'dom7', 'dim7', 'm7b5', 'minMaj7', 'aug7', 'augMaj7', '7sus4', '7sus2'],
    '7 alt.': ['7b5', '7#5', '7b9', '7#9', '7b5b9', '7b5#9', '7#5b9', '7#5#9', '7alt'],
    'Neuvièmes': ['maj9', 'min9', 'dom9', 'add9', 'mAdd9', '9sus4', '9b5', '9#5', 'm9b5', 'mMaj9'],
    'Onzièmes': ['maj11', 'min11', 'dom11', '11', '7#11', 'maj7#11', '9#11', 'add11', 'mAdd11'],
    'Treizièmes': ['maj13', 'min13', 'dom13', '13', '13b9', '13#9', '13#11', 'add13'],
    'Spéciaux': ['maj7#5', 'm7#5', 'dim7M', '7b13', '7#9#11', '7b9#11', '7b9b13', '7#9b13']
};

// Noms d'affichage pour les types d'accords
const CHORD_DISPLAY_NAMES = {
    major: 'Maj', minor: 'min', dim: 'dim', aug: 'aug', sus2: 'sus2', sus4: 'sus4', '5': '5',
    '6': '6', 'm6': 'm6', '6/9': '6/9', 'm6/9': 'm6/9',
    maj7: 'M7', min7: 'm7', dom7: '7', dim7: '°7', 
    'm7b5': 'ø7', 'minMaj7': 'mM7', 'aug7': '+7', 'augMaj7': '+M7',
    '7sus4': '7sus4', '7sus2': '7sus2',
    '7b5': '7b5', '7#5': '7#5', '7b9': '7b9', '7#9': '7#9',
    '7b5b9': '7b5b9', '7b5#9': '7b5#9', '7#5b9': '7#5b9', '7#5#9': '7#5#9', '7alt': '7alt',
    maj9: 'M9', min9: 'm9', dom9: '9', '9sus4': '9sus4',
    'add9': 'add9', 'mAdd9': 'm+9', '9b5': '9b5', '9#5': '9#5', 'm9b5': 'm9b5', 'mMaj9': 'mM9',
    maj11: 'M11', min11: 'm11', dom11: '11', '11': '11sus',
    '7#11': '7#11', 'maj7#11': 'M7#11', '9#11': '9#11', 'add11': 'add11', 'mAdd11': 'm+11',
    maj13: 'M13', min13: 'm13', dom13: '13', '13': '13',
    '13b9': '13b9', '13#9': '13#9', '13#11': '13#11', 'add13': 'add13',
    'maj7#5': 'M7#5', 'm7#5': 'm7#5', 'dim7M': '°M7',
    '7b13': '7b13', '7#9#11': '7#9#11', '7b9#11': '7b9#11', '7b9b13': '7b9b13', '7#9b13': '7#9b13'
};

const INVERSION_NAMES = ['Fond.', '1er', '2ème', '3ème', '4ème', '5ème', '6ème'];

const CHORD_COLORS = [
    '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b',
    '#10b981', '#06b6d4', '#f43f5e', '#84cc16',
    '#6366f1', '#a855f7', '#14b8a6', '#eab308',
    '#ef4444', '#22c55e', '#0ea5e9', '#d946ef'
];

// ============================================
// STATE - État de l'application
// ============================================

const State = {
    selectedRoot: 'C',
    selectedChordType: 'major',
    inversion: 0,
    chordGrid: [],
    selectedSlot: -1,
    isLooping: false,
    isPlaying: false,
    metronomeEnabled: true,
    currentBeat: 0,
    currentChordIndex: -1,
    songTitle: '',
    songArtist: '',
    activeCategory: 'Tous',
    searchQuery: '',
    // Tone.js
    synth: null,
    metronomeSynth: null,
    transport: null,
    sequenceId: null
};

// ============================================
// CHORD SELECTOR - Sélecteur d'accords optimisé
// ============================================

const ChordSelector = {
    init() {
        this.buildCategories();
        this.buildChordGrid();
        this.bindEvents();
        this.updateCurrentDisplay();
    },

    buildCategories() {
        const container = document.getElementById('chordCategories');
        if (!container) return;
        
        container.innerHTML = '';
        
        Object.keys(CHORD_CATEGORIES).forEach(category => {
            const btn = document.createElement('button');
            btn.className = 'category-btn' + (category === State.activeCategory ? ' active' : '');
            btn.textContent = category;
            btn.dataset.category = category;
            btn.addEventListener('click', () => this.selectCategory(category));
            container.appendChild(btn);
        });
    },

    buildChordGrid() {
        const container = document.getElementById('chordTypesGrid');
        if (!container) return;
        
        container.innerHTML = '';
        
        // Déterminer quels accords afficher
        let chordsToShow = [];
        
        if (State.activeCategory === 'Tous' || CHORD_CATEGORIES[State.activeCategory] === null) {
            // Afficher tous les accords
            chordsToShow = Object.keys(CHORD_INTERVALS);
        } else {
            chordsToShow = CHORD_CATEGORIES[State.activeCategory] || [];
        }
        
        // Filtrer par recherche
        const query = State.searchQuery.toLowerCase();
        
        chordsToShow.forEach(chordType => {
            const displayName = CHORD_DISPLAY_NAMES[chordType] || CHORD_SYMBOLS[chordType] || chordType;
            const symbol = CHORD_SYMBOLS[chordType] || chordType;
            
            // Recherche dans le nom, le symbole et le type
            const searchMatch = !query || 
                displayName.toLowerCase().includes(query) ||
                symbol.toLowerCase().includes(query) ||
                chordType.toLowerCase().includes(query);
            
            const btn = document.createElement('button');
            btn.className = 'chord-type-btn' + 
                (chordType === State.selectedChordType ? ' active' : '') +
                (!searchMatch ? ' hidden' : '');
            btn.textContent = displayName;
            btn.dataset.type = chordType;
            btn.title = `${NOTE_FR[State.selectedRoot]}${symbol} (${State.selectedRoot}${symbol})`;
            
            btn.addEventListener('click', () => this.selectChordType(chordType));
            
            // Double-clic pour ajouter directement à la grille
            btn.addEventListener('dblclick', () => {
                this.selectChordType(chordType);
                UI.addToGrid();
            });
            
            container.appendChild(btn);
        });
    },

    selectCategory(category) {
        State.activeCategory = category;
        
        // Mettre à jour les boutons de catégorie
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
        
        this.buildChordGrid();
    },

    selectChordType(chordType) {
        State.selectedChordType = chordType;
        State.inversion = 0;
        
        // Mettre à jour le select caché pour compatibilité
        const select = document.getElementById('chordSelect');
        if (select) {
            select.value = chordType;
        }
        
        // Mettre à jour les boutons
        document.querySelectorAll('.chord-type-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === chordType);
        });
        
        this.updateCurrentDisplay();
        UI.updateDisplay();
    },

    updateCurrentDisplay() {
        const display = document.getElementById('currentTypeValue');
        if (display) {
            const displayName = CHORD_DISPLAY_NAMES[State.selectedChordType] || 
                               CHORD_SYMBOLS[State.selectedChordType] || 
                               State.selectedChordType;
            display.textContent = displayName;
        }
        
        // Mettre à jour les tooltips
        document.querySelectorAll('.chord-type-btn').forEach(btn => {
            const type = btn.dataset.type;
            const symbol = CHORD_SYMBOLS[type] || type;
            btn.title = `${NOTE_FR[State.selectedRoot]}${symbol} (${State.selectedRoot}${symbol})`;
        });
    },

    handleSearch(query) {
        State.searchQuery = query;
        
        document.querySelectorAll('.chord-type-btn').forEach(btn => {
            const type = btn.dataset.type;
            const displayName = CHORD_DISPLAY_NAMES[type] || CHORD_SYMBOLS[type] || type;
            const symbol = CHORD_SYMBOLS[type] || type;
            
            const searchMatch = !query || 
                displayName.toLowerCase().includes(query.toLowerCase()) ||
                symbol.toLowerCase().includes(query.toLowerCase()) ||
                type.toLowerCase().includes(query.toLowerCase());
            
            btn.classList.toggle('hidden', !searchMatch);
        });
    },

    bindEvents() {
        const searchInput = document.getElementById('chordSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.handleSearch(e.target.value);
            });
            
            // Raccourcis clavier dans la recherche
            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    searchInput.value = '';
                    this.handleSearch('');
                    searchInput.blur();
                } else if (e.key === 'Enter') {
                    // Sélectionner le premier accord visible
                    const firstVisible = document.querySelector('.chord-type-btn:not(.hidden)');
                    if (firstVisible) {
                        this.selectChordType(firstVisible.dataset.type);
                        searchInput.value = '';
                        this.handleSearch('');
                    }
                }
            });
        }
    },

    // Naviguer avec les touches numériques (1-9 pour accès rapide)
    handleNumericShortcut(num) {
        const visibleBtns = [...document.querySelectorAll('.chord-type-btn:not(.hidden)')];
        if (num > 0 && num <= visibleBtns.length) {
            this.selectChordType(visibleBtns[num - 1].dataset.type);
        }
    }
};

// ============================================
// UTILS - Fonctions utilitaires
// ============================================

const Utils = {
    // Formater une note en FR (US)
    formatNote(note) {
        return `${NOTE_FR[note]} (${note})`;
    },

    // Formater une note courte : FR sur US
    formatNoteShort(note) {
        return { fr: NOTE_FR[note], us: note };
    },

    // Obtenir les notes d'un accord (sans doublons)
    getChordNotes(root, chordType) {
        const rootIndex = NOTES.indexOf(root);
        const intervals = CHORD_INTERVALS[chordType];
        return intervals.map(interval => NOTES[(rootIndex + interval) % 12]);
    },

    // Obtenir les notes avec leur type d'intervalle (pour affichage différencié)
    getChordNotesWithTypes(root, chordType) {
        const rootIndex = NOTES.indexOf(root);
        const intervals = CHORD_INTERVALS[chordType];
        return intervals.map(interval => ({
            note: NOTES[(rootIndex + interval) % 12],
            interval: interval,
            type: INTERVAL_TYPES[interval] || 'extension',
            name: INTERVAL_NAMES[interval] || interval.toString()
        }));
    },

    // Obtenir le type d'une note dans un accord
    getNoteTypeInChord(note, chord) {
        const rootIndex = NOTES.indexOf(chord.root);
        const noteIndex = NOTES.indexOf(note);
        const intervals = CHORD_INTERVALS[chord.type];
        
        // Calculer l'intervalle de cette note par rapport à la fondamentale
        let interval = (noteIndex - rootIndex + 12) % 12;
        
        // Vérifier si c'est un intervalle supérieur à l'octave
        for (const int of intervals) {
            if (int % 12 === interval) {
                return INTERVAL_TYPES[int] || 'extension';
            }
        }
        return 'core';
    },

    // Appliquer un renversement
    applyInversion(notes, inv) {
        if (inv === 0 || notes.length < 2) return [...notes];
        const inverted = [...notes];
        for (let i = 0; i < inv; i++) {
            inverted.push(inverted.shift());
        }
        return inverted;
    },

    // Obtenir le renversement maximum pour un type d'accord
    getMaxInversion(chordType) {
        return CHORD_INTERVALS[chordType].length - 1;
    },

    // Construire l'objet accord actuel
    getCurrentChord() {
        const chordType = State.selectedChordType;
        const baseNotes = this.getChordNotes(State.selectedRoot, chordType);
        const maxInv = baseNotes.length - 1;
        const actualInv = Math.min(State.inversion, maxInv);
        const notes = this.applyInversion(baseNotes, actualInv);
        const bassNote = notes[0];

        return {
            root: State.selectedRoot,
            type: chordType,
            notes,
            baseNotes,
            name: State.selectedRoot + CHORD_SYMBOLS[chordType],
            nameFr: NOTE_FR[State.selectedRoot] + CHORD_SYMBOLS[chordType],
            inversion: actualInv,
            bassNote,
            // ID unique pour identifier les accords identiques
            id: `${State.selectedRoot}_${chordType}_${actualInv}`
        };
    },

    // Générer un identifiant unique pour un accord
    getChordId(chord) {
        return `${chord.root}_${chord.type}_${chord.inversion}`;
    },

    // Vérifier si deux accords sont identiques
    areChordsEqual(chord1, chord2) {
        return chord1.root === chord2.root && 
               chord1.type === chord2.type && 
               chord1.inversion === chord2.inversion;
    }
};

// ============================================
// AUDIO - Synthèse sonore avec Tone.js
// ============================================

const Audio = {
    initialized: false,

    async init() {
        if (this.initialized) return;
        
        await Tone.start();
        
        // Synthétiseur pour les accords (son piano-like)
        State.synth = new Tone.PolySynth(Tone.Synth, {
            oscillator: {
                type: 'triangle8'
            },
            envelope: {
                attack: 0.02,
                decay: 0.3,
                sustain: 0.4,
                release: 1.2
            },
            volume: -8
        }).toDestination();

        // Synthétiseur pour le métronome
        State.metronomeSynth = new Tone.MembraneSynth({
            pitchDecay: 0.008,
            octaves: 2,
            envelope: {
                attack: 0.001,
                decay: 0.3,
                sustain: 0,
                release: 0.1
            },
            volume: -12
        }).toDestination();

        this.initialized = true;
    },

    // Convertir une note en fréquence Tone.js
    noteToTone(note, octave = 4) {
        return `${note}${octave}`;
    },

    // Jouer une seule note
    playNote(note, octave = 4, duration = '4n') {
        if (!State.synth) return;
        State.synth.triggerAttackRelease(this.noteToTone(note, octave), duration);
    },

    // Jouer un accord
    playChordNotes(notes, bassNote = null) {
        if (!State.synth) return;
        
        const bassIndex = NOTES.indexOf(notes[0]);
        const toneNotes = [];
        
        notes.forEach((note, i) => {
            const noteIndex = NOTES.indexOf(note);
            let octave = 4;
            
            // La basse d'un renversement descend d'une octave
            if (i === 0 && bassNote) {
                octave = 3;
            } 
            // Les notes dont l'index est < basse montent d'une octave
            else if (i > 0 && noteIndex < bassIndex) {
                octave = 5;
            }
            
            toneNotes.push(this.noteToTone(note, octave));
        });
        
        State.synth.triggerAttackRelease(toneNotes, '2n');
    },

    playCurrentChord() {
        this.init().then(() => {
            const chord = Utils.getCurrentChord();
            this.playChordNotes(chord.notes, chord.inversion > 0 ? chord.bassNote : null);
        });
    },

    // Jouer un clic de métronome
    playMetronomeClick(isDownbeat = false) {
        if (!State.metronomeSynth || !State.metronomeEnabled) return;
        const pitch = isDownbeat ? 'C3' : 'C4';
        const velocity = isDownbeat ? 1 : 0.6;
        State.metronomeSynth.triggerAttackRelease(pitch, '32n', undefined, velocity);
    },

    // Démarrer la séquence avec métronome
    startSequence() {
        if (State.chordGrid.length === 0) return;
        
        this.init().then(() => {
            State.isPlaying = true;
            State.currentChordIndex = 0;
            State.currentBeat = 0;
            
            // Mettre à jour l'UI
            document.getElementById('playSequence').style.display = 'none';
            document.getElementById('stopSequence').style.display = 'inline-block';
            
            const tempo = parseInt(document.getElementById('tempoInput').value) || CONFIG.DEFAULT_TEMPO;
            Tone.Transport.bpm.value = tempo;
            
            let beatInMeasure = 0;
            let chordIndex = 0;
            
            // Planifier les événements
            State.sequenceId = Tone.Transport.scheduleRepeat((time) => {
                // Mettre à jour l'indicateur de beat
                Tone.Draw.schedule(() => {
                    this.updateBeatIndicator(beatInMeasure);
                }, time);
                
                // Jouer le clic de métronome
                if (State.metronomeEnabled) {
                    const isDownbeat = beatInMeasure === 0;
                    this.playMetronomeClick(isDownbeat);
                }
                
                // Premier temps = jouer l'accord
                if (beatInMeasure === 0 && chordIndex < State.chordGrid.length) {
                    const chord = State.chordGrid[chordIndex];
                    
                    // Jouer l'accord
                    this.playChordNotes(chord.notes, chord.inversion > 0 ? chord.bassNote : null);
                    
                    // Mettre à jour la visualisation
                    Tone.Draw.schedule(() => {
                        this.updatePlayingChord(chordIndex);
                    }, time);
                }
                
                beatInMeasure++;
                
                // Fin de la mesure
                if (beatInMeasure >= CONFIG.BEATS_PER_MEASURE) {
                    beatInMeasure = 0;
                    chordIndex++;
                    
                    // Fin de la séquence
                    if (chordIndex >= State.chordGrid.length) {
                        if (State.isLooping) {
                            chordIndex = 0;
                        } else {
                            Tone.Draw.schedule(() => {
                                this.stopSequence();
                            }, time);
                        }
                    }
                }
            }, '4n');
            
            Tone.Transport.start();
        });
    },

    updateBeatIndicator(beat) {
        document.querySelectorAll('.beat-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === beat);
        });
    },

    updatePlayingChord(index) {
        State.currentChordIndex = index;
        
        // Mettre à jour la grille
        document.querySelectorAll('.grid-slot').forEach((el, idx) => {
            el.classList.toggle('is-playing', idx === index);
        });
        
        // Mettre à jour le piano et le cercle
        if (State.chordGrid[index]) {
            const chord = State.chordGrid[index];
            UI.updatePianoHighlight(chord.notes, chord);
            UI.updateVisualizationForPlayback(index);
        }
    },

    stopSequence() {
        State.isPlaying = false;
        State.currentChordIndex = -1;
        State.currentBeat = 0;
        
        if (State.sequenceId !== null) {
            Tone.Transport.clear(State.sequenceId);
            State.sequenceId = null;
        }
        Tone.Transport.stop();
        Tone.Transport.position = 0;
        
        // Réinitialiser l'UI
        document.getElementById('playSequence').style.display = 'inline-block';
        document.getElementById('stopSequence').style.display = 'none';
        
        document.querySelectorAll('.grid-slot').forEach(el => {
            el.classList.remove('is-playing');
        });
        
        document.querySelectorAll('.beat-dot').forEach(dot => {
            dot.classList.remove('active');
        });
        
        UI.updateDisplay();
    },

    toggleMetronome() {
        State.metronomeEnabled = !State.metronomeEnabled;
        document.getElementById('metronomeToggle').classList.toggle('active', State.metronomeEnabled);
    }
};

// ============================================
// UI - Interface utilisateur
// ============================================

const UI = {
    // --- Note Selector ---
    buildNoteSelector() {
        const container = document.getElementById('noteButtons');
        container.innerHTML = '';

        NOTES.forEach(note => {
            const btn = document.createElement('button');
            const isBlack = note.includes('#');
            btn.className = 'note-btn' + (isBlack ? ' black-note' : '') + (note === State.selectedRoot ? ' active' : '');
            btn.innerHTML = `
                <span class="note-fr">${NOTE_FR[note]}</span>
                <span class="note-us">${note}</span>
            `;
            btn.dataset.note = note;
            btn.addEventListener('click', () => {
                State.selectedRoot = note;
                State.inversion = 0;
                this.updateNoteSelector();
                this.updateDisplay();
            });
            container.appendChild(btn);
        });
    },

    updateNoteSelector() {
        document.querySelectorAll('.note-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.note === State.selectedRoot);
        });
        // Mettre à jour les tooltips des accords
        ChordSelector.updateCurrentDisplay();
    },

    // --- Piano ---
    buildPiano() {
        const piano = document.getElementById('piano');
        piano.innerHTML = '';

        const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'A', 'B'];
        const octaves = [4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5];

        whiteKeys.forEach((note, i) => {
            const key = document.createElement('div');
            key.className = 'key white';
            key.dataset.note = note;
            key.dataset.octave = octaves[i];
            key.innerHTML = `
                <span class="key-label">
                    ${NOTE_FR[note]}
                    <span class="label-us">${note}</span>
                </span>
            `;
            key.addEventListener('click', () => {
                Audio.init().then(() => Audio.playNote(note, octaves[i]));
            });
            piano.appendChild(key);
        });

        const blackKeyData = [
            { note: 'C#', octave: 4, pos: 1 },
            { note: 'D#', octave: 4, pos: 2 },
            { note: 'F#', octave: 4, pos: 3 },
            { note: 'G#', octave: 4, pos: 4 },
            { note: 'A#', octave: 4, pos: 5 },
            { note: 'C#', octave: 5, pos: 6 },
            { note: 'D#', octave: 5, pos: 7 },
            { note: 'F#', octave: 5, pos: 8 },
            { note: 'G#', octave: 5, pos: 9 },
            { note: 'A#', octave: 5, pos: 10 }
        ];

        blackKeyData.forEach(({ note, octave, pos }) => {
            const key = document.createElement('div');
            key.className = `key black black-${pos}`;
            key.dataset.note = note;
            key.dataset.octave = octave;
            key.innerHTML = `
                <span class="key-label">
                    ${NOTE_FR[note]}
                    <span class="label-us">${note}</span>
                </span>
            `;
            key.addEventListener('click', (e) => {
                e.stopPropagation();
                Audio.init().then(() => Audio.playNote(note, octave));
            });
            piano.appendChild(key);
        });
    },

    // Calculer l'octave de chaque note de l'accord
    getNotesWithOctaves(notes) {
        const result = [];
        const firstNoteIndex = NOTES.indexOf(notes[0]);
        
        notes.forEach((note, i) => {
            const noteIndex = NOTES.indexOf(note);
            let octave = 4;
            
            // Si c'est pas la première note et que sa position chromatique est 
            // inférieure ou égale à la première note, elle passe à l'octave supérieure
            if (i > 0 && noteIndex <= firstNoteIndex) {
                octave = 5;
            }
            
            result.push({ note, octave });
        });
        
        return result;
    },

    updatePianoHighlight(notes, chord = null) {
        // Reset toutes les touches - enlever TOUTES les classes de couleur
        document.querySelectorAll('.key').forEach(key => {
            key.classList.remove('active', 'bass', 'extension', 'seventh', 'altered', 'root-note', 'root', 'core');
            key.style.opacity = '';
        });

        // Calculer les notes avec leurs octaves
        const notesWithOctaves = this.getNotesWithOctaves(notes);
        
        // Obtenir les types de notes si on a l'accord
        const noteTypes = {};
        if (chord) {
            const notesWithTypes = Utils.getChordNotesWithTypes(chord.root, chord.type);
            notesWithTypes.forEach(({ note, type }) => {
                noteTypes[note] = type;
            });
        }

        // Surligner les touches avec différentes classes selon le type
        notesWithOctaves.forEach(({ note, octave }) => {
            const key = document.querySelector(`.key[data-note="${note}"][data-octave="${octave}"]`);
            if (key) {
                key.classList.add('active');
                const noteType = noteTypes[note] || 'core';
                key.classList.add(noteType);
            }
        });
    },

    // --- Chord Display ---
    updateDisplay() {
        const chord = Utils.getCurrentChord();
        const maxInv = Utils.getMaxInversion(chord.type);

        if (State.inversion > maxInv) {
            State.inversion = maxInv;
        }

        // Nom de l'accord FR (US)
        document.getElementById('chordNameFr').textContent = chord.nameFr;
        document.getElementById('chordNameUs').textContent = `(${chord.name})`;

        // Badge de renversement
        const invBadge = document.getElementById('invBadge');
        if (chord.inversion > 0) {
            invBadge.style.display = 'inline';
            invBadge.textContent = `/${NOTE_FR[chord.bassNote]} (${chord.bassNote})`;
        } else {
            invBadge.style.display = 'none';
        }

        // Notes avec couleurs selon le type d'intervalle
        const notesWithTypes = Utils.getChordNotesWithTypes(chord.root, chord.type);
        const noteTypeMap = {};
        notesWithTypes.forEach(({ note, type, name }) => {
            noteTypeMap[note] = { type, name };
        });
        
        const notesHtml = chord.notes.map((n) => {
            const noteInfo = noteTypeMap[n] || { type: 'core', name: '' };
            const typeClass = `note-${noteInfo.type}`;
            const intervalLabel = noteInfo.name && noteInfo.name !== 'Fond.' ? ` <span class="interval-label">${noteInfo.name}</span>` : '';
            return `<span class="${typeClass}">${NOTE_FR[n]}</span>${intervalLabel}`;
        }).join(' - ');
        document.getElementById('chordNotes').innerHTML = notesHtml;

        // Contrôle de renversement
        document.getElementById('invValue').textContent = INVERSION_NAMES[chord.inversion] || `${chord.inversion}ème`;

        this.updatePianoHighlight(chord.notes, chord);
        this.updateVisualization();
    },

    // --- Chord Grid ---
    buildGrid() {
        const container = document.getElementById('gridSlots');
        container.innerHTML = '';

        for (let i = 0; i < CONFIG.MAX_SLOTS; i++) {
            const slot = document.createElement('div');
            const isPlaying = State.isPlaying && State.currentChordIndex === i;
            slot.className = 'grid-slot' + 
                (State.chordGrid[i] ? ' filled' : '') + 
                (State.selectedSlot === i ? ' selected' : '') +
                (isPlaying ? ' is-playing' : '');
            slot.dataset.index = i;

            if (State.chordGrid[i]) {
                const chord = State.chordGrid[i];
                const invFr = chord.inversion > 0 ? `/${NOTE_FR[chord.bassNote]}` : '';
                const invUs = chord.inversion > 0 ? `/${chord.bassNote}` : '';
                slot.innerHTML = `
                    <span class="slot-number">${i + 1}</span>
                    <span class="slot-chord" style="color: ${CHORD_COLORS[i % CHORD_COLORS.length]}">
                        ${chord.nameFr}${invFr}
                        <span class="slot-chord-us">${chord.name}${invUs}</span>
                    </span>
                    <button class="slot-remove" data-remove="${i}">×</button>
                `;
            } else {
                slot.innerHTML = `<span class="slot-number">${i + 1}</span><span style="color: var(--text-muted); font-size: 1.2rem">+</span>`;
            }

            slot.addEventListener('click', (e) => {
                if (e.target.classList.contains('slot-remove')) {
                    this.removeFromGrid(parseInt(e.target.dataset.remove));
                } else {
                    this.selectSlot(i);
                }
            });

            container.appendChild(slot);
        }
    },

    addToGrid() {
        if (State.chordGrid.length >= CONFIG.MAX_SLOTS) return;
        const chord = Utils.getCurrentChord();
        State.chordGrid.push(chord);
        this.buildGrid();
        this.updateVisualization();
        Storage.autoSave();
    },

    removeFromGrid(index) {
        State.chordGrid.splice(index, 1);
        if (State.selectedSlot >= State.chordGrid.length) State.selectedSlot = -1;
        this.buildGrid();
        this.updateVisualization();
        Storage.autoSave();
    },

    selectSlot(index) {
        if (State.chordGrid[index]) {
            State.selectedSlot = State.selectedSlot === index ? -1 : index;
            this.buildGrid();
            if (State.selectedSlot >= 0) {
                const chord = State.chordGrid[State.selectedSlot];
                this.updatePianoHighlight(chord.notes, chord);
            } else {
                this.updateDisplay();
            }
        } else if (State.chordGrid.length < CONFIG.MAX_SLOTS) {
            this.addToGrid();
        }
    },

    clearGrid() {
        Audio.stopSequence();
        State.chordGrid = [];
        State.selectedSlot = -1;
        this.buildGrid();
        this.updateVisualization();
        Storage.autoSave();
    },

    // --- Chromatic Circle ---
    buildChromaticCircle() {
        const container = document.getElementById('chromaticCircle');
        const radius = 100;
        const centerX = 130;
        const centerY = 130;

        container.querySelectorAll('.circle-note').forEach(el => el.remove());

        NOTES.forEach((note, i) => {
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const x = centerX + radius * Math.cos(angle) - 19;
            const y = centerY + radius * Math.sin(angle) - 19;

            const noteEl = document.createElement('div');
            noteEl.className = 'circle-note';
            noteEl.id = `circle-${note.replace('#', 's')}`;
            noteEl.innerHTML = `
                <span>${NOTE_FR[note]}</span>
                <span class="note-us">${note}</span>
            `;
            noteEl.style.left = `${x}px`;
            noteEl.style.top = `${y}px`;
            noteEl.dataset.note = note;

            noteEl.addEventListener('click', () => {
                State.selectedRoot = note;
                State.inversion = 0;
                this.updateNoteSelector();
                this.updateDisplay();
            });

            container.appendChild(noteEl);
        });
    },

    // Mise à jour de la visualisation pour la lecture
    updateVisualizationForPlayback(activeChordIndex) {
        const svg = document.getElementById('arcsSvg');
        svg.innerHTML = '';

        // Reset toutes les notes du cercle
        NOTES.forEach(note => {
            const el = document.getElementById(`circle-${note.replace('#', 's')}`);
            if (el) {
                el.className = 'circle-note';
                el.style.background = '';
                el.style.borderColor = '';
                el.style.boxShadow = '';
                el.style.transform = '';
            }
        });

        // Surligner uniquement l'accord actif
        if (State.chordGrid[activeChordIndex]) {
            const chord = State.chordGrid[activeChordIndex];
            const color = CHORD_COLORS[activeChordIndex % CHORD_COLORS.length];
            chord.notes.forEach(note => {
                const el = document.getElementById(`circle-${note.replace('#', 's')}`);
                if (el) {
                    el.classList.add('active-1');
                    el.style.background = color;
                    el.style.borderColor = color;
                    el.style.transform = 'scale(1.15)';
                }
            });

            // Dessiner les arcs pour l'accord actif
            this.drawArcsForChord(chord, activeChordIndex);
        }
    },

    drawArcsForChord(chord, chordIdx) {
        const svg = document.getElementById('arcsSvg');
        const radius = 100;
        const centerX = 130;
        const centerY = 130;

        const noteIndices = chord.notes.map(n => NOTES.indexOf(n));

        for (let i = 0; i < noteIndices.length; i++) {
            const idx1 = noteIndices[i];
            const idx2 = noteIndices[(i + 1) % noteIndices.length];

            const angle1 = (idx1 * 30 - 90) * (Math.PI / 180);
            const angle2 = (idx2 * 30 - 90) * (Math.PI / 180);

            const x1 = centerX + radius * Math.cos(angle1);
            const y1 = centerY + radius * Math.sin(angle1);
            const x2 = centerX + radius * Math.cos(angle2);
            const y2 = centerY + radius * Math.sin(angle2);

            const midAngle = (angle1 + angle2) / 2;
            const curve = 0.3;
            const cx = centerX + (radius * curve) * Math.cos(midAngle);
            const cy = centerY + (radius * curve) * Math.sin(midAngle);

            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`);
            path.setAttribute('class', 'arc-path');
            path.setAttribute('stroke', CHORD_COLORS[chordIdx % CHORD_COLORS.length]);
            svg.appendChild(path);
        }
    },

    updateVisualization() {
        const svg = document.getElementById('arcsSvg');
        svg.innerHTML = '';

        // Reset toutes les notes du cercle
        NOTES.forEach(note => {
            const el = document.getElementById(`circle-${note.replace('#', 's')}`);
            if (el) {
                el.className = 'circle-note';
                el.style.background = '';
                el.style.borderColor = '';
                el.style.boxShadow = '';
                el.style.transform = '';
            }
        });

        // Compter les occurrences de chaque note EN EXCLUANT les doublons d'accords identiques
        const noteCount = {};
        NOTES.forEach(n => noteCount[n] = { count: 0, firstChordIdx: -1, chordIds: new Set() });

        // Créer une liste d'accords uniques pour le comptage des notes communes
        const uniqueChordMap = new Map(); // Map: chordId -> premier index
        
        State.chordGrid.forEach((chord, idx) => {
            const chordId = Utils.getChordId(chord);
            if (!uniqueChordMap.has(chordId)) {
                uniqueChordMap.set(chordId, idx);
            }
        });

        // Compter les notes en utilisant uniquement les accords uniques
        State.chordGrid.forEach((chord, idx) => {
            const chordId = Utils.getChordId(chord);
            chord.notes.forEach(note => {
                // N'ajouter au comptage que si cet accord n'a pas déjà été compté
                if (!noteCount[note].chordIds.has(chordId)) {
                    noteCount[note].count++;
                    noteCount[note].chordIds.add(chordId);
                    // Garder le premier index d'accord pour la couleur
                    if (noteCount[note].firstChordIdx === -1) {
                        noteCount[note].firstChordIdx = idx;
                    }
                }
            });
        });

        // Couleurs selon le type d'intervalle
        const typeColors = {
            root: '#1d4ed8',      // Bleu foncé - fondamentale
            core: '#3b82f6',      // Bleu - notes de base (tierce, quinte)
            seventh: '#7c3aed',   // Violet - septième
            extension: '#06b6d4', // Cyan - extensions (9, 11, 13)
            altered: '#f97316'    // Orange - altérations
        };

        // Surligner les notes avec taille et couleur selon le type
        NOTES.forEach(note => {
            const el = document.getElementById(`circle-${note.replace('#', 's')}`);
            if (!el) return;
            
            const data = noteCount[note];
            if (data.count === 0) return;
            
            const isShared = data.count > 1;
            
            // Calculer la taille en fonction du nombre d'accords uniques
            const scale = Math.min(1 + (data.count - 1) * 0.12, 1.4);
            
            // Déterminer la couleur selon le type de note dans le premier accord
            let color = CHORD_COLORS[data.firstChordIdx % CHORD_COLORS.length];
            let noteType = 'core';
            
            // Trouver le type de cette note dans le premier accord qui la contient
            if (data.firstChordIdx >= 0 && State.chordGrid[data.firstChordIdx]) {
                const firstChord = State.chordGrid[data.firstChordIdx];
                noteType = Utils.getNoteTypeInChord(note, firstChord);
                color = typeColors[noteType] || color;
            }
            
            el.classList.add('active-1');
            el.dataset.noteType = noteType;
            el.style.background = color;
            el.style.borderColor = isShared ? 'white' : color;
            el.style.transform = `scale(${scale})`;
            el.style.zIndex = isShared ? '3' : '2';
            
            if (isShared) {
                el.style.boxShadow = `0 0 ${10 + data.count * 3}px rgba(255,255,255,0.6)`;
                el.classList.add('shared');
            }
        });

        // Dessiner les arcs
        const radius = 100;
        const centerX = 130;
        const centerY = 130;

        State.chordGrid.forEach((chord, chordIdx) => {
            const noteIndices = chord.notes.map(n => NOTES.indexOf(n));

            for (let i = 0; i < noteIndices.length; i++) {
                const idx1 = noteIndices[i];
                const idx2 = noteIndices[(i + 1) % noteIndices.length];

                const angle1 = (idx1 * 30 - 90) * (Math.PI / 180);
                const angle2 = (idx2 * 30 - 90) * (Math.PI / 180);

                const x1 = centerX + radius * Math.cos(angle1);
                const y1 = centerY + radius * Math.sin(angle1);
                const x2 = centerX + radius * Math.cos(angle2);
                const y2 = centerY + radius * Math.sin(angle2);

                const midAngle = (angle1 + angle2) / 2;
                const curve = 0.3;
                const cx = centerX + (radius * curve) * Math.cos(midAngle);
                const cy = centerY + (radius * curve) * Math.sin(midAngle);

                const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                path.setAttribute('d', `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`);
                path.setAttribute('class', 'arc-path');
                path.setAttribute('stroke', CHORD_COLORS[chordIdx % CHORD_COLORS.length]);
                svg.appendChild(path);
            }
        });

        this.updateLegend();

        // Info sur les notes communes (excluant les accords identiques)
        const sharedNotes = NOTES.filter(n => noteCount[n].count > 1);
        const sharedFormatted = sharedNotes.map(n => `${NOTE_FR[n]} (${n})`).join(', ');
        document.getElementById('overlapInfo').innerHTML = `
            <span class="overlap-count">${sharedNotes.length}</span> note(s) commune(s)
            ${sharedNotes.length > 0 ? `: ${sharedFormatted}` : ''}
        `;
    },

    updateLegend() {
        const legend = document.getElementById('legend');
        legend.innerHTML = State.chordGrid.map((chord, i) => {
            const invFr = chord.inversion > 0 ? `/${NOTE_FR[chord.bassNote]}` : '';
            const invUs = chord.inversion > 0 ? `/${chord.bassNote}` : '';
            return `
                <div class="legend-item">
                    <div class="legend-dot" style="background: ${CHORD_COLORS[i % CHORD_COLORS.length]}"></div>
                    <span>${chord.nameFr}${invFr} (${chord.name}${invUs})</span>
                </div>
            `;
        }).join('');
        
        // Mettre à jour le compteur d'accords
        this.updateChordCount();
    },

    updateChordCount() {
        const total = State.chordGrid.length;
        const uniqueIds = new Set(State.chordGrid.map(c => Utils.getChordId(c)));
        const unique = uniqueIds.size;
        
        const countEl = document.getElementById('chordCount');
        if (countEl) {
            if (total === 0) {
                countEl.textContent = '';
            } else {
                countEl.textContent = `${total} (${unique} unique${unique > 1 ? 's' : ''})`;
            }
        }
    }
};

// ============================================
// LEAD SHEET - Génération de feuilles d'accords
// ============================================

const LeadSheet = {
    // Couleurs pour l'export
    colors: {
        active: '#3b82f6',
        activeDark: '#2563eb',
        bass: '#fbbf24',
        bassDark: '#d97706',
        white: '#ffffff',
        black: '#1a1a1a',
        border: '#999999',
        text: '#1a1a1a',
        textMuted: '#666666',
        bg: '#f8f9fa'
    },

    show() {
        const modal = document.getElementById('leadSheetModal');
        const content = document.getElementById('leadSheet');
        
        content.innerHTML = this.generate();
        modal.classList.add('active');
    },

    hide() {
        document.getElementById('leadSheetModal').classList.remove('active');
    },

    generate() {
        const title = document.getElementById('songTitle').value || 'Sans titre';
        const artist = document.getElementById('songArtist').value || '';
        const tempo = document.getElementById('tempoInput').value || CONFIG.DEFAULT_TEMPO;
        
        // Compter les accords uniques
        const uniqueChords = this.getUniqueChords();

        let html = `
            <div style="text-align: center; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 3px solid #1a1a1a;">
                <h1 style="font-size: 28px; font-weight: 700; color: #1a1a1a; margin: 0 0 4px 0; font-family: Georgia, serif;">${title}</h1>
                ${artist ? `<p style="font-size: 16px; color: #666; font-style: italic; margin: 0 0 8px 0;">${artist}</p>` : ''}
                <p style="font-size: 14px; color: #888; margin: 0;">♩ = ${tempo} BPM | ${State.chordGrid.length} mesures | ${uniqueChords.length} accord${uniqueChords.length > 1 ? 's' : ''} unique${uniqueChords.length > 1 ? 's' : ''}</p>
            </div>
        `;

        // Légende des couleurs
        html += `
            <div style="display: flex; flex-wrap: wrap; gap: 16px; margin-bottom: 20px; padding: 12px; background: #f0f0f0; border-radius: 6px; justify-content: center;">
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span style="width: 16px; height: 16px; background: #1d4ed8; border-radius: 3px;"></span>
                    <span style="font-size: 11px; color: #555;">Fondamentale</span>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span style="width: 16px; height: 16px; background: #3b82f6; border-radius: 3px;"></span>
                    <span style="font-size: 11px; color: #555;">Tierce/Quinte</span>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span style="width: 16px; height: 16px; background: #7c3aed; border-radius: 3px;"></span>
                    <span style="font-size: 11px; color: #555;">Septième</span>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span style="width: 16px; height: 16px; background: #06b6d4; border-radius: 3px;"></span>
                    <span style="font-size: 11px; color: #555;">Extensions (9,11,13)</span>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span style="width: 16px; height: 16px; background: #f97316; border-radius: 3px;"></span>
                    <span style="font-size: 11px; color: #555;">Altérations</span>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span style="width: 16px; height: 16px; background: #fbbf24; border-radius: 3px;"></span>
                    <span style="font-size: 11px; color: #555;">Basse (renversement)</span>
                </div>
            </div>
        `;

        // Section : Cercle chromatique global
        html += `
            <div style="margin-bottom: 24px; text-align: center;">
                <h3 style="font-size: 14px; font-weight: 600; color: #333; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #ddd; text-transform: uppercase; letter-spacing: 1px;">Vue d'ensemble harmonique</h3>
                <div style="background: #fff; padding: 16px; border-radius: 8px; border: 1px solid #e0e0e0; display: inline-block;">
                    ${this.generateGlobalChromaticCircleSVG()}
                    <p style="font-size: 11px; color: #888; margin-top: 12px;">Les notes communes à plusieurs accords sont plus grandes. Le chiffre indique le nombre d'accords.</p>
                </div>
            </div>
        `;

        // Section : Dictionnaire des accords utilisés
        html += `
            <div style="margin-bottom: 24px;">
                <h3 style="font-size: 14px; font-weight: 600; color: #333; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #ddd; text-transform: uppercase; letter-spacing: 1px;">Accords utilisés</h3>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px;">
        `;
        
        uniqueChords.forEach(chord => {
            html += this.generateChordCard(chord);
        });
        
        html += '</div></div>';

        // Section : Grille de progression
        html += `
            <div style="margin-top: 24px;">
                <h3 style="font-size: 14px; font-weight: 600; color: #333; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #ddd; text-transform: uppercase; letter-spacing: 1px;">Progression</h3>
                <div style="display: flex; flex-direction: column; gap: 0;">
        `;
        
        for (let i = 0; i < State.chordGrid.length; i += 4) {
            html += `<div style="display: flex; border: 2px solid #333; ${i > 0 ? 'border-top: none;' : ''}">`;
            html += `<span style="width: 36px; display: flex; align-items: center; justify-content: center; background: #333; color: white; font-size: 12px; font-weight: 600;">${i + 1}</span>`;
            for (let j = i; j < Math.min(i + 4, State.chordGrid.length); j++) {
                const chord = State.chordGrid[j];
                const invFr = chord.inversion > 0 ? `/${NOTE_FR[chord.bassNote]}` : '';
                html += `<div style="flex: 1; padding: 16px; text-align: center; font-size: 18px; font-weight: 600; color: #1a1a1a; border-left: 1px solid #ccc; background: #fafafa; min-height: 56px; display: flex; align-items: center; justify-content: center;">${chord.nameFr}${invFr}</div>`;
            }
            // Remplir les cellules vides
            const remaining = 4 - Math.min(4, State.chordGrid.length - i);
            for (let k = 0; k < remaining; k++) {
                html += `<div style="flex: 1; padding: 16px; text-align: center; border-left: 1px solid #ccc; background: #f0f0f0; min-height: 56px; color: #ccc;">—</div>`;
            }
            html += '</div>';
        }
        
        html += '</div></div>';

        return html;
    },

    getUniqueChords() {
        const seen = new Set();
        const unique = [];
        
        State.chordGrid.forEach(chord => {
            const id = Utils.getChordId(chord);
            if (!seen.has(id)) {
                seen.add(id);
                unique.push(chord);
            }
        });
        
        return unique;
    },

    generateChordCard(chord) {
        const invFr = chord.inversion > 0 ? `/${NOTE_FR[chord.bassNote]}` : '';
        const invUs = chord.inversion > 0 ? `/${chord.bassNote}` : '';
        
        // Couleurs selon le type
        const typeColors = {
            root: '#1d4ed8',
            core: '#3b82f6',
            seventh: '#7c3aed',
            extension: '#06b6d4',
            altered: '#f97316'
        };
        
        // Obtenir les notes avec leur type
        const notesWithTypes = Utils.getChordNotesWithTypes(chord.root, chord.type);
        
        // Notes formatées avec couleurs selon le type (même traitement pour toutes les notes)
        const notesStr = notesWithTypes.map(({ note, type, name }) => {
            const color = typeColors[type] || '#3b82f6';
            const weight = (type === 'root' || type === 'core') ? '700' : '500';
            const formatted = `${NOTE_FR[note]}`;
            const intervalLabel = name !== 'Fond.' ? `<span style="font-size: 9px; color: #888;">(${name})</span>` : '';
            return `<span style="color: ${color}; font-weight: ${weight};">${formatted}</span>${intervalLabel}`;
        }).join(' − ');

        return `
            <div style="background: #f8f9fa; border: 2px solid #e0e0e0; border-radius: 8px; padding: 16px; text-align: center;">
                <div style="margin-bottom: 12px;">
                    <span style="font-size: 24px; font-weight: 700; color: #1a1a1a; display: block;">${chord.nameFr}${invFr}</span>
                    <span style="font-size: 14px; color: #666;">(${chord.name}${invUs})</span>
                </div>
                ${this.generatePianoSVG(chord)}
                <div style="font-size: 13px; color: #444; margin-top: 12px; padding-top: 8px; border-top: 1px solid #e0e0e0; line-height: 1.8;">${notesStr}</div>
                ${chord.inversion > 0 ? `<div style="font-size: 11px; color: #888; margin-top: 6px; font-style: italic;">Renversement ${chord.inversion}</div>` : ''}
            </div>
        `;
    },

    // Générer un piano en SVG pour un rendu parfait à l'export
    generatePianoSVG(chord) {
        // Obtenir les notes avec leur type
        const notesWithTypes = Utils.getChordNotesWithTypes(chord.root, chord.type);
        const noteTypeMap = {};
        notesWithTypes.forEach(({ note, type }) => {
            noteTypeMap[note] = type;
        });
        
        // Couleurs selon le type
        const typeColorsWhite = {
            root: '#1d4ed8',
            core: '#3b82f6',
            seventh: '#7c3aed',
            extension: '#06b6d4',
            altered: '#f97316'
        };
        const typeColorsBlack = {
            root: '#1e40af',
            core: '#2563eb',
            seventh: '#6d28d9',
            extension: '#0891b2',
            altered: '#ea580c'
        };
        
        const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        const blackKeys = [
            { note: 'C#', x: 18 },
            { note: 'D#', x: 44 },
            { note: 'F#', x: 96 },
            { note: 'G#', x: 122 },
            { note: 'A#', x: 148 }
        ];
        
        const keyWidth = 26;
        const keyHeight = 80;
        const blackKeyWidth = 16;
        const blackKeyHeight = 50;
        const totalWidth = keyWidth * 7;
        
        let svg = `<svg width="${totalWidth}" height="${keyHeight}" viewBox="0 0 ${totalWidth} ${keyHeight}" style="display: block; margin: 0 auto;">`;
        
        // Touches blanches
        whiteKeys.forEach((note, i) => {
            const isActive = noteTypeMap.hasOwnProperty(note);
            const noteType = noteTypeMap[note] || 'core';
            const x = i * keyWidth;
            
            let fill = '#ffffff';
            let stroke = '#999';
            if (isActive) {
                fill = typeColorsWhite[noteType] || this.colors.active;
            }
            
            svg += `<rect x="${x}" y="0" width="${keyWidth - 1}" height="${keyHeight - 1}" fill="${fill}" stroke="${stroke}" stroke-width="1" rx="0 0 3 3"/>`;
            
            // Label de la note
            const textColor = isActive ? '#ffffff' : '#999';
            svg += `<text x="${x + keyWidth/2}" y="${keyHeight - 8}" font-size="9" fill="${textColor}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="${isActive ? '600' : '400'}">${NOTE_FR[note]}</text>`;
            
            // Indicateur du type d'intervalle pour les notes actives
            if (isActive) {
                const intervalName = notesWithTypes.find(n => n.note === note)?.name || '';
                if (intervalName && intervalName !== 'Fond.') {
                    svg += `<text x="${x + keyWidth/2}" y="14" font-size="7" fill="#ffffff" text-anchor="middle" font-family="Arial, sans-serif" font-weight="500">${intervalName}</text>`;
                }
            }
        });
        
        // Touches noires
        blackKeys.forEach(({ note, x }) => {
            const isActive = noteTypeMap.hasOwnProperty(note);
            const noteType = noteTypeMap[note] || 'core';
            
            let fill = '#1a1a1a';
            if (isActive) {
                fill = typeColorsBlack[noteType] || this.colors.activeDark;
            }
            
            svg += `<rect x="${x}" y="0" width="${blackKeyWidth}" height="${blackKeyHeight}" fill="${fill}" rx="0 0 2 2"/>`;
            
            // Indicateur si actif avec le nom de l'intervalle
            if (isActive) {
                const intervalName = notesWithTypes.find(n => n.note === note)?.name || '';
                svg += `<text x="${x + blackKeyWidth/2}" y="${blackKeyHeight - 6}" font-size="6" fill="#ffffff" text-anchor="middle" font-family="Arial, sans-serif" font-weight="500">${intervalName}</text>`;
            }
        });
        
        svg += '</svg>';
        return svg;
    },

    // Générer un cercle chromatique en SVG pour l'export
    generateChromaticCircleSVG(chord) {
        // Obtenir les notes avec leur type
        const notesWithTypes = Utils.getChordNotesWithTypes(chord.root, chord.type);
        const noteTypeMap = {};
        notesWithTypes.forEach(({ note, type }) => {
            noteTypeMap[note] = type;
        });
        
        // Couleurs selon le type
        const typeColors = {
            root: '#1d4ed8',
            core: '#3b82f6',
            seventh: '#7c3aed',
            extension: '#06b6d4',
            altered: '#f97316'
        };
        
        const size = 120;
        const centerX = size / 2;
        const centerY = size / 2;
        const radius = 42;
        const noteRadius = 14;
        
        let svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="display: block; margin: 0 auto;">`;
        
        // Cercle de fond
        svg += `<circle cx="${centerX}" cy="${centerY}" r="${radius + 8}" fill="none" stroke="#e5e7eb" stroke-width="1"/>`;
        
        // Notes du cercle chromatique
        NOTES.forEach((note, i) => {
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            
            const isActive = noteTypeMap.hasOwnProperty(note);
            const noteType = noteTypeMap[note] || 'core';
            
            // Cercle de la note
            const fill = isActive ? typeColors[noteType] : '#f3f4f6';
            const stroke = isActive ? typeColors[noteType] : '#d1d5db';
            const textColor = isActive ? '#ffffff' : '#6b7280';
            const r = isActive ? noteRadius : noteRadius - 2;
            
            svg += `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
            
            // Nom de la note (format français)
            svg += `<text x="${x}" y="${y + 1}" font-size="8" fill="${textColor}" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-weight="${isActive ? '700' : '400'}">${NOTE_FR[note]}</text>`;
        });
        
        // Lignes connectant les notes actives (accords)
        const activeNotes = NOTES.filter(note => noteTypeMap.hasOwnProperty(note));
        if (activeNotes.length >= 2) {
            const points = activeNotes.map(note => {
                const i = NOTES.indexOf(note);
                const angle = (i * 30 - 90) * (Math.PI / 180);
                return {
                    x: centerX + radius * Math.cos(angle),
                    y: centerY + radius * Math.sin(angle)
                };
            });
            
            // Dessiner le polygone
            const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';
            svg += `<path d="${pathD}" fill="rgba(59, 130, 246, 0.1)" stroke="#3b82f6" stroke-width="1.5" stroke-linejoin="round"/>`;
        }
        
        svg += '</svg>';
        return svg;
    },

    // Générer le cercle chromatique global avec toutes les notes de la grille
    generateGlobalChromaticCircleSVG() {
        const size = 300;
        const centerX = size / 2;
        const centerY = size / 2;
        const radius = 110;
        const noteRadius = 22;
        
        // Couleurs selon le type d'intervalle
        const typeColors = {
            root: '#1d4ed8',
            core: '#3b82f6',
            seventh: '#7c3aed',
            extension: '#06b6d4',
            altered: '#f97316'
        };
        
        // Compter les occurrences de chaque note (comme dans updateVisualization)
        const noteCount = {};
        NOTES.forEach(n => noteCount[n] = { count: 0, firstChordIdx: -1, chordIds: new Set(), noteType: 'core' });
        
        State.chordGrid.forEach((chord, idx) => {
            const chordId = Utils.getChordId(chord);
            chord.notes.forEach(note => {
                if (!noteCount[note].chordIds.has(chordId)) {
                    noteCount[note].count++;
                    noteCount[note].chordIds.add(chordId);
                    if (noteCount[note].firstChordIdx === -1) {
                        noteCount[note].firstChordIdx = idx;
                        noteCount[note].noteType = Utils.getNoteTypeInChord(note, chord);
                    }
                }
            });
        });
        
        let svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="display: block; margin: 0 auto;">`;
        
        // Cercle de fond
        svg += `<circle cx="${centerX}" cy="${centerY}" r="${radius + 15}" fill="#fafafa" stroke="#e5e7eb" stroke-width="2"/>`;
        
        // Dessiner les arcs entre les notes des accords
        State.chordGrid.forEach((chord, chordIdx) => {
            const noteIndices = chord.notes.map(n => NOTES.indexOf(n));
            const color = CHORD_COLORS[chordIdx % CHORD_COLORS.length];
            
            for (let i = 0; i < noteIndices.length; i++) {
                const idx1 = noteIndices[i];
                const idx2 = noteIndices[(i + 1) % noteIndices.length];
                
                const angle1 = (idx1 * 30 - 90) * (Math.PI / 180);
                const angle2 = (idx2 * 30 - 90) * (Math.PI / 180);
                
                const x1 = centerX + radius * Math.cos(angle1);
                const y1 = centerY + radius * Math.sin(angle1);
                const x2 = centerX + radius * Math.cos(angle2);
                const y2 = centerY + radius * Math.sin(angle2);
                
                svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1.5" stroke-opacity="0.4"/>`;
            }
        });
        
        // Notes du cercle chromatique
        NOTES.forEach((note, i) => {
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            
            const data = noteCount[note];
            const isActive = data.count > 0;
            const isShared = data.count > 1;
            const scale = isActive ? Math.min(1 + (data.count - 1) * 0.15, 1.5) : 0.85;
            const r = noteRadius * scale;
            
            // Couleur selon le type
            const fill = isActive ? (typeColors[data.noteType] || '#3b82f6') : '#f3f4f6';
            const stroke = isShared ? '#ffffff' : (isActive ? fill : '#d1d5db');
            const strokeWidth = isShared ? 3 : 1.5;
            const textColor = isActive ? '#ffffff' : '#9ca3af';
            
            // Ombre pour les notes partagées
            if (isShared) {
                svg += `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="6"/>`;
            }
            
            svg += `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`;
            
            // Nom de la note
            svg += `<text x="${x}" y="${y - 2}" font-size="${isActive ? 11 : 9}" fill="${textColor}" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-weight="${isActive ? '700' : '400'}">${NOTE_FR[note]}</text>`;
            
            // Notation US en dessous
            svg += `<text x="${x}" y="${y + 9}" font-size="7" fill="${isActive ? 'rgba(255,255,255,0.7)' : '#bbb'}" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif">${note}</text>`;
            
            // Indicateur du nombre d'accords
            if (isShared) {
                svg += `<circle cx="${x + r - 4}" cy="${y - r + 4}" r="8" fill="#333" stroke="#fff" stroke-width="1"/>`;
                svg += `<text x="${x + r - 4}" y="${y - r + 5}" font-size="8" fill="#fff" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-weight="600">${data.count}</text>`;
            }
        });
        
        svg += '</svg>';
        return svg;
    },

    async exportPDF() {
        const { jsPDF } = window.jspdf;
        const content = document.getElementById('leadSheet');
        
        // Convertir les SVG en canvas pour html2canvas
        await this.convertSVGsToCanvas(content);
        
        const canvas = await html2canvas(content, {
            scale: 3,
            backgroundColor: '#ffffff',
            useCORS: true,
            logging: false,
            allowTaint: true
        });
        
        const imgData = canvas.toDataURL('image/png', 1.0);
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        const pageHeight = pdf.internal.pageSize.getHeight();
        
        // Gestion multi-pages si nécessaire
        if (pdfHeight > pageHeight - 10) {
            let position = 0;
            let remainingHeight = pdfHeight;
            
            while (remainingHeight > 0) {
                pdf.addImage(imgData, 'PNG', 5, 5 - position, pdfWidth - 10, pdfHeight);
                remainingHeight -= (pageHeight - 10);
                position += (pageHeight - 10);
                
                if (remainingHeight > 0) {
                    pdf.addPage();
                }
            }
        } else {
            pdf.addImage(imgData, 'PNG', 5, 5, pdfWidth - 10, pdfHeight);
        }
        
        const title = document.getElementById('songTitle').value || 'lead-sheet';
        pdf.save(`${title.replace(/\s+/g, '-').toLowerCase()}.pdf`);
        
        // Restaurer les SVG
        this.restoreSVGs(content);
    },

    async exportImage() {
        const content = document.getElementById('leadSheet');
        
        // Convertir les SVG en canvas pour html2canvas
        await this.convertSVGsToCanvas(content);
        
        const canvas = await html2canvas(content, {
            scale: 3,
            backgroundColor: '#ffffff',
            useCORS: true,
            logging: false,
            allowTaint: true
        });
        
        const link = document.createElement('a');
        const title = document.getElementById('songTitle').value || 'lead-sheet';
        link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.png`;
        link.href = canvas.toDataURL('image/png', 1.0);
        link.click();
        
        // Restaurer les SVG
        this.restoreSVGs(content);
    },

    // Convertir les SVG en canvas pour un meilleur rendu avec html2canvas
    async convertSVGsToCanvas(container) {
        const svgs = container.querySelectorAll('svg');
        
        for (const svg of svgs) {
            const svgData = new XMLSerializer().serializeToString(svg);
            const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(svgBlob);
            
            const img = new Image();
            img.src = url;
            
            await new Promise((resolve) => {
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = svg.width.baseVal.value * 2;
                    canvas.height = svg.height.baseVal.value * 2;
                    canvas.style.width = svg.width.baseVal.value + 'px';
                    canvas.style.height = svg.height.baseVal.value + 'px';
                    canvas.style.display = 'block';
                    canvas.style.margin = '0 auto';
                    
                    const ctx = canvas.getContext('2d');
                    ctx.scale(2, 2);
                    ctx.drawImage(img, 0, 0);
                    
                    // Stocker l'original pour restauration
                    svg._originalDisplay = svg.style.display;
                    svg.style.display = 'none';
                    svg._canvas = canvas;
                    svg.parentNode.insertBefore(canvas, svg);
                    
                    URL.revokeObjectURL(url);
                    resolve();
                };
            });
        }
    },

    // Restaurer les SVG après export
    restoreSVGs(container) {
        const svgs = container.querySelectorAll('svg');
        
        for (const svg of svgs) {
            if (svg._canvas) {
                svg._canvas.remove();
                svg.style.display = svg._originalDisplay || '';
                delete svg._canvas;
                delete svg._originalDisplay;
            }
        }
    }
};

// ============================================
// EXPORT - Exportation image/PDF
// ============================================

const Export = {
    // Exporter en utilisant le Lead Sheet (avec pianos)
    async toImage() {
        // Ouvrir le Lead Sheet, exporter, puis fermer
        LeadSheet.show();
        await new Promise(resolve => setTimeout(resolve, 100)); // Attendre le rendu
        await LeadSheet.exportImage();
        LeadSheet.hide();
    },

    async toPDF() {
        // Ouvrir le Lead Sheet, exporter, puis fermer
        LeadSheet.show();
        await new Promise(resolve => setTimeout(resolve, 100)); // Attendre le rendu
        await LeadSheet.exportPDF();
        LeadSheet.hide();
    },

    // Export rapide de la grille seule (sans pianos)
    async gridToImage() {
        const gridContainer = document.querySelector('.chord-grid');
        
        const canvas = await html2canvas(gridContainer, {
            scale: 2,
            backgroundColor: '#141414'
        });
        
        const link = document.createElement('a');
        const title = document.getElementById('songTitle').value || 'chord-grid';
        link.download = `${title.replace(/\s+/g, '-').toLowerCase()}-grid.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    }
};

// ============================================
// STORAGE - Persistance des données
// ============================================

const Storage = {
    // Sauvegarder automatiquement dans localStorage
    autoSave() {
        const data = this.serialize();
        localStorage.setItem(CONFIG.AUTOSAVE_KEY, JSON.stringify(data));
    },

    // Charger depuis localStorage
    autoLoad() {
        const saved = localStorage.getItem(CONFIG.AUTOSAVE_KEY);
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.deserialize(data);
                return true;
            } catch (e) {
                console.error('Erreur lors du chargement de la session:', e);
            }
        }
        return false;
    },

    // Sérialiser l'état actuel
    serialize() {
        return {
            version: '2.0',
            title: document.getElementById('songTitle').value,
            artist: document.getElementById('songArtist').value,
            tempo: parseInt(document.getElementById('tempoInput').value) || CONFIG.DEFAULT_TEMPO,
            isLooping: State.isLooping,
            metronomeEnabled: State.metronomeEnabled,
            chordGrid: State.chordGrid.map(chord => ({
                root: chord.root,
                type: chord.type,
                inversion: chord.inversion
            })),
            selectedRoot: State.selectedRoot,
            currentInversion: State.inversion,
            currentChordType: State.selectedChordType,
            activeCategory: State.activeCategory
        };
    },

    // Désérialiser et restaurer l'état
    deserialize(data) {
        // Titre et artiste
        if (data.title) document.getElementById('songTitle').value = data.title;
        if (data.artist) document.getElementById('songArtist').value = data.artist;
        if (data.tempo) document.getElementById('tempoInput').value = data.tempo;
        
        // État
        State.isLooping = data.isLooping || false;
        State.metronomeEnabled = data.metronomeEnabled !== false;
        State.selectedRoot = data.selectedRoot || 'C';
        State.inversion = data.currentInversion || 0;
        State.selectedChordType = data.currentChordType || 'major';
        State.activeCategory = data.activeCategory || 'Tous';
        
        // Reconstruire la grille d'accords
        State.chordGrid = (data.chordGrid || []).map(chordData => {
            const baseNotes = Utils.getChordNotes(chordData.root, chordData.type);
            const notes = Utils.applyInversion(baseNotes, chordData.inversion);
            const bassNote = notes[0];
            
            return {
                root: chordData.root,
                type: chordData.type,
                notes,
                baseNotes,
                name: chordData.root + CHORD_SYMBOLS[chordData.type],
                nameFr: NOTE_FR[chordData.root] + CHORD_SYMBOLS[chordData.type],
                inversion: chordData.inversion,
                bassNote,
                id: `${chordData.root}_${chordData.type}_${chordData.inversion}`
            };
        });
        
        // Mettre à jour l'UI
        document.getElementById('loopToggle').classList.toggle('active', State.isLooping);
        document.getElementById('metronomeToggle').classList.toggle('active', State.metronomeEnabled);
    },

    // Exporter en fichier JSON
    exportToFile() {
        const data = this.serialize();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        const title = document.getElementById('songTitle').value || 'chords';
        link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.json`;
        link.href = url;
        link.click();
        
        URL.revokeObjectURL(url);
    },

    // Importer depuis un fichier JSON
    importFromFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                this.deserialize(data);
                UI.buildGrid();
                UI.updateNoteSelector();
                UI.updateDisplay();
                this.autoSave();
            } catch (err) {
                alert('Erreur lors de la lecture du fichier. Vérifiez que c\'est un fichier JSON valide.');
                console.error(err);
            }
        };
        reader.readAsText(file);
    }
};

// ============================================
// EVENTS - Gestionnaires d'événements
// ============================================

const Events = {
    init() {
        // Type d'accord (select caché - pour compatibilité)
        document.getElementById('chordSelect').addEventListener('change', (e) => {
            if (e.target.value && e.target.value !== State.selectedChordType) {
                ChordSelector.selectChordType(e.target.value);
            }
        });

        // Boutons d'action
        document.getElementById('playBtn').addEventListener('click', () => Audio.playCurrentChord());
        document.getElementById('addToGrid').addEventListener('click', () => UI.addToGrid());
        document.getElementById('clearGrid').addEventListener('click', () => UI.clearGrid());
        
        // Séquence
        document.getElementById('playSequence').addEventListener('click', () => Audio.startSequence());
        document.getElementById('stopSequence').addEventListener('click', () => Audio.stopSequence());

        // Renversement
        document.getElementById('invUp').addEventListener('click', () => {
            const maxInv = Utils.getMaxInversion(State.selectedChordType);
            if (State.inversion < maxInv) {
                State.inversion++;
                UI.updateDisplay();
            }
        });

        document.getElementById('invDown').addEventListener('click', () => {
            if (State.inversion > 0) {
                State.inversion--;
                UI.updateDisplay();
            }
        });

        // Boucle
        document.getElementById('loopToggle').addEventListener('click', () => {
            State.isLooping = !State.isLooping;
            document.getElementById('loopToggle').classList.toggle('active', State.isLooping);
            Storage.autoSave();
        });

        // Métronome
        document.getElementById('metronomeToggle').addEventListener('click', () => {
            Audio.toggleMetronome();
            Storage.autoSave();
        });

        // Tempo
        document.getElementById('tempoInput').addEventListener('change', () => {
            if (State.isPlaying) {
                Tone.Transport.bpm.value = parseInt(document.getElementById('tempoInput').value) || CONFIG.DEFAULT_TEMPO;
            }
            Storage.autoSave();
        });

        // Fichiers
        document.getElementById('saveFile').addEventListener('click', () => Storage.exportToFile());
        document.getElementById('loadFile').addEventListener('click', () => document.getElementById('fileInput').click());
        document.getElementById('fileInput').addEventListener('change', (e) => {
            if (e.target.files[0]) {
                Storage.importFromFile(e.target.files[0]);
                e.target.value = '';
            }
        });

        // Export
        document.getElementById('exportImage').addEventListener('click', () => Export.toImage());
        document.getElementById('exportPDF').addEventListener('click', () => Export.toPDF());

        // Lead Sheet
        document.getElementById('showLeadSheet').addEventListener('click', () => LeadSheet.show());
        document.getElementById('closeLeadSheet').addEventListener('click', () => LeadSheet.hide());
        document.getElementById('exportLeadSheetPDF').addEventListener('click', () => LeadSheet.exportPDF());
        document.getElementById('exportLeadSheetImage').addEventListener('click', () => LeadSheet.exportImage());

        // Fermer le modal en cliquant en dehors
        document.getElementById('leadSheetModal').addEventListener('click', (e) => {
            if (e.target.id === 'leadSheetModal') LeadSheet.hide();
        });

        // Titre et artiste
        document.getElementById('songTitle').addEventListener('change', () => Storage.autoSave());
        document.getElementById('songArtist').addEventListener('change', () => Storage.autoSave());

        // Raccourcis clavier
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT') return;

            switch (e.code) {
                case 'Space':
                    e.preventDefault();
                    if (State.isPlaying) {
                        Audio.stopSequence();
                    } else if (e.shiftKey && State.chordGrid.length > 0) {
                        Audio.startSequence();
                    } else {
                        Audio.playCurrentChord();
                    }
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    const maxInvR = Utils.getMaxInversion(State.selectedChordType);
                    if (State.inversion < maxInvR) {
                        State.inversion++;
                        UI.updateDisplay();
                    }
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    if (State.inversion > 0) {
                        State.inversion--;
                        UI.updateDisplay();
                    }
                    break;
                case 'ArrowUp':
                case 'ArrowDown':
                    e.preventDefault();
                    // Naviguer dans les types d'accords visibles
                    const visibleBtns = [...document.querySelectorAll('.chord-type-btn:not(.hidden)')];
                    const currentIdx = visibleBtns.findIndex(btn => btn.dataset.type === State.selectedChordType);
                    let newIdx;
                    if (e.code === 'ArrowUp') {
                        newIdx = currentIdx > 0 ? currentIdx - 1 : visibleBtns.length - 1;
                    } else {
                        newIdx = currentIdx < visibleBtns.length - 1 ? currentIdx + 1 : 0;
                    }
                    if (visibleBtns[newIdx]) {
                        ChordSelector.selectChordType(visibleBtns[newIdx].dataset.type);
                    }
                    break;
                case 'Enter':
                    e.preventDefault();
                    UI.addToGrid();
                    break;
                case 'KeyM':
                    e.preventDefault();
                    Audio.toggleMetronome();
                    Storage.autoSave();
                    break;
                case 'KeyL':
                    e.preventDefault();
                    State.isLooping = !State.isLooping;
                    document.getElementById('loopToggle').classList.toggle('active', State.isLooping);
                    Storage.autoSave();
                    break;
                case 'Escape':
                    if (State.isPlaying) {
                        Audio.stopSequence();
                    }
                    LeadSheet.hide();
                    // Effacer la recherche
                    const searchInput = document.getElementById('chordSearch');
                    if (searchInput) {
                        searchInput.value = '';
                        ChordSelector.handleSearch('');
                    }
                    break;
                case 'KeyT':
                    // Focus sur la recherche d'accords
                    e.preventDefault();
                    const search = document.getElementById('chordSearch');
                    if (search) search.focus();
                    break;
                case 'Digit1': case 'Digit2': case 'Digit3': case 'Digit4':
                case 'Digit5': case 'Digit6': case 'Digit7': case 'Digit8': case 'Digit9':
                    // Sélection rapide avec les touches numériques
                    if (!e.ctrlKey && !e.altKey) {
                        const num = parseInt(e.code.replace('Digit', ''));
                        ChordSelector.handleNumericShortcut(num);
                    }
                    break;
            }
        });
    }
};

// ============================================
// INIT - Initialisation
// ============================================

function init() {
    UI.buildNoteSelector();
    UI.buildPiano();
    UI.buildChromaticCircle();
    UI.buildGrid();
    
    // Charger la session sauvegardée
    if (Storage.autoLoad()) {
        UI.buildGrid();
        UI.updateNoteSelector();
    }
    
    // Initialiser le sélecteur d'accords
    ChordSelector.init();
    
    UI.updateDisplay();
    UI.updateChordCount();
    Events.init();
    
    // Activer le métronome par défaut
    document.getElementById('metronomeToggle').classList.add('active');
    
    // Auto-save périodique
    setInterval(() => Storage.autoSave(), CONFIG.AUTOSAVE_INTERVAL);
}

// Lancement au chargement du DOM
document.addEventListener('DOMContentLoaded', init);
