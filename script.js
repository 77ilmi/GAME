/* ========================================================
   월영의 세레나데 (Moonlit Serenade) : 메인 스크립트
   2D 다크 판타지 비주얼 노벨 / 미연시 게임 엔진
   ======================================================== */

// --- 1. 웹 오디오 시스템 (Web Audio API 신디사이저 내장) ---
class GothicSoundEngine {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.bgmPlaying = false;
        this.bgmTimer = null;
        this.tempo = 96;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // 부드러운 고딕 오르골 / 하프시코드 단음
    playPluck(freq, duration = 1.2, gainLevel = 0.15) {
        if (!this.ctx || this.isMuted) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // 따뜻하고 몽환적인 삼각파 + 사인파 블렌드
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(gainLevel, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + duration);
    }

    // 텍스트 타이핑 효과음
    playTypewriter() {
        if (!this.ctx || this.isMuted) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        const randFreq = 650 + Math.random() * 180;
        osc.frequency.setValueAtTime(randFreq, now);

        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.05);
    }

    // UI 클릭 사운드
    playClick() {
        this.init();
        this.playPluck(523.25, 0.25, 0.1); // C5
    }

    // 호감도 상승 영롱한 차임
    playAffectionUp() {
        this.init();
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C - E - G - C
        notes.forEach((freq, idx) => {
            setTimeout(() => {
                this.playPluck(freq, 1.0, 0.18);
            }, idx * 90);
        });
    }

    // 광기/긴장감 효과음 (오싹한 저음 드론)
    playMadnessUp() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now); // A2
        osc.frequency.exponentialRampToValueAtTime(73.42, now + 1.2); // D2

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 1.2);
    }

    // 고딕 다크 판타지 BGM (아련하고 아름다운 오르골 아르페지오 루프)
    startGothicBgm() {
        this.init();
        if (this.bgmPlaying) return;
        this.bgmPlaying = true;

        // D단조 / A단조 몽환적인 멜로디 루프
        const melody = [
            440.00, 523.25, 659.25, 523.25,  // A4 - C5 - E5 - C5
            415.30, 493.88, 659.25, 493.88,  // G#4 - B4 - E5 - B4
            392.00, 493.88, 587.33, 493.88,  // G4 - B4 - D5 - B4
            369.99, 440.00, 587.33, 440.00,  // F#4 - A4 - D5 - A4
            349.23, 440.00, 523.25, 440.00,  // F4 - A4 - C5 - A4
            329.63, 392.00, 493.88, 392.00,  // E4 - G4 - B4 - G4
            293.66, 349.23, 440.00, 349.23,  // D4 - F4 - A4 - F4
            329.63, 415.30, 493.88, 415.30   // E4 - G#4 - B4 - G#4
        ];

        let step = 0;
        const interval = 280; // ms

        const tick = () => {
            if (!this.bgmPlaying) return;
            const freq = melody[step % melody.length];
            this.playPluck(freq, 1.4, 0.08);

            // 4박자마다 은은한 저음 베이스 화음
            if (step % 4 === 0) {
                const bassFreq = freq / 4;
                this.playPluck(bassFreq, 1.8, 0.07);
            }

            step++;
            this.bgmTimer = setTimeout(tick, interval);
        };

        tick();
    }

    stopBgm() {
        this.bgmPlaying = false;
        if (this.bgmTimer) {
            clearTimeout(this.bgmTimer);
            this.bgmTimer = null;
        }
    }

    toggleBgm() {
        if (this.bgmPlaying) {
            this.stopBgm();
            return false;
        } else {
            this.startGothicBgm();
            return true;
        }
    }
}

const audio = new GothicSoundEngine();

// --- 2. 배경 파티클 (달빛 먼지 & 검은 깃털 & 반딧불) ---
class AmbientParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());

        for (let i = 0; i < 45; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 3 + 1,
                speedX: (Math.random() - 0.5) * 0.4,
                speedY: Math.random() * 0.5 + 0.2,
                opacity: Math.random() * 0.6 + 0.2,
                color: Math.random() > 0.6 ? 'rgba(247, 191, 210, ' : 'rgba(180, 147, 204, '
            });
        }
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let p of this.particles) {
            p.x += p.speedX;
            p.y += p.speedY;

            if (p.y > this.canvas.height) {
                p.y = -10;
                p.x = Math.random() * this.canvas.width;
            }
            if (p.x < 0) p.x = this.canvas.width;
            if (p.x > this.canvas.width) p.x = 0;

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color + p.opacity + ')';
            this.ctx.shadowBlur = 8;
            this.ctx.shadowColor = 'rgba(247, 191, 210, 0.5)';
            this.ctx.fill();
        }

        requestAnimationFrame(() => this.animate());
    }
}

