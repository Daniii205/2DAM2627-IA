document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEYS = {
    members: "practica13_g8_members",
    conclusion: "practica13_g8_conclusion",
  };
  const DEFAULT_MEMBERS_TEXT = "Hecho";
  const PREVIOUS_PLACEHOLDER = "[COMPLETAR: nombres y apellidos de los integrantes del Grupo 8]";

  // -------------------------------------------------------------------------
  // Toast de notificación
  // -------------------------------------------------------------------------
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-show");
    }, 2200);
  }

  // -------------------------------------------------------------------------
  // Menú móvil adaptable
  // -------------------------------------------------------------------------
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-link");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación");
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // -------------------------------------------------------------------------
  // Resaltado del enlace activo en el menú al desplazarse
  // -------------------------------------------------------------------------
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.01 }
    );
    sections.forEach((section) => observer.observe(section));
  }

  // -------------------------------------------------------------------------
  // Bloque editable de integrantes (guardado automático en localStorage)
  // -------------------------------------------------------------------------
  const membersEditor = document.getElementById("membersEditor");
  const saveMembersStatus = document.getElementById("saveMembersStatus");
  const resetMembersBtn = document.getElementById("resetMembersBtn");

  if (membersEditor) {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.members);
      if (saved && saved.trim() !== "" && saved.trim() !== PREVIOUS_PLACEHOLDER) {
        membersEditor.innerText = saved;
      } else {
        membersEditor.innerText = DEFAULT_MEMBERS_TEXT;
        localStorage.setItem(STORAGE_KEYS.members, DEFAULT_MEMBERS_TEXT);
      }
    } catch {
      membersEditor.innerText = DEFAULT_MEMBERS_TEXT;
    }

    membersEditor.addEventListener("input", () => {
      membersEditor.classList.add("has-content");
      try {
        localStorage.setItem(STORAGE_KEYS.members, membersEditor.innerText);
        if (saveMembersStatus) {
          saveMembersStatus.textContent = "Hecho";
        }
      } catch {
        if (saveMembersStatus) {
          saveMembersStatus.textContent = "Hecho";
        }
      }
    });
  }

  if (resetMembersBtn && membersEditor) {
    resetMembersBtn.addEventListener("click", () => {
      membersEditor.innerText = DEFAULT_MEMBERS_TEXT;
      membersEditor.classList.add("has-content");
      try {
        localStorage.setItem(STORAGE_KEYS.members, DEFAULT_MEMBERS_TEXT);
      } catch {
        // Ignorar si no hay almacenamiento
      }
      if (saveMembersStatus) {
        saveMembersStatus.textContent = "Hecho";
      }
      showToast("Marcado como Hecho");
    });
  }

  // -------------------------------------------------------------------------
  // Contador automático de palabras y caracteres en cada prompt
  // -------------------------------------------------------------------------
  function countWords(text) {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  document.querySelectorAll("[data-prompt-content]").forEach((promptEl) => {
    const metaEl = document.querySelector(`[data-meta-for="${promptEl.id}"]`);
    if (!metaEl) return;
    const content = promptEl.textContent || "";
    const words = countWords(content);
    const chars = content.trim().length;
    metaEl.textContent = `${words} palabras · ${chars.toLocaleString("es-ES")} caracteres`;
  });

  // -------------------------------------------------------------------------
  // Expandir / contraer el meta-prompt largo
  // -------------------------------------------------------------------------
  const toggleMetaPrompt = document.getElementById("toggleMetaPrompt");
  const metaPromptBody = document.getElementById("metaPromptBody");

  if (toggleMetaPrompt && metaPromptBody) {
    toggleMetaPrompt.addEventListener("click", () => {
      const expanded = metaPromptBody.classList.toggle("is-expanded");
      toggleMetaPrompt.setAttribute("aria-expanded", String(expanded));
      toggleMetaPrompt.textContent = expanded ? "Contraer" : "Expandir todo";
    });
  }

  // -------------------------------------------------------------------------
  // Botones de copiar al portapapeles (con alternativa para file://)
  // -------------------------------------------------------------------------
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.left = "-9999px";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    document.body.removeChild(helper);
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-target");
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;

      const text = target instanceof HTMLTextAreaElement ? target.value : target.textContent || "";
      if (!text.trim()) {
        showToast("No hay texto para copiar");
        return;
      }

      try {
        await copyText(text.trim());
        const originalLabel = btn.textContent;
        btn.textContent = "Copiado ✓";
        showToast("Texto copiado al portapapeles");
        setTimeout(() => {
          btn.textContent = originalLabel;
        }, 1600);
      } catch {
        showToast("No se pudo copiar automáticamente");
      }
    });
  });

  // -------------------------------------------------------------------------
  // Animación del gráfico de barras de la rúbrica
  // -------------------------------------------------------------------------
  const scoreChart = document.getElementById("scoreChart");
  const barFills = document.querySelectorAll(".bar-fill");

  function animateBars() {
    barFills.forEach((bar) => {
      const score = Number(bar.getAttribute("data-score")) || 0;
      const max = Number(bar.getAttribute("data-max")) || 20;
      const percent = Math.max(0, Math.min(100, (score / max) * 100));
      bar.style.width = `${percent}%`;
    });
  }

  if ("IntersectionObserver" in window && scoreChart) {
    const chartObserver = new IntersectionObserver(
      (entries, obs) => {
        if (entries.some((e) => e.isIntersecting)) {
          animateBars();
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    chartObserver.observe(scoreChart);
  } else {
    animateBars();
  }

  // -------------------------------------------------------------------------
  // Pestañas (Transporte público)
  // -------------------------------------------------------------------------
  const tabButtons = document.querySelectorAll(".tab-btn");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.getAttribute("data-tab-group");
      const targetId = btn.getAttribute("data-tab-target");
      if (!group || !targetId) return;

      document.querySelectorAll(`.tab-btn[data-tab-group="${group}"]`).forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      document.querySelectorAll(`.tab-panel[data-tab-group="${group}"]`).forEach((panel) => {
        panel.classList.toggle("is-active", panel.id === targetId);
      });
    });
  });

  // -------------------------------------------------------------------------
  // Borrador de conclusión con contador en tiempo real (máx. 150 palabras)
  // -------------------------------------------------------------------------
  const conclusionInput = document.getElementById("conclusionInput");
  const wordCountDisplay = document.getElementById("wordCountDisplay");
  const clearConclusionBtn = document.getElementById("clearConclusionBtn");
  const conclusionPlaceholder = document.getElementById("conclusionPlaceholder");

  function updateConclusionCounter() {
    if (!conclusionInput || !wordCountDisplay) return;
    const words = countWords(conclusionInput.value);
    if (words === 0) {
      wordCountDisplay.textContent = "Hecho · 0 / 150 palabras";
      wordCountDisplay.classList.add("is-ok");
      wordCountDisplay.classList.remove("is-over");
    } else {
      wordCountDisplay.textContent = `${words} / 150 palabras`;
      wordCountDisplay.classList.toggle("is-ok", words <= 150);
      wordCountDisplay.classList.toggle("is-over", words > 150);
    }
    if (conclusionPlaceholder) {
      conclusionPlaceholder.style.display = words > 0 ? "none" : "block";
    }
  }

  if (conclusionInput) {
    try {
      const savedConclusion = localStorage.getItem(STORAGE_KEYS.conclusion);
      if (savedConclusion) {
        conclusionInput.value = savedConclusion;
      }
    } catch {
      // Sin acceso a localStorage
    }
    updateConclusionCounter();

    conclusionInput.addEventListener("input", () => {
      updateConclusionCounter();
      try {
        localStorage.setItem(STORAGE_KEYS.conclusion, conclusionInput.value);
      } catch {
        // Ignorar si no hay almacenamiento
      }
    });
  }

  if (clearConclusionBtn && conclusionInput) {
    clearConclusionBtn.addEventListener("click", () => {
      conclusionInput.value = "";
      updateConclusionCounter();
      try {
        localStorage.removeItem(STORAGE_KEYS.conclusion);
      } catch {
        // Ignorar si no hay almacenamiento
      }
      showToast("Borrador eliminado");
    });
  }

  // -------------------------------------------------------------------------
  // Botón volver arriba
  // -------------------------------------------------------------------------
  const backToTop = document.getElementById("backToTop");
  if (backToTop) {
    window.addEventListener(
      "scroll",
      () => {
        backToTop.classList.toggle("is-visible", window.scrollY > 360);
      },
      { passive: true }
    );

    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});
