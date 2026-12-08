(function () {
    let audioCtx = null;
    let ytPlayer = null;
    let playerReady = false;
    let isPlaying = false;
    // จดจำสถานะว่าผู้ใช้กดปิดเพลงไว้หรือไม่ (true = ปิดอยู่, false = เปิด)
    let musicOff = localStorage.getItem('animehub_music_off') === 'true';
    let timeSaveTimer = null;

    const YOUTUBE_VIDEO_ID = 'ixUlfqLwrtU';
    const TRACK_TITLE = 'After Dark × Sweater Weather (JJK S2)';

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

    const pageBanners = {
        1: { title: 'HIANIME STREAMING PORTAL', colors: ['#0284c7', '#4f46e5'] },
        2: { title: 'BLACK CLOVER • MAGIC KNIGHTS', colors: ['#d97706', '#dc2626'] },
        3: { title: 'TOP CHINESE ANIME • DONGHUA', colors: ['#9333ea', '#db2777'] },
        4: { title: 'RAZER GOLD × PETIT PLANET', colors: ['#16a34a', '#065f46'] },
        5: { title: 'KIMETSU NO YAIBA • DEMON SLAYER', colors: ['#e11d48', '#ea580c'] },
        6: { title: 'DETECTIVE CONAN • THE MOVIE', colors: ['#2563eb', '#4338ca'] }
    };

    function setupImageFallback() {
        const heroImg = document.querySelector('.hero-img');
        if (!heroImg) return;
        heroImg.addEventListener('error', function () {
            if (currentPage === 4) {
                this.style.display = 'none';
                return;
            }
            const banner = pageBanners[currentPage];
            const fallback = document.createElement('div');
            fallback.style.cssText = `
                background: linear-gradient(120deg, ${banner.colors[0]}, ${banner.colors[1]});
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
            fallback.textContent = banner.title;
            this.replaceWith(fallback);
        });
    }

    // เสียงเอฟเฟกต์ตอนกดปุ่ม (Web Audio API)
    function playClickSound() {
        try {
            if (!audioCtx) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                audioCtx = new AudioContextClass();
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(680, now);
            osc.frequency.exponentialRampToValueAtTime(1320, now + 0.06);

            gain.gain.setValueAtTime(0.16, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start(now);
            osc.stop(now + 0.09);
        } catch (err) {}
    }

    // โหลด YouTube IFrame Player API สำหรับเล่นเสียงเพลงจากคลิป
    function loadYouTubePlayer() {
        const holder = document.createElement('div');
        holder.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;';
        holder.innerHTML = '<div id="yt-bgm-player"></div>';
        document.body.appendChild(holder);

        window.onYouTubeIframeAPIReady = function () {
            const savedTime = parseFloat(sessionStorage.getItem('animehub_yt_time') || '0');

            ytPlayer = new YT.Player('yt-bgm-player', {
                height: '1',
                width: '1',
                videoId: YOUTUBE_VIDEO_ID,
                playerVars: {
                    autoplay: 0,
                    controls: 0,
                    disablekb: 1,
                    fs: 0,
                    loop: 1,
                    playlist: YOUTUBE_VIDEO_ID,
                    playsinline: 1
                },
                events: {
                    onReady: function (event) {
                        playerReady = true;
                        event.target.setVolume(75);
                        if (savedTime > 0) {
                            event.target.seekTo(savedTime, true);
                        }
                        if (!musicOff) {
                            event.target.playVideo();
                        }
                        updateWidgetUI();
                    },
                    onStateChange: function (event) {
                        if (event.data === YT.PlayerState.PLAYING) {
                            isPlaying = true;
                            startSavingTime();
                        } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.BUFFERING || event.data === YT.PlayerState.CUED) {
                            isPlaying = false;
                            stopSavingTime();
                        } else if (event.data === YT.PlayerState.ENDED) {
                            event.target.seekTo(0, true);
                            event.target.playVideo();
                        }
                        updateWidgetUI();
                    }
                }
            });
        };

        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
    }

    function startSavingTime() {
        if (timeSaveTimer) return;
        timeSaveTimer = setInterval(function () {
            if (ytPlayer && playerReady && typeof ytPlayer.getCurrentTime === 'function') {
                sessionStorage.setItem('animehub_yt_time', ytPlayer.getCurrentTime());
            }
        }, 1000);
    }

    function stopSavingTime() {
        if (timeSaveTimer) {
            clearInterval(timeSaveTimer);
            timeSaveTimer = null;
        }
    }

    function turnMusicOn() {
        musicOff = false;
        localStorage.setItem('animehub_music_off', 'false');
        if (ytPlayer && playerReady) {
            ytPlayer.playVideo();
        }
        updateWidgetUI();
    }

    function turnMusicOff() {
        musicOff = true;
        localStorage.setItem('animehub_music_off', 'true');
        if (ytPlayer && playerReady) {
            ytPlayer.pauseVideo();
        }
        isPlaying = false;
        stopSavingTime();
        updateWidgetUI();
    }

    // สร้างแถบปุ่มควบคุมเปิด-ปิดเพลงมุมขวาล่าง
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
                gap: 10px;
                background: rgba(10, 15, 29, 0.94);
                backdrop-filter: blur(12px);
                border: 1px solid var(--primary, #38bdf8);
                border-radius: 50px;
                padding: 8px 14px 8px 18px;
                box-shadow: 0 8px 28px rgba(0, 0, 0, 0.65);
                font-family: 'Prompt', sans-serif;
            }
            #music-bar.playing {
                box-shadow: 0 0 22px var(--glow, rgba(56, 189, 248, 0.45));
            }
            #music-label {
                color: #e2e8f0;
                font-size: 0.84rem;
                font-weight: 500;
                max-width: 210px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #music-toggle-btn {
                background: linear-gradient(135deg, var(--primary, #38bdf8), var(--secondary, #6366f1));
                border: none;
                color: #ffffff;
                font-family: 'Prompt', sans-serif;
                font-size: 0.84rem;
                font-weight: 600;
                cursor: pointer;
                padding: 7px 15px;
                border-radius: 40px;
                transition: all 0.22s ease;
                user-select: none;
                white-space: nowrap;
            }
            #music-toggle-btn:hover {
                transform: scale(1.04);
                filter: brightness(1.12);
            }
            #music-toggle-btn.is-off {
                background: rgba(51, 65, 85, 0.9);
                color: #cbd5e1;
                border: 1px solid rgba(148, 163, 184, 0.35);
            }
            @media (max-width: 520px) {
                #music-label {
                    max-width: 130px;
                    font-size: 0.78rem;
                }
            }
        `;
        document.head.appendChild(style);

        const bar = document.createElement('div');
        bar.id = 'music-bar';

        const label = document.createElement('span');
        label.id = 'music-label';
        label.textContent = TRACK_TITLE;

        const toggleBtn = document.createElement('button');
        toggleBtn.id = 'music-toggle-btn';
        toggleBtn.type = 'button';

        bar.appendChild(label);
        bar.appendChild(toggleBtn);
        document.body.appendChild(bar);

        toggleBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            playClickSound();
            if (isPlaying || !musicOff) {
                turnMusicOff();
            } else {
                turnMusicOn();
            }
        });

        updateWidgetUI();
    }

    function updateWidgetUI() {
        const bar = document.getElementById('music-bar');
        const label = document.getElementById('music-label');
        const toggleBtn = document.getElementById('music-toggle-btn');
        if (!bar || !label || !toggleBtn) return;

        if (musicOff) {
            bar.classList.remove('playing');
            label.textContent = `🔇 ปิดเพลงอยู่`;
            toggleBtn.className = 'is-off';
            toggleBtn.textContent = '▶️ กดเปิดเพลง';
        } else if (isPlaying) {
            bar.classList.add('playing');
            label.textContent = `🎵 ${TRACK_TITLE}`;
            toggleBtn.className = '';
            toggleBtn.textContent = '⏸ กดปิดเพลง';
        } else {
            bar.classList.remove('playing');
            label.textContent = `🔊 ${TRACK_TITLE}`;
            toggleBtn.className = '';
            toggleBtn.textContent = '▶️ กดเปิดเพลง';
        }
    }

    // ดักจับการคลิกบนหน้าเว็บ: มีเสียงกดทุกครั้ง และช่วยปลดล็อกเสียงหากยังไม่เคยกดปิด
    document.addEventListener('click', function (e) {
        playClickSound();

        if (!musicOff && !isPlaying && ytPlayer && playerReady) {
            ytPlayer.playVideo();
        }

        const link = e.target.closest('a');
        if (link && link.href && link.target !== '_blank' && link.hostname === window.location.hostname) {
            e.preventDefault();
            if (ytPlayer && playerReady && typeof ytPlayer.getCurrentTime === 'function') {
                sessionStorage.setItem('animehub_yt_time', ytPlayer.getCurrentTime());
            }
            const targetUrl = link.href;
            setTimeout(function () {
                window.location.href = targetUrl;
            }, 140);
        }
    });

    window.addEventListener('DOMContentLoaded', function () {
        document.body.setAttribute('data-page', currentPage);
        setupImageFallback();
        createMusicWidget();
        loadYouTubePlayer();
    });
})();