// --- 3. 아이템 데이터베이스 (Image 1 & 2 테마 기반 8종) ---
const ITEM_DATABASE = [
    {
        id: 'cutter',
        name: '녹슨 커터칼',
        icon: '🔪',
        count: 1,
        desc: '날이 일부 마모된 핑크빛 커터칼. 루미의 방에서 자주 발견된다.',
        type: 'gift',
        target: 'rumi',
        giftDialogue: '루미: "...이걸 돌려주는 거야? 바보... 내가 또 장난칠까 봐 걱정돼서 그래? 흥... 그래도 고마워."'
    },
    {
        id: 'comb',
        name: '은빛 세공 빗',
        icon: '🪮',
        count: 1,
        desc: '섬세한 장미와 날개 문양이 세공된 앤틱 은빗. 머리를 빗겨줄 때 신비한 유대가 생긴다.',
        type: 'cg_trigger',
        target: 'rumi',
        giftDialogue: '루미: "이... 이건...! 너무 아름다워... 당신이 직접 내 머리를 빗겨줄래...?"'
    },
    {
        id: 'pill',
        name: '영혼의 알약',
        icon: '💊',
        count: 1,
        desc: '십자가가 그려진 캡슐. 불안과 어둠에 휩싸인 마음을 고요하게 잠재워준다.',
        type: 'consumable',
        target: 'rumi',
        giftDialogue: '루미: "알약... 이걸 먹으면 네 목소리가 조금 더 다정하게 들릴까?"'
    },
    {
        id: 'rose',
        name: '핏빛 흑장미',
        icon: '🥀',
        count: 1,
        desc: '대성당 묘지 주변에서만 자라나는 검붉은 장미. 영원한 사랑과 피의 맹세를 상징한다.',
        type: 'gift',
        target: 'meln',
        giftDialogue: '멜른: "어머나... 이토록 짙고 매혹적인 장미라니. 당신의 마음, 소중히 간직할게요."'
    },
    {
        id: 'ribbon',
        name: '고딕 블랙 리본',
        icon: '🎀',
        count: 0,
        desc: '레이스 프릴이 달린 실크 리본. 소녀들의 머리칼이나 옷깃을 우아하게 장식한다.',
        type: 'gift',
        target: 'all'
    },
    {
        id: 'skull_amulet',
        name: '해골 부적',
        icon: '💀',
        count: 0,
        desc: '작은 백골 세공 장식. 성당의 어두운 저주와 환각으로부터 이성을 지켜준다.',
        type: 'status',
        target: 'self'
    },
    {
        id: 'plush',
        name: '박쥐 인형',
        icon: '🧸',
        count: 0,
        desc: '날개 달린 검은 고양이 인형. 외로운 밤을 달래주는 성당의 귀여운 수호자.',
        type: 'gift',
        target: 'all'
    },
    {
        id: 'key',
        name: '황혼의 오르골 열쇠',
        icon: '🗝️',
        count: 0,
        desc: '대성당 지하 밀실의 비밀 오르골을 열 수 있는 녹슨 황동 열쇠.',
        type: 'special',
        target: 'secret'
    }
];

