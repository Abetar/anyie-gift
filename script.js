onload = () => {
  const c = setTimeout(() => {
    document.body.classList.remove("not-loaded");
    clearTimeout(c);
  }, 1000);

  const openBtn = document.getElementById("openGift");
  const audio = document.getElementById("bgMusic");
  const toggleBtn = document.getElementById("audioToggle");

  // estado inicial
  if (audio) {
    audio.volume = 0.55;
    audio.muted = false;
  }

  function setIcon() {
    if (!toggleBtn || !audio) return;
    toggleBtn.textContent = audio.muted ? "🔇" : "🔊";
    toggleBtn.setAttribute("aria-pressed", audio.muted ? "true" : "false");
    toggleBtn.setAttribute("aria-label", audio.muted ? "Activar música" : "Silenciar música");
  }

  // Click: abrir regalo => muestra escena + intenta reproducir audio
  if (openBtn) {
    openBtn.addEventListener("click", async () => {
      document.body.classList.add("is-open");

      // accesibilidad: ya visible
      const scene = document.getElementById("scene");
      if (scene) scene.setAttribute("aria-hidden", "false");

      if (audio) {
        try {
          await audio.play();
        } catch (e) {
          // Si el navegador bloquea por algo, no pasa nada: el toggle luego puede play()
          // console.log("Audio play blocked:", e);
        }
      }
      setIcon();
    });
  }

  // Toggle mute (y si estaba pausado, intentamos play)
  if (toggleBtn) {
    toggleBtn.addEventListener("click", async () => {
      if (!audio) return;

      // Si está pausado, intentamos play primero (mejor UX)
      if (audio.paused) {
        try { await audio.play(); } catch (e) {}
      }

      audio.muted = !audio.muted;
      setIcon();
    });
  }

  setIcon();
};
