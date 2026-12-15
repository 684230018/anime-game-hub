document.addEventListener("DOMContentLoaded", () => {
  // สร้างปุ่มควบคุมเสียงที่มุมขวาล่าง (User Control & Freedom)
  const audioBtn = document.createElement("button");
  audioBtn.type = "button";
  audioBtn.className = "audio-toggle-btn";
  audioBtn.setAttribute("aria-pressed", "false");
  audioBtn.textContent = "🔇 เปิดเสียงเอฟเฟกต์";
  document.body.appendChild(audioBtn);

  let soundEnabled = sessionStorage.getItem("animehub_sound") === "on";
  let audioCtx = null;

  function updateButtonUI() {
    audioBtn.setAttribute("aria-pressed", String(soundEnabled));
    audioBtn.textContent = soundEnabled ? "🔊 เสียงเอฟเฟกต์: เปิด" : "🔇 เสียงเอฟเฟกต์: ปิด";
  }

  function playClickTone() {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } catch (e) {
      // ข้ามหากเบราว์เซอร์บล็อก Web Audio
    }
  }

  updateButtonUI();

  audioBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    sessionStorage.setItem("animehub_sound", soundEnabled ? "on" : "off");
    updateButtonUI();
    if (soundEnabled) playClickTone();
  });

  document.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", playClickTone);
  });
});