// --- 4. 시나리오 데이터 (스토리 대화, 선택지, 이벤트) ---
const SCENARIO_FLOW = [
    // 0: 인트로
    {
        id: 'intro_1',
        bg: 'assets/bg_cathedral.jpg',
        speaker: '시스템',
        text: '영원히 달이 지지 않는 고딕의 영지... 샤를로트 대성당의 육중한 철문 앞에 섰다.',
        heroine: 'none'
    },
    {
        id: 'intro_2',
        bg: 'assets/bg_cathedral.jpg',
        speaker: '주인공',
        text: '찬란했던 기억은 모두 안개 속에 지워졌다. 내 손에 쥐여진 것은 차가운 은빛 열쇠와 장미 한 송이뿐.',
        heroine: 'none'
    },
    {
        id: 'intro_3',
        bg: 'assets/bg_cathedral.jpg',
        speaker: '시스템',
        text: '스테인드글라스 너머로 푸른 촛불이 일렁이고, 오르골의 서글픈 멜로디가 밤공기를 타고 흐른다.',
        heroine: 'none',
        choices: [
            { text: '성당의 굳게 닫힌 문을 두드린다', next: 'cathedral_enter', loveChange: 0, madnessChange: 0 },
            { text: '주변의 묘비와 장미 넝쿨을 먼저 조사한다', next: 'cathedral_explore', loveChange: 0, madnessChange: 5 }
        ]
    },

    // 성당 탐색 분기
    {
        id: 'cathedral_explore',
        bg: 'assets/bg_cathedral.jpg',
        speaker: '주인공',
        text: '묘비 사이에서 서늘한 기운을 내뿜는 검붉은 장미 넝쿨을 발견했다. 장미의 가시에 손끝이 살짝 베였다.',
        heroine: 'none',
        action: (game) => {
            game.obtainItem('rose', 1);
            game.obtainItem('skull_amulet', 1);
        },
        next: 'cathedral_enter'
    },

    // 성당 입장 -> 루미의 방
    {
        id: 'cathedral_enter',
        bg: 'assets/bg_rumi_frame.jpg',
        speaker: '시스템',
        text: '끼이익— 소리를 내며 열린 성당 안쪽 밀실. 그곳에는 은발의 트윈테일을 늘어뜨린 작은 소녀가 홀로 앉아 있었다.',
        heroine: 'rumi',
        heroineMode: 'rumi-mode'
    },
    {
        id: 'rumi_encounter_1',
        bg: 'assets/bg_rumi_frame.jpg',
        speaker: '루미 (Rumi)',
        text: '...누구야? 또 길을 잃은 불쌍한 양새끼인가? 여긴 당신 같은 사람이 발을 들일 곳이 아닌데.',
        heroine: 'rumi',
        heroineMode: 'rumi-mode'
    },
    {
        id: 'rumi_encounter_2',
        bg: 'assets/bg_rumi_frame.jpg',
        speaker: '루미 (Rumi)',
        text: '다가오지 마... 안 그러면, 내 이 커터칼이 당신의 여린 목덜미를 베어버릴지도 모르니까.',
        heroine: 'rumi',
        heroineMode: 'rumi-mode',
        choices: [
            { text: '"손에 든 게 너무 위험해 보여. 내려놓아 줄래?" (다정하게 건넨다)', next: 'rumi_choice_gentle', loveChange: 15, madnessChange: -5 },
            { text: '"네 머리에 꽂힌 해골 핀, 아주 사랑스러운데." (미소를 짓는다)', next: 'rumi_choice_compliment', loveChange: 25, madnessChange: 0 },
            { text: '"너도 이곳에 갇힌 건가? 날 어떻게 할 셈이지?" (경계한다)', next: 'rumi_choice_wary', loveChange: -5, madnessChange: 10 }
        ]
    },

    // 루미 반응들
    {
        id: 'rumi_choice_gentle',
        bg: 'assets/bg_rumi_frame.jpg',
        speaker: '루미 (Rumi)',
        text: '...하, 웃기지 마. 날 걱정하는 척 위선 떨지 마! ...하지만, 당신의 눈빛엔 거짓이 없어 보이네...',
        heroine: 'rumi',
        next: 'rumi_dialogue_continue'
    },
    {
        id: 'rumi_choice_compliment',
        bg: 'assets/bg_rumi_frame.jpg',
        speaker: '루미 (Rumi)',
        text: '엑...?! 무, 무슨 소릴 하는 거야 변태! 갑자기 그런 말을 하면... 가, 가슴이 두근거리잖아 바보야!',
        heroine: 'rumi',
        heroineState: 'blushing',
        action: (game) => { audio.playAffectionUp(); },
        next: 'rumi_dialogue_continue'
    },
    {
        id: 'rumi_choice_wary',
        bg: 'assets/bg_rumi_frame.jpg',
        speaker: '루미 (Rumi)',
        text: '후후... 경계하는 눈빛 좋네. 하지만 명심해. 이 성당에서 날 거스르면, 평생 영혼의 인형으로 만들어버릴 거야.',
        heroine: 'rumi',
        action: (game) => { audio.playMadnessUp(); },
        next: 'rumi_dialogue_continue'
    },

    {
        id: 'rumi_dialogue_continue',
        bg: 'assets/bg_rumi_frame.jpg',
        speaker: '루미 (Rumi)',
        text: '내 이름은 루미야. 저주받은 타락천사이자... 이 성소의 외톨이지. 서쪽 별채엔 멜른 언니가 있을 텐데... 날 두고 거기로 갈 거야?',
        heroine: 'rumi',
        choices: [
            { text: '"루미 곁에 조금 더 머물고 싶어."', next: 'stay_with_rumi', loveChange: 20, madnessChange: 0 },
            { text: '"서쪽 별채의 멜른을 만나러 가보자."', next: 'visit_tearoom', loveChange: 5, madnessChange: 0 }
        ]
    },

    // 루미와 단둘이 있는 루트
    {
        id: 'stay_with_rumi',
        bg: 'assets/bg_rumi_frame.jpg',
        speaker: '루미 (Rumi)',
        text: '정말...? 날 선택해 준 거야? ...헤헤, 기뻐. 하지만 거짓말이면 정말 가만두지 않을 거야.',
        heroine: 'rumi',
        heroineState: 'blushing',
        next: 'free_action_phase'
    },

    // 멜른의 티룸 루트 (Image 8 배경)
    {
        id: 'visit_tearoom',
        bg: 'assets/bg_tearoom.jpg',
        speaker: '시스템',
        text: '화려한 샹들리에와 장미 찻잔이 놓인 서쪽 응접실. 우아한 고딕 드레스를 입은 두 아가씨가 당신을 맞이한다.',
        heroine: 'meln',
        heroineMode: 'meln-mode'
    },
    {
        id: 'meln_1',
        bg: 'assets/bg_tearoom.jpg',
        speaker: '멜른 (Meln)',
        text: '어머나... 레온의 방에서 손님이 오셨군요? 후후, 환영해요. 황혼의 티타임에 맞춰 오셨네요.',
        heroine: 'meln',
        heroineMode: 'meln-mode'
    },
    {
        id: 'meln_2',
        bg: 'assets/bg_tearoom.jpg',
        speaker: '멜른 (Meln)',
        text: '저는 멜른. 그리고 저기 수줍어하는 아이는 릴리랍니다. 이 영지는 언제나 차가우니, 따스한 홍차 한 잔 어떠세요?',
        heroine: 'meln',
        heroineMode: 'meln-mode',
        choices: [
            { text: '"멜른이 건네는 은빛 찻잔을 받는다"', next: 'tea_accept', loveChange: 15, madnessChange: 0 },
            { text: '"성당의 저주와 탈출 방법에 대해 묻는다"', next: 'ask_curse', loveChange: 0, madnessChange: 10 }
        ]
    },
    {
        id: 'tea_accept',
        bg: 'assets/bg_tearoom.jpg',
        speaker: '멜른 (Meln)',
        text: '향긋한 베르가못과 달콤한 피의 향... 당신이 마음에 쏙 들어요. 우리와 함께 영원히 이곳에 머물러주시겠어요?',
        heroine: 'meln',
        next: 'free_action_phase'
    },
    {
        id: 'ask_curse',
        bg: 'assets/bg_tearoom.jpg',
        speaker: '멜른 (Meln)',
        text: '저주라니... 후후, 가혹한 질문이네요. 달이 지지 않는 한 누구도 이곳을 떠날 수 없어요. 단 하나... 은빛 세공 빗의 의식을 치르지 않는다면요.',
        heroine: 'meln',
        next: 'free_action_phase'
    },

    // 자유 행동 / 심화 페이즈
    {
        id: 'free_action_phase',
        bg: 'assets/bg_rumi_frame.jpg',
        speaker: '시스템',
        text: '깊은 밤이 무르익고 있습니다. 좌측의 [조사] 버튼으로 단서를 찾거나, 우측 인벤토리의 [은빛 세공 빗]을 히로인에게 선물해 보세요!',
        heroine: 'rumi',
        heroineMode: 'rumi-mode'
    }
];

