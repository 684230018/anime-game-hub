(function () {
    let audioCtx = null;
    let bgmTimer = null;
    let isPlaying = false;
    let isMuted = localStorage.getItem('animehub_muted') === 'true';
    let stepIndex = 0;

    function getCurrentPage() {
        const path = window.location.pathname.toLowerCase();
        if (path.includes('page2')) return 2;
        if (path.includes('page3')) return 3;
        if (path.includes('page4')) return 4;
        if (path.includes('page5')) return 5;
        if (path.includes('page6')) return 6;
        return 1;
    }

    const currentPage = getCurrentPage();

    const pageThemes = {
        1: {
            name: 'HiAnime Pop',
            tempo: 260,
            wave: 'triangle',
            bass: [130.81, 146.83, 164.81, 130.81],
            notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.00, 783.99, 659.25, 523.25, 587.33, 493.88, 523.25, 0, 659.25, 0]
        },
        2: {
            name: 'Black Clover Heroic',
            tempo: 235,
            wave: 'triangle',
            bass: [146.83, 174.61, 196.00, 146.83],
            notes: [293.66, 440.00, 587.33, 523.25, 440.00, 349.23, 440.00, 523.25, 392.00, 493.88, 587.33, 659.25, 587.33, 440.00, 587.33, 0]
        },
        3: {
            name: 'Donghua Guzheng',
            tempo: 290,
            wave: 'sine',
            bass: [196.00, 146.83, 164.81, 196.00],
            notes: [392.00, 440.00, 493.88, 587.33, 659.25, 587.33, 493.88, 440.00, 392.00, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 0]
        },
        4: {
            name: 'Razer Cyber Synth',
            tempo: 215,
            wave: 'sine',
            bass: [164.81, 146.83, 130.81, 146.83],
            notes: [329.63, 392.00, 493.88, 659.25, 587.33, 493.88, 392.00, 329.63, 293.66, 369.99, 440.00, 587.33, 493.88, 440.00, 369.99, 0]
        },
        5: {
            name: 'Kimetsu Traditional',
            tempo: 280,
            wave: 'triangle',
            bass: [220.00, 174.61, 164.81, 220.00],
            notes: [440.00, 493.88, 523.25, 659.25, 698.46, 659.25, 523.25, 493.88, 440.00, 659.25, 698.46, 880.00, 698.46, 659.25, 523.25, 0]
        },
        6: {
            name: 'Conan Mystery Jazz',
            tempo: 265,
            wave: 'sine',
            bass: [130.81, 155.56, 174.61, 196.00],
            notes: [261.63, 311.13, 392.00, 466.16, 523.25, 466.16, 392.00, 311.13, 293.66, 349.23, 415.30, 493.88, 523.25, 0, 392.00, 0]
        }
    };

    function initAudio() {
        if (!audioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AudioContextClass();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    function playClickSound() {
        initAudio();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(780, now);
        osc.frequency.exponentialRampToValueAtTime(1280, now + 0.065);

        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.09);
    }

    function playNote(freq, duration, waveType, volume) {
        if (!freq || freq <= 0 || !audioCtx) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = waveType;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now);
        osc.stop(now + duration + 0.02);
    }

    function startBGM() {
        if (isPlaying || isMuted) return;
        initAudio();

        const theme = pageThemes[currentPage];
        isPlaying = true;
        updateWidgetUI();

        bgmTimer = setInterval(() => {
            if (isMuted) return;
            const noteFreq = theme.notes[stepIndex % theme.notes.length];
            playNote(noteFreq, (theme.tempo / 1000) * 0.9, theme.wave, 0.055);

            if (stepIndex % 4 === 0) {
                const bassFreq = theme.bass[Math.floor(stepIndex / 4) % theme.bass.length];
                playNote(bassFreq, (theme.tempo / 1000) * 3.2, 'sine', 0.045);
            }
            stepIndex++;
        }, theme.tempo);
    }

    function stopBGM() {
        isPlaying = false;
        if (bgmTimer) {
            clearInterval(bgmTimer);
            bgmTimer = null;
        }
        updateWidgetUI();
    }

    function createMusicWidget() {
        const style = document.createElement('style');
        style.textContent = `
            #music-widget {
                position: fixed;
                bottom: 20px;
                right: 20px;
                z-index: 9999;
                background: linear-gradient(135deg, #1e293b, #0f172a);
                color: #f8fafc;
                border: 1px solid #38bdf8;
                border-radius: 50px;
                padding: 10px 18px;
                font-family: 'Prompt', sans-serif;
                font-size: 0.86rem;
                font-weight: 500;
                cursor: pointer;
                box-shadow: 0 6px 20px rgba(0, 0, 0, 0.55);
                display: flex;
                align-items: center;
                gap: 8px;
                transition: all 0.25s ease;
                user-select: none;
            }
            #music-widget:hover {
                transform: translateY(-2px);
                background: #0284c7;
                color: #ffffff;
            }
            #music-widget.playing {
                border-color: #22c55e;
                box-shadow: 0 0 15px rgba(34, 197, 94, 0.35);
            }
        `;
        document.head.appendChild(style);

        const btn = document.createElement('button');
        btn.id = 'music-widget';
        btn.type = 'button';
        document.body.appendChild(btn);

        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            playClickSound();
            isMuted = !isMuted;
            localStorage.setItem('animehub_muted', isMuted);
            if (isMuted) {
                stopBGM();
            } else {
                startBGM();
            }
        });

        updateWidgetUI();
    }

    function updateWidgetUI() {
        const btn = document.getElementById('music-widget');
        if (!btn) return;
        const themeName = pageThemes[currentPage].name;

        if (isMuted) {
            btn.classList.remove('playing');
            btn.innerHTML = `🔇 ปิดเสียงอยู่ (กดเพื่อเปิดเพลง)`;
        } else if (isPlaying) {
            btn.classList.add('playing');
            btn.innerHTML = `🎵 หน้า ${currentPage}: ${themeName} (กดเพื่อปิด)`;
        } else {
            btn.classList.remove('playing');
            btn.innerHTML = `🔊 กดตรงไหนก็ได้เพื่อเริ่มเพลงหน้า ${currentPage}`;
        }
    }

    document.addEventListener('click', function (e) {
        playClickSound();
        if (!isMuted && !isPlaying) {
            startBGM();
        }

        const link = e.target.closest('a');
        if (link && link.href && link.target !== '_blank' && link.hostname === window.location.hostname) {
            e.preventDefault();
            const targetUrl = link.href;
            setTimeout(function () {
                window.location.href = targetUrl;
            }, 140);
        }
    });

    window.addEventListener('DOMContentLoaded', function () {
        createMusicWidget();
        if (!isMuted && localStorage.getItem('animehub_started') === 'true') {
            try {
                startBGM();
            } catch (err) {}
        }
        localStorage.setItem('animehub_started', 'true');
    });
})();
