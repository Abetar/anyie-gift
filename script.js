// Agrega o cambia aquí los nombres de las fotos guardadas en bubble-images/.
const BUBBLE_IMAGES = [
  "./bubble-images/1.jpg",
  "./bubble-images/2.jpg",
  "./bubble-images/3.jpg",
  "./bubble-images/4.jpeg",
];

window.addEventListener("load", () => {
  const c = setTimeout(() => {
    document.body.classList.remove("not-loaded");
    clearTimeout(c);
  }, 1000);

  const openBtn = document.getElementById("openGift");
  const audio = document.getElementById("bgMusic");
  const toggleBtn = document.getElementById("audioToggle");
  const bubbles = document.getElementById("bubbles");
  const exportBtn = document.getElementById("exportImage");
  const embeddedBubbleImages = new Map();

  async function embedBubbleImage(image) {
    if (!image?.src || image.src.startsWith("data:")) return;

    const originalSource = image.src;
    if (embeddedBubbleImages.has(originalSource)) {
      image.src = embeddedBubbleImages.get(originalSource);
      return;
    }

    if (!image.complete) {
      await new Promise((resolve) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      });
    }
    if (!image.naturalWidth || !image.naturalHeight) return;

    try {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext("2d").drawImage(image, 0, 0);
      const embeddedSource = canvas.toDataURL("image/jpeg", 0.9);
      embeddedBubbleImages.set(originalSource, embeddedSource);
      image.src = embeddedSource;
    } catch (error) {
      // Si el navegador protege un archivo local, la captura continúa sin bloquearse.
      console.warn("No se pudo incrustar una imagen de burbuja:", error);
    }
  }

  function createBubbles(amount = 18) {
    if (!bubbles) return;

    const fragment = document.createDocumentFragment();
    for (let index = 0; index < amount; index += 1) {
      const bubble = document.createElement("div");
      const size = 9 + Math.random() * 9;
      bubble.className = "bubble";
      bubble.style.setProperty("--size", `${size}vmin`);
      bubble.style.setProperty("--left", `${Math.random() * 94}%`);
      bubble.style.setProperty("--duration", `${10 + Math.random() * 10}s`);
      bubble.style.setProperty("--delay", `${-Math.random() * 18}s`);
      bubble.style.setProperty("--drift", `${-7 + Math.random() * 14}vmin`);

      if (BUBBLE_IMAGES.length) {
        const image = document.createElement("img");
        image.src = BUBBLE_IMAGES[index % BUBBLE_IMAGES.length];
        image.alt = "";
        bubble.classList.add("bubble--with-image");
        image.addEventListener("error", () => {
          image.remove();
          bubble.classList.remove("bubble--with-image");
        }, { once: true });
        bubble.appendChild(image);
      }

      fragment.appendChild(bubble);
    }
    bubbles.appendChild(fragment);
  }

  async function exportVerticalImage() {
    if (!exportBtn) return;

    exportBtn.disabled = true;
    const originalText = exportBtn.innerHTML;
    exportBtn.textContent = "Preparando…";

    try {
      await Promise.all(
        [...document.querySelectorAll(".bubble img")].map(embedBubbleImage),
      );

      const sourceWidth = window.innerWidth;
      const sourceHeight = window.innerHeight;
      const sceneCanvas = await window.htmlToImage.toCanvas(document.body, {
        width: sourceWidth,
        height: sourceHeight,
        backgroundColor: "#000000",
        canvasWidth: sourceWidth,
        canvasHeight: sourceHeight,
        pixelRatio: 1,
        cacheBust: true,
        skipFonts: true,
        filter: (element) =>
          !["SCRIPT", "AUDIO", "SOURCE"].includes(element.tagName) &&
          !element.classList?.contains("scene-control") &&
          !element.classList?.contains("cover"),
      });

      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = 1080;
      exportCanvas.height = 1920;
      const context = exportCanvas.getContext("2d");
      const targetRatio = 9 / 16;
      const sourceRatio = sceneCanvas.width / sceneCanvas.height;
      let cropX = 0;
      let cropY = 0;
      let cropWidth = sceneCanvas.width;
      let cropHeight = sceneCanvas.height;

      if (sourceRatio > targetRatio) {
        cropWidth = sceneCanvas.height * targetRatio;
        cropX = (sceneCanvas.width - cropWidth) / 2;
      } else {
        cropHeight = sceneCanvas.width / targetRatio;
        cropY = (sceneCanvas.height - cropHeight) / 2;
      }

      context.drawImage(
        sceneCanvas,
        cropX,
        cropY,
        cropWidth,
        cropHeight,
        0,
        0,
        exportCanvas.width,
        exportCanvas.height,
      );

      const link = document.createElement("a");
      link.download = "regalo-anyie-9x16.png";
      link.href = exportCanvas.toDataURL("image/png");
      link.click();
    } catch (error) {
      console.error("No se pudo exportar la imagen:", error);
      window.alert("No se pudo crear la imagen. Intenta nuevamente.");
    } finally {
      exportBtn.disabled = false;
      exportBtn.innerHTML = originalText;
    }
  }

  createBubbles();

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

  exportBtn?.addEventListener("click", exportVerticalImage);

  setIcon();
});