// --- 5. 비주얼 노벨 게임 매니저 엔진 ---
class VisualNovelGame {
    constructor() {
        this.currentSceneId = 'intro_1';
        this.sceneHistory = [];
        this.dialogueQueue = [];
        this.currentText = '';
        this.typewriterInterval = null;
        this.isTyping = false;
        this.autoPlay = false;
        this.autoTimer = null;
        this.skipMode = false;

        // 히로인 스탯
        this.love = { rumi: 30, meln: 20 };
        this.madness = 15;
        this.currentTarget = 'rumi'; // 'rumi' or 'meln'

        // 인벤토리 & 갤러리 플래그
        this.inventory = JSON.parse(JSON.stringify(ITEM_DATABASE));
        this.selectedSlotIndex = null;
        this.unlockedCG = { 'cg_comb': true, 'rumi': true, 'tearoom': true, 'cathedral': true };
        this.logHistory = [];

        this.initDom();
        this.bindEvents();
    }

    initDom() {
        this.dom = {
            wrapper: document.getElementById('game-wrapper'),
            titleScreen: document.getElementById('title-screen'),
            container: document.getElementById('game-container'),
            bgLayer: document.getElementById('bg-layer'),
            heroineSprite: document.getElementById('heroine-sprite'),
            heroineImg: document.getElementById('heroine-img'),
            speakerName: document.getElementById('speaker-name'),
            dialogueText: document.getElementById('dialogue-text'),
            dialogueCursor: document.getElementById('dialogue-cursor'),
            dialogueBody: document.getElementById('dialogue-body'),
            choiceLayer: document.getElementById('choice-layer'),
            choiceButtonsList: document.getElementById('choice-buttons-list'),
            eventCgLayer: document.getElementById('event-cg-layer'),
            cgImg: document.getElementById('cg-img'),
            cgCaption: document.getElementById('cg-caption'),
            exploreLayer: document.getElementById('explore-layer'),
            exploreHotspots: document.getElementById('explore-hotspots'),
            // UI 게이지
            valLove: document.getElementById('val-love'),
            barLove: document.getElementById('bar-love'),
            valMadness: document.getElementById('val-madness'),
            barMadness: document.getElementById('bar-madness'),
            currentTargetName: document.getElementById('current-target-name'),
            // 좌측 패널
            miniAvatarImg: document.getElementById('mini-avatar-img'),
            miniAvatarName: document.getElementById('mini-avatar-name'),
            miniAvatarMood: document.getElementById('mini-avatar-mood'),
            displayDate: document.getElementById('display-date'),
            displayTime: document.getElementById('display-time'),
            // 인벤토리
            inventoryGrid: document.getElementById('inventory-grid'),
            itemTitle: document.getElementById('item-title'),
            itemDescription: document.getElementById('item-description'),
            btnUseItem: document.getElementById('btn-use-item'),
            btnGiftItem: document.getElementById('btn-gift-item'),
            // 모달
            modalSaveLoad: document.getElementById('modal-saveload'),
            modalStatus: document.getElementById('modal-status'),
            modalLog: document.getElementById('modal-log'),
            modalGallery: document.getElementById('modal-gallery'),
            modalHelp: document.getElementById('modal-help'),
            modalEnding: document.getElementById('modal-ending'),
            dialogueLogList: document.getElementById('dialogue-log-list')
        };

        this.renderInventory();
        this.updateGauges();
    }

