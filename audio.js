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
    let activeThemeId = currentPage;

    // ตั้งค่าธีมสีประจำหน้าให้อัตโนมัติ
    document.addEventListener('DOMContentLoaded', function () {
        document.body.setAttribute('data-page', currentPage);
    });

    // ชุดทำนองเพลง Jujutsu Kaisen Season 2 (OP1, OP2, ED1, ED2)
    const jjkThemes = {
        1: {
            name: 'JJK S2: SPECIALZ',
            bannerTitle: 'HIANIME STREAMING PORTAL',
            bannerColors: ['#0284c7', '#4f46e5'],
            tempo: 205,
            wave: 'sawtooth',
            filterFreq: 1650,
            // ท่อนฮุก "You are my special" + กรูฟเบส C#m
            bass: [69.30, 69.30, 82.41, 92.50, 103.83, 103.83, 82.41, 69.30],
            notes: [
                415.30, 493.88, 554.37, 659.25, 622.25, 554.37, 493.88, 415.30,
                415.30, 493.88, 554.37, 739.99, 659.25, 622.25, 554.37, 493.88,
                554.37, 554.37, 659.25, 554.37, 493.88, 415.30, 369.99, 415.30,
                493.88, 554.37, 659.25, 622.25, 554.37, 0, 415.30, 0
            ]
        },
        2: {
            name: 'JJK S2: Ao no Sumika',
            bannerTitle: 'BLACK CLOVER • MAGIC KNIGHTS',
            bannerColors: ['#d97706', '#dc2626'],
            tempo: 175,
            wave: 'triangle',
            filterFreq: 2400,
            // ท่อนฮุก "Where Our Blue Is" (คีย์ A Major / F#m)
            bass: [110.00, 138.59, 146.83, 164.81, 92.50, 110.00, 146.83, 164.81],
            notes: [
                554.37, 659.25, 739.99, 880.00, 830.61, 739.99, 659.25, 554.37,
                493.88, 554.37, 659.25, 739.99, 659.25, 554.37, 440.00, 0,
                554.37, 659.25, 739.99, 880.00, 987.77, 880.00, 739.99, 659.25,
                739.99, 659.25, 554.37, 493.88, 440.00, 0, 554.37, 0
            ]
        },
        3: {
            name: 'JJK S2: More Than Words',
            bannerTitle: 'TOP CHINESE ANIME • DONGHUA',
            bannerColors: ['#9333ea', '#db2777'],
            tempo: 215,
            wave: 'sine',
            filterFreq: 2200,
            bass: [130.81, 146.83, 164.81, 196.00, 174.61, 164.81, 146.83, 130.81],
            notes: [
                523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88,
                523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 0,
                659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25, 493.88,
                440.00, 493.88, 523.25, 587.33, 523.25, 0, 392.00, 0
            ]
        },
        4: {
            name: 'JJK S2: SPECIALZ (Cyber)',
            bannerTitle: 'RAZER GOLD × PETIT PLANET',
            bannerColors: ['#16a34a', '#065f46'],
            tempo: 190,
            wave: 'sawtooth',
            filterFreq: 1900,
            bass: [69.30, 138.59, 82.41, 164.81, 92.50, 185.00, 103.83, 69.30],
            notes: [
                415.30, 493.88, 554.37, 659.25, 622.25, 554.37, 493.88, 415.30,
                554.37, 659.25, 739.99, 830.61, 739.99, 659.25, 622.25, 554.37,
                415.30, 493.88, 554.37, 659.25, 622.25, 554.37, 493.88, 415.30,
                493.88, 554.37, 659.25, 739.99, 830.61, 0, 554.37, 0
            ]
        },
        5: {
            name: 'JJK S2: Ao no Sumika (Battle)',
            bannerTitle: 'KIMETSU NO YAIBA • DEMON SLAYER',
            bannerColors: ['#e11d48', '#ea580c'],
            tempo: 170,
            wave: 'sawtooth',
            filterFreq: 2100,
            bass: [110.00, 146.83, 164.81, 138.59, 92.50, 146.83, 164.81, 110.00],
            notes: [
                554.37, 659.25, 739.99, 880.00, 830.61, 739.99, 659.25, 554.37,
                493.88, 554.37, 659.25, 739.99, 659.25, 554.37, 440.00, 0,
                659.25, 739.99, 880.00, 987.77, 880.00, 739.99, 659.25, 554.37,
                739.99, 830.61, 880.00, 739.99, 659.25, 0, 554.37, 0
            ]
        },
        6: {
            name: 'JJK S2: Akari (ED1)',
            bannerTitle: 'DETECTIVE CONAN • THE MOVIE',
            bannerColors: ['#2563eb', '#4338ca'],
            tempo: 230,
            wave: 'triangle',
            filterFreq: 2000,
            bass: [130.81, 164.81, 174.61, 196.00, 110.00, 146.83, 174.61, 196.00],
            notes: [
                659.25, 587.33, 523.25, 493.88, 523.25, 587.33, 659.25, 783.99,
                698.46, 659.25, 587.33, 523.25, 587.33, 0, 493.88, 0,
                659.25, 587.33, 523.25, 493.88, 440.00, 493.88, 523.25, 659.25,
                587.33, 523.25, 493.88, 440.00, 523.25, 0, 392.00, 0
            ]
        }
    };

    function setupImageFallback() {
        const heroImg = document.querySelector('.hero-img');
        if (!heroImg) return;
        heroImg.addEventListener('error', function () {
            if (currentPage === 4) {
                this.style.display = 'none';
                return;
            }
            const theme = jjkThemes[currentPage];
            const fallback = document.createElement('div');
            fallback.style.cssText = `
                background: linear-gradient(120deg, ${theme.bannerColors[0]}, ${theme.bannerColors[1]});
                border-radius: 16px;
                padding: 46px 24px;
                margin-bottom: 24px;
                text-align: center;
                color: #ffffff;
                font-size: 1.55rem;
                font-weight: 700;
                letter-spacing: 1.5px;
                box-shadow: 0 12px 30px rgba(0,0,0,0.45);
                border: 1px solid rgba(255,255,255,0.25);
            `;
            fallback.textContent = theme.bannerTitle;
            this.replaceWith(fallback);
        });
    }

    function initAudio() {
        if (!audioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AudioContextClass();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    // เสียงกดปุ่มสไตล์อนิเมะแอ็กชัน (คมชัด นุ่มหู)
    function playClickSound() {
        initAudio();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.06);

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.09);
    }

    // เล่นโน้ตดนตรีผ่าน Low-pass Filter ให้เสียงซินธ์นุ่มแน่น
    function playSynthNote(freq, duration, waveType, volume, filterFreq) {
        if (!freq || freq <= 0 || !audioCtx) return;
        const now = audioCtx.currentTime;

        const osc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();

        osc.type = waveType;
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq || 1800, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now);
        osc.stop(now + duration + 0.02);
    }

    // เสียงจังหวะกลองเบาๆ เพิ่มความมันส์ให้เพลง SPECIALZ
    function playBeatTick(isKick) {
        if (!audioCtx) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'sine';
        if (isKick) {
            osc.frequency.setValueAtTime(135, now);
            osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
            gain.gain.setValueAtTime(0.11, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        } else {
            osc.frequency.setValueAtTime(900, now);
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.03);
            gain.gain.setValueAtTime(0.022, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
        }

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.11);
    }

    function startBGM() {
        if (isPlaying || isMuted) return;
        initAudio();

        const theme = jjkThemes[activeThemeId];
        isPlaying = true;
        updateWidgetUI();

        bgmTimer = setInterval(() => {
            if (isMuted) return;
            const currentTheme = jjkThemes[activeThemeId];
            const noteFreq = currentTheme.notes[stepIndex % currentTheme.notes.length];
            playSynthNote(noteFreq, (currentTheme.tempo / 1000) * 0.92, currentTheme.wave, 0.055, currentTheme.filterFreq);

            if (stepIndex % 2 === 0) {
                const bassFreq = currentTheme.bass[Math.floor(stepIndex / 2) % currentTheme.bass.length];
                playSynthNote(bassFreq, (currentTheme.tempo / 1000) * 1.85, 'triangle', 0.065, 650);
            }

            playBeatTick(stepIndex % 4 === 0);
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

    function switchTrack() {
        activeThemeId = (activeThemeId % 6) + 1;
        stepIndex = 0;
        if (isPlaying) {
            stopBGM();
            startBGM();
        } else {
            isMuted = false;
            localStorage.setItem('animehub_muted', 'false');
            startBGM();
        }
    }

    function createMusicWidget() {
        const style = document.createElement('style');
        style.textContent = `
            #music-bar {
                position: fixed;
                bottom: 20px;
                right: 20px;
                z-index: 9999;
                display: flex;
                align-items: center;
                gap: 6px;
                background: rgba(12, 18, 34, 0.92);
                backdrop-filter: blur(12px);
                border: 1px solid var(--primary, #38bdf8);
                border-radius: 50px;
                padding: 6px 10px;
                box-shadow: 0 8px 26px rgba(0, 0, 0, 0.65);
            }
            #music-widget, #music-next {
                background: transparent;
                border: none;
                color: #f8fafc;
                font-family: 'Prompt', sans-serif;
                font-size: 0.85rem;
                font-weight: 500;
                cursor: pointer;
                padding: 6px 10px;
                border-radius: 40px;
                transition: all 0.2s ease;
                user-select: none;
            }
            #music-widget:hover, #music-next:hover {
                background: var(--primary, #38bdf8);
                color: #090d16;
                font-weight: 600;
            }
            #music-bar.playing {
                box-shadow: 0 0 20px var(--glow, rgba(56, 189, 248, 0.45));
            }
        `;
        document.head.appendChild(style);

        const bar = document.createElement('div');
        bar.id = 'music-bar';

        const btn = document.createElement('button');
        btn.id = 'music-widget';
        btn.type = 'button';

        const nextBtn = document.createElement('button');
        nextBtn.id = 'music-next';
        nextBtn.type = 'button';
        nextBtn.title = 'เปลี่ยนเพลง JJK Season 2';
        nextBtn.textContent = '⏭ เปลี่ยนเพลง';

        bar.appendChild(btn);
        bar.appendChild(nextBtn);
        document.body.appendChild(bar);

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

        nextBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            playClickSound();
            switchTrack();
        });

        updateWidgetUI();
    }

    function updateWidgetUI() {
        const bar = document.getElementById('music-bar');
        const btn = document.getElementById('music-widget');
        if (!btn || !bar) return;
        const themeName = jjkThemes[activeThemeId].name;

        if (isMuted) {
            bar.classList.remove('playing');
            btn.innerHTML = `🔇 ปิดเสียง (กดเปิด ${themeName})`;
        } else if (isPlaying) {
            bar.classList.add('playing');
            btn.innerHTML = `🎵 ${themeName}`;
        } else {
            bar.classList.remove('playing');
            btn.innerHTML = `🔊 กดเพื่อเปิด ${themeName}`;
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
        setupImageFallback();
        createMusicWidget();
        if (!isMuted && localStorage.getItem('animehub_started') === 'true') {
            try {
                startBGM();
            } catch (err) {}
        }
        localStorage.setItem('animehub_started', 'true');
    });
})();