    bindEvents() {
        // 타이틀 화면 버튼들
        document.getElementById('btn-start-game').addEventListener('click', () => {
            audio.init();
            audio.playClick();
            audio.startGothicBgm();
            this.dom.titleScreen.classList.remove('active');
            this.loadScene('intro_1');
        });

        document.getElementById('btn-title-load').addEventListener('click', () => {
            audio.playClick();
            this.openModal('modal-saveload');
        });

        document.getElementById('btn-title-gallery').addEventListener('click', () => {
            audio.playClick();
            this.openModal('modal-gallery');
        });

        document.getElementById('btn-title-how').addEventListener('click', () => {
            audio.playClick();
            this.openModal('modal-help');
        });

        // 대화 상자 클릭 시 다음 대사 진행
        this.dom.dialogueBody.parentElement.addEventListener('click', () => {
            if (this.dom.choiceLayer.classList.contains('active')) return;
            if (this.dom.eventCgLayer.classList.contains('active')) {
                this.dom.eventCgLayer.classList.remove('active');
                return;
            }
            if (this.isTyping) {
                // 타이핑 중이면 즉시 전체 텍스트 표시
                this.completeTyping();
            } else {
                this.proceedNext();
            }
        });

        // 키보드 조작 (Space / Enter)
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.code === 'Enter') {
                if (!this.dom.choiceLayer.classList.contains('active')) {
                    if (this.isTyping) this.completeTyping();
                    else this.proceedNext();
                }
            }
        });

        // 퀵 컨트롤 바 버튼들
        document.getElementById('qc-qsave').addEventListener('click', (e) => {
            e.stopPropagation();
            this.quickSave();
        });
        document.getElementById('qc-qload').addEventListener('click', (e) => {
            e.stopPropagation();
            this.quickLoad();
        });
        document.getElementById('qc-auto').addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleAuto();
        });
        document.getElementById('qc-skip').addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleSkip();
        });
        document.getElementById('qc-log').addEventListener('click', (e) => {
            e.stopPropagation();
            this.openLogModal();
        });
        document.getElementById('qc-bgm').addEventListener('click', (e) => {
            e.stopPropagation();
            const on = audio.toggleBgm();
            document.getElementById('qc-bgm').textContent = on ? '🎵 BGM' : '🔇 MUTE';
        });

        // 좌측 커맨드 메뉴 버튼들
        document.getElementById('cmd-talk').addEventListener('click', () => {
            audio.playClick();
            this.dom.exploreLayer.classList.remove('active');
            this.proceedNext();
        });

        document.getElementById('cmd-explore').addEventListener('click', () => {
            audio.playClick();
            this.toggleExploreMode();
        });

        document.getElementById('cmd-gift').addEventListener('click', () => {
            audio.playClick();
            if (this.selectedSlotIndex !== null) {
                this.giftCurrentItem();
            } else {
                alert('우측 소지품 창에서 선물할 아이템을 먼저 선택해 주세요!');
            }
        });

        document.getElementById('cmd-status').addEventListener('click', () => {
            audio.playClick();
            this.updateStatusModal();
            this.openModal('modal-status');
        });

        document.getElementById('cmd-save').addEventListener('click', () => {
            audio.playClick();
            this.renderSaveSlots();
            this.openModal('modal-saveload');
        });

        document.getElementById('cmd-load').addEventListener('click', () => {
            audio.playClick();
            this.renderSaveSlots();
            this.openModal('modal-saveload');
        });

        document.getElementById('cmd-gallery').addEventListener('click', () => {
            audio.playClick();
            this.openModal('modal-gallery');
        });

        // 모달 닫기 버튼들
        document.querySelectorAll('.modal-close-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const modalId = btn.getAttribute('data-modal');
                document.getElementById(modalId).classList.remove('active');
            });
        });

        // 아이템 액션 버튼 (사용 / 선물)
        this.dom.btnUseItem.addEventListener('click', () => this.useCurrentItem());
        this.dom.btnGiftItem.addEventListener('click', () => this.giftCurrentItem());

        // CG 갤러리 카드 클릭 시 감상
        document.querySelectorAll('.gallery-card').forEach(card => {
            card.addEventListener('click', () => {
                const cgSrc = card.getAttribute('data-cg');
                const caption = card.getAttribute('data-caption');
                this.showEventCG(cgSrc, caption);
            });
        });

        // 엔딩 모달 재시작 버튼
        document.getElementById('btn-restart-game').addEventListener('click', () => {
            this.dom.modalEnding.classList.remove('active');
            this.dom.titleScreen.classList.add('active');
        });
    }

    // --- 시나리오 진행 로직 ---
    loadScene(sceneId) {
        const scene = SCENARIO_FLOW.find(s => s.id === sceneId);
        if (!scene) return;

        this.currentScene = scene;
        this.currentSceneId = sceneId;

        // 배경 설정
        if (scene.bg) {
            this.dom.bgLayer.style.backgroundImage = `url('${scene.bg}')`;
        }

        // 캐릭터 스탠딩 설정
        this.updateHeroineSprite(scene);

        // 액션 실행
        if (scene.action) {
            scene.action(this);
        }

        // 대사 텍스트 출력
        this.dom.speakerName.textContent = scene.speaker;
        this.startTypewriter(scene.text);

        // 로그 기록
        this.logHistory.push({ speaker: scene.speaker, text: scene.text });

        // 선택지가 있는 경우 대사 완료 후 표시 준비
        if (scene.choices && scene.choices.length > 0) {
            this.pendingChoices = scene.choices;
        } else {
            this.pendingChoices = null;
        }
    }

    updateHeroineSprite(scene) {
        const sprite = this.dom.heroineSprite;
        const img = this.dom.heroineImg;

        sprite.className = 'heroine-wrapper';
        if (scene.heroine === 'none') {
            sprite.style.display = 'none';
        } else {
            sprite.style.display = 'flex';
            if (scene.heroine === 'rumi') {
                sprite.classList.add('rumi-mode');
                img.src = 'assets/bg_rumi_frame.jpg';
                this.currentTarget = 'rumi';
                this.dom.currentTargetName.textContent = '루미 (Rumi)';
                this.dom.miniAvatarImg.src = 'assets/bg_rumi_frame.jpg';
                this.dom.miniAvatarName.textContent = '루미';
                this.dom.miniAvatarMood.textContent = this.love.rumi > 60 ? '감정 : 깊은 애정♥' : '감정 : 불안 / 갈망';
            } else if (scene.heroine === 'meln') {
                sprite.classList.add('meln-mode');
                img.src = 'assets/bg_tearoom.jpg';
                this.currentTarget = 'meln';
                this.dom.currentTargetName.textContent = '멜른 (Meln)';
                this.dom.miniAvatarImg.src = 'assets/bg_tearoom.jpg';
                this.dom.miniAvatarName.textContent = '멜른';
                this.dom.miniAvatarMood.textContent = '감정 : 우아한 미소';
            }

            if (scene.heroineState) {
                sprite.classList.add(scene.heroineState);
            }
        }
    }

    startTypewriter(text) {
        clearInterval(this.typewriterInterval);
        this.isTyping = true;
        this.currentText = text;
        this.dom.dialogueText.textContent = '';
        this.dom.dialogueCursor.style.display = 'none';

        let charIndex = 0;
        const speed = this.skipMode ? 5 : 28;

        this.typewriterInterval = setInterval(() => {
            if (charIndex < text.length) {
                this.dom.dialogueText.textContent += text[charIndex];
                if (charIndex % 3 === 0) {
                    audio.playTypewriter();
                }
                charIndex++;
            } else {
                this.completeTyping();
            }
        }, speed);
    }

    completeTyping() {
        clearInterval(this.typewriterInterval);
        this.dom.dialogueText.textContent = this.currentText;
        this.isTyping = false;
        this.dom.dialogueCursor.style.display = 'block';

        // 선택지가 대기 중이면 렌더링
        if (this.pendingChoices) {
            this.renderChoices(this.pendingChoices);
            this.pendingChoices = null;
        } else if (this.autoPlay) {
            this.autoTimer = setTimeout(() => this.proceedNext(), 2200);
        }
    }

    proceedNext() {
        if (this.currentScene && this.currentScene.next) {
            this.loadScene(this.currentScene.next);
        } else {
            // 다음 인덱스 탐색
            const currIdx = SCENARIO_FLOW.findIndex(s => s.id === this.currentSceneId);
            if (currIdx >= 0 && currIdx < SCENARIO_FLOW.length - 1) {
                this.loadScene(SCENARIO_FLOW[currIdx + 1].id);
            }
        }
    }

    renderChoices(choices) {
        const list = this.dom.choiceButtonsList;
        list.innerHTML = '';

        choices.forEach(c => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.innerHTML = `<span class="choice-cross">✝</span> ${c.text}`;
            btn.addEventListener('click', () => {
                audio.playClick();
                this.dom.choiceLayer.classList.remove('active');

                if (c.loveChange) {
                    if (this.currentTarget === 'rumi') this.love.rumi += c.loveChange;
                    else this.love.meln += c.loveChange;
                    if (c.loveChange > 0) audio.playAffectionUp();
                }
                if (c.madnessChange) {
                    this.madness += c.madnessChange;
                    if (c.madnessChange > 0) audio.playMadnessUp();
                }

                this.updateGauges();
                this.loadScene(c.next);
            });
            list.appendChild(btn);
        });

        this.dom.choiceLayer.classList.add('active');
    }

    // --- 인벤토리 시스템 (Image 1의 8칸 그리드) ---
    renderInventory() {
        const grid = this.dom.inventoryGrid;
        grid.innerHTML = '';

        for (let i = 0; i < 8; i++) {
            const slot = document.createElement('div');
            slot.className = 'item-slot';
            slot.setAttribute('data-slot', i);

            const item = this.inventory[i];
            if (item && item.count > 0) {
                slot.innerHTML = `
                    <div class="slot-inner">
                        <span class="item-icon">${item.icon}</span>
                        <span class="item-badge">${item.count}</span>
                    </div>
                `;
            } else {
                slot.innerHTML = `<div class="slot-inner empty"></div>`;
            }

            slot.addEventListener('click', () => {
                audio.playClick();
                this.selectInventorySlot(i);
            });

            grid.appendChild(slot);
        }
    }

    selectInventorySlot(index) {
        document.querySelectorAll('.item-slot').forEach(s => s.classList.remove('selected'));
        const targetSlot = document.querySelector(`.item-slot[data-slot="${index}"]`);
        if (targetSlot) targetSlot.classList.add('selected');

        this.selectedSlotIndex = index;
        const item = this.inventory[index];

        if (item && item.count > 0) {
            this.dom.itemTitle.textContent = `${item.icon} ${item.name}`;
            this.dom.itemDescription.textContent = item.desc;
            this.dom.btnUseItem.disabled = false;
            this.dom.btnGiftItem.disabled = false;
        } else {
            this.dom.itemTitle.textContent = '비어 있는 슬롯';
            this.dom.itemDescription.textContent = '성당 내부를 탐색하여 숨겨진 유품을 찾아보세요.';
            this.dom.btnUseItem.disabled = true;
            this.dom.btnGiftItem.disabled = true;
        }
    }

    useCurrentItem() {
        if (this.selectedSlotIndex === null) return;
        const item = this.inventory[this.selectedSlotIndex];
        if (!item || item.count <= 0) return;

        audio.playClick();
        if (item.id === 'pill') {
            this.madness = Math.max(0, this.madness - 20);
            this.updateGauges();
            item.count--;
            this.renderInventory();
            this.selectInventorySlot(this.selectedSlotIndex);
            this.showTemporaryDialogue('루미', '루미가 건네받은 알약을 꿀꺽 삼켰습니다. 불안했던 눈빛이 점차 차분해집니다... (광기 -20%)');
        } else if (item.id === 'comb') {
            // 은빛 빗 사용 시 특수 CG 발동!
            this.triggerCombEvent();
        } else {
            this.showTemporaryDialogue('시스템', `${item.name}을(를) 사용했습니다. 신비로운 기운이 감돕니다.`);
        }
    }

    giftCurrentItem() {
        if (this.selectedSlotIndex === null) return;
        const item = this.inventory[this.selectedSlotIndex];
        if (!item || item.count <= 0) return;

        audio.playAffectionUp();
        if (item.id === 'comb') {
            this.triggerCombEvent();
            return;
        }

        if (this.currentTarget === 'rumi') {
            this.love.rumi += 20;
            this.showTemporaryDialogue('루미', item.giftDialogue || `루미: "이걸 나한테 주는 거야...? 고, 고마워... 소중히 간직할게." (호감도 +20)`);
        } else {
            this.love.meln += 20;
            this.showTemporaryDialogue('멜른', item.giftDialogue || `멜른: "어머나, 제게 선물을 주시는 건가요? 당신의 상냥함에 취할 것 같아요." (호감도 +20)`);
        }

        item.count--;
        this.updateGauges();
        this.renderInventory();
        this.selectInventorySlot(this.selectedSlotIndex);

        // 엔딩 체크
        this.checkEndingConditions();
    }

    // 은빛 세공 빗 특수 CG 이벤트 (Image 2 완벽 연출)
    triggerCombEvent() {
        audio.playAffectionUp();
        this.love.rumi += 35;
        this.updateGauges();
        this.showEventCG('assets/cg_comb.jpg', '"Oh, it\'s so pretty!" 은빛 세공 빗으로 부드럽게 머리를 빗겨주는 순간...');

        this.dom.speakerName.textContent = '루미 (Rumi)';
        const specialText = '루미: "당신의 다정한 손길이 닿을 때마다... 얼어붙었던 가슴속이 온통 핑크빛으로 물드는 것 같아. 영원히... 내 곁에 있어줘."';
        this.startTypewriter(specialText);

        setTimeout(() => {
            this.checkEndingConditions();
        }, 3500);
    }

    showEventCG(src, caption) {
        this.dom.cgImg.src = src;
        this.dom.cgCaption.textContent = caption || '';
        this.dom.eventCgLayer.classList.add('active');
        this.dom.eventCgLayer.onclick = () => {
            this.dom.eventCgLayer.classList.remove('active');
        };
    }

    showTemporaryDialogue(speaker, text) {
        this.dom.speakerName.textContent = speaker;
        this.startTypewriter(text);
        this.logHistory.push({ speaker, text });
    }

    obtainItem(itemId, count = 1) {
        const item = this.inventory.find(i => i.id === itemId);
        if (item) {
            item.count += count;
            audio.playAffectionUp();
            this.renderInventory();
            this.showTemporaryDialogue('시스템', `✨ 새로운 소지품 [${item.name}]을(를) 획득했습니다! (우측 가방 확인)`);
        }
    }

    // --- 탐색 / 조사 모드 ---
    toggleExploreMode() {
        const layer = this.dom.exploreLayer;
        const isActive = layer.classList.contains('active');

        if (isActive) {
            layer.classList.remove('active');
        } else {
            layer.classList.add('active');
            this.renderHotspots();
        }
    }

    renderHotspots() {
        const container = this.dom.exploreHotspots;
        container.innerHTML = '';

        const hotspots = [
            { name: '🔍 서재의 비밀 책장', top: '35%', left: '20%', item: 'comb' },
            { name: '🔍 침대 밑 보석함', top: '65%', left: '72%', item: 'pill' },
            { name: '🔍 부서진 성모상', top: '25%', left: '75%', item: 'key' }
        ];

        hotspots.forEach(h => {
            const btn = document.createElement('button');
            btn.className = 'hotspot-btn';
            btn.style.top = h.top;
            btn.style.left = h.left;
            btn.innerHTML = h.name;
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.dom.exploreLayer.classList.remove('active');
                this.obtainItem(h.item, 1);
            });
            container.appendChild(btn);
        });
    }

    // --- 게이지 & 스탯 업데이트 ---
    updateGauges() {
        const loveVal = this.currentTarget === 'rumi' ? this.love.rumi : this.love.meln;
        this.dom.valLove.textContent = `${Math.min(100, loveVal)}%`;
        this.dom.barLove.style.width = `${Math.min(100, loveVal)}%`;

        this.dom.valMadness.textContent = `${Math.min(100, this.madness)}%`;
        this.dom.barMadness.style.width = `${Math.min(100, this.madness)}%`;

        // 미니 초상화 감정 반응
        if (this.currentTarget === 'rumi') {
            if (this.love.rumi >= 80) {
                this.dom.miniAvatarMood.textContent = '감정 : 황홀경 (True Love♥)';
            } else if (this.madness >= 60) {
                this.dom.miniAvatarMood.textContent = '감정 : 얀데레 집착 (Madness)';
            }
        }
    }

    checkEndingConditions() {
        if (this.love.rumi >= 85) {
            this.triggerEnding(1, '『영원한 달빛 아래의 맹세』 (True Romantic End)', 
                '은빛 세공 빗으로 루미의 닫혀 있던 영혼을 완전히 구원했습니다. 저주받은 성당 위로 영원한 밤이 물러가고, 찬란한 새벽빛 속에서 둘만의 영원한 사랑을 맹세합니다.');
        } else if (this.madness >= 75) {
            this.triggerEnding(2, '『심연의 감금실』 (Dark Yandere End)', 
                '너무 짙은 어둠에 잠식된 루미는 광기 어린 미소를 지으며 성당의 모든 문을 잠갔습니다. "이제 평생... 나만을 바라보는 거야, 내 사랑..." 당신은 그녀의 품 안에서 영원한 포로가 되었습니다.');
        } else if (this.love.meln >= 70) {
            this.triggerEnding(3, '『검은 장미의 무도회』 (Aristocrat Pact End)', 
                '멜른의 매혹적인 유혹을 받아들여 황혼의 귀족으로서 성당의 새로운 영주가 되었습니다. 피와 장미로 맺어진 우아한 계약은 영원히 지속될 것입니다.');
        }
    }

    triggerEnding(num, title, desc) {
        audio.stopBgm();
        audio.playAffectionUp();
        document.getElementById('ending-title').textContent = `ENDING 0${num}`;
        document.getElementById('ending-subtitle').textContent = title;
        document.getElementById('ending-desc').textContent = desc;
        document.getElementById('ending-final-stats').textContent = 
            `최종 결과 - 루미 호감도: ${this.love.rumi}% | 멜른 호감도: ${this.love.meln}% | 광기/어둠: ${this.madness}%`;
        this.dom.modalEnding.classList.add('active');
    }

    // --- 세이브 & 로드 시스템 ---
    quickSave() {
        const data = this.exportSaveData();
        localStorage.setItem('moonlit_quicksave', JSON.stringify(data));
        audio.playClick();
        alert('✨ 현재 시점이 [빠른 저장] 되었습니다.');
    }

    quickLoad() {
        const raw = localStorage.getItem('moonlit_quicksave');
        if (!raw) {
            alert('저장된 퀵세이브 데이터가 없습니다.');
            return;
        }
        audio.playClick();
        this.importSaveData(JSON.parse(raw));
        alert('✨ 퀵세이브 데이터를 성공적으로 불러왔습니다.');
    }

    renderSaveSlots() {
        for (let i = 1; i <= 4; i++) {
            const raw = localStorage.getItem(`moonlit_save_${i}`);
            const preview = document.getElementById(`slot-${i}-preview`);
            const info = document.getElementById(`slot-${i}-info`);

            if (raw) {
                const data = JSON.parse(raw);
                preview.textContent = `[${data.sceneId}] ${data.text.slice(0, 24)}...`;
                info.textContent = `${data.date} | 호감도: ${data.love.rumi}%`;
            } else {
                preview.textContent = '비어 있음';
                info.textContent = '기록 없음';
            }

            // 이벤트 바인딩
            const saveBtn = document.querySelector(`.btn-slot-save[data-slot="${i}"]`);
            const loadBtn = document.querySelector(`.btn-slot-load[data-slot="${i}"]`);

            saveBtn.onclick = () => {
                const data = this.exportSaveData();
                localStorage.setItem(`moonlit_save_${i}`, JSON.stringify(data));
                audio.playClick();
                this.renderSaveSlots();
            };

            loadBtn.onclick = () => {
                const saved = localStorage.getItem(`moonlit_save_${i}`);
                if (saved) {
                    audio.playClick();
                    this.importSaveData(JSON.parse(saved));
                    this.dom.modalSaveLoad.classList.remove('active');
                } else {
                    alert('데이터가 없는 슬롯입니다.');
                }
            };
        }
    }

    exportSaveData() {
        return {
            date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString(),
            sceneId: this.currentSceneId,
            text: this.dom.dialogueText.textContent,
            speaker: this.dom.speakerName.textContent,
            love: { ...this.love },
            madness: this.madness,
            inventory: JSON.parse(JSON.stringify(this.inventory)),
            currentTarget: this.currentTarget
        };
    }

    importSaveData(data) {
        this.love = data.love;
        this.madness = data.madness;
        this.inventory = data.inventory;
        this.currentTarget = data.currentTarget || 'rumi';
        this.renderInventory();
        this.updateGauges();
        this.loadScene(data.sceneId);
    }

    // 모달 관리
    openModal(id) {
        document.querySelectorAll('.game-modal').forEach(m => m.classList.remove('active'));
        document.getElementById(id).classList.add('active');
    }

    updateStatusModal() {
        document.getElementById('stat-rumi-love').textContent = this.love.rumi;
        document.getElementById('stat-rumi-mad').textContent = this.madness;
        document.getElementById('stat-meln-love').textContent = this.love.meln;
    }

    openLogModal() {
        const list = this.dom.dialogueLogList;
        list.innerHTML = '';
        this.logHistory.slice(-20).forEach(log => {
            const entry = document.createElement('div');
            entry.className = 'log-entry';
            entry.innerHTML = `
                <div class="log-speaker">${log.speaker}</div>
                <div class="log-text">${log.text}</div>
            `;
            list.appendChild(entry);
        });
        this.openModal('modal-log');
    }

    toggleAuto() {
        this.autoPlay = !this.autoPlay;
        const btn = document.getElementById('qc-auto');
        btn.style.color = this.autoPlay ? '#ff4d79' : '';
        if (this.autoPlay && !this.isTyping) {
            this.proceedNext();
        }
    }

    toggleSkip() {
        this.skipMode = !this.skipMode;
        const btn = document.getElementById('qc-skip');
        btn.style.color = this.skipMode ? '#ff4d79' : '';
    }
}

// 인스턴스 초기화
window.addEventListener('DOMContentLoaded', () => {
    new AmbientParticleSystem('ambient-canvas');
    window.gameEngine = new VisualNovelGame();
});
