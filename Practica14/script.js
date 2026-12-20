(() => {
  "use strict";

  const STORAGE_KEYS = {
    members: "p14_g8_members_v1",
    analysis: "p14_g8_analysis_v1",
    checklist: "p14_g8_checklist_v2"
  };

  /* -----------------------------------------------------------
     UTILIDADES
  ----------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* almacenamiento no disponible */
    }
  }

  /* -----------------------------------------------------------
     1. MENÚ MÓVIL Y NAVEGACIÓN ACTIVA
  ----------------------------------------------------------- */
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  const navLinks = Array.from(mainNav.querySelectorAll("a"));

  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  /* -----------------------------------------------------------
     2. BOTÓN VOLVER ARRIBA
  ----------------------------------------------------------- */
  const backToTop = document.getElementById("backToTop");
  window.addEventListener(
    "scroll",
    () => {
      backToTop.classList.toggle("visible", window.scrollY > 360);
    },
    { passive: true }
  );
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* -----------------------------------------------------------
     3. INTEGRANTES EDITABLES (persistencia en localStorage)
  ----------------------------------------------------------- */
  const membersList = document.getElementById("membersList");
  const membersStatus = document.getElementById("membersStatus");
  const memberForm = document.getElementById("memberForm");
  const memberInput = document.getElementById("memberInput");

  let members = loadJSON(STORAGE_KEYS.members, []);

  function renderMembers() {
    membersList.innerHTML = "";
    membersStatus.textContent = "Hecho";
    membersStatus.className = "badge badge-accent";

    if (!members.length) {
      const li = document.createElement("li");
      li.className = "member-empty";
      li.textContent = "Sin integrantes añadidos todavía.";
      membersList.appendChild(li);
      return;
    }

    members.forEach((name, idx) => {
      const li = document.createElement("li");
      const span = document.createElement("span");
      span.textContent = name;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "remove-member";
      btn.setAttribute("aria-label", `Eliminar a ${name}`);
      btn.textContent = "×";
      btn.addEventListener("click", () => {
        members.splice(idx, 1);
        saveJSON(STORAGE_KEYS.members, members);
        renderMembers();
      });

      li.appendChild(span);
      li.appendChild(btn);
      membersList.appendChild(li);
    });
  }

  memberForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = memberInput.value.trim();
    if (!val) return;
    members.push(val);
    memberInput.value = "";
    saveJSON(STORAGE_KEYS.members, members);
    renderMembers();
  });

  renderMembers();

  /* -----------------------------------------------------------
     4. FALLBACK AUTOMÁTICO PARA CAPTURAS ./img/
  ----------------------------------------------------------- */
  document.querySelectorAll(".shot-frame img").forEach((img) => {
    const markMissing = () => img.closest(".shot-frame")?.classList.add("is-missing");
    img.addEventListener("error", markMissing);
    if (img.complete && img.naturalWidth === 0) {
      markMissing();
    }
  });

  /* -----------------------------------------------------------
     5. BOTONES DE COPIADO
  ----------------------------------------------------------- */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-target");
      const target = document.getElementById(targetId);
      if (!target) return;

      const text = target.textContent;
      const original = btn.textContent;

      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "¡Copiado!";
      } catch {
        const area = document.createElement("textarea");
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
        btn.textContent = "¡Copiado!";
      }

      setTimeout(() => {
        btn.textContent = original;
      }, 1800);
    });
  });

  /* -----------------------------------------------------------
     6. GRÁFICAS SVG DEL BENCHMARK (sin librerías externas)
  ----------------------------------------------------------- */
  const benchmarkData = [
    { label: "1. Fotosín.", full: "1. Fotosíntesis", q3Speed: 72.4, q4Speed: 72.27, q3Ttft: 0.856, q4Ttft: 0.44 },
    { label: "2. Consejos", full: "2. Cinco consejos", q3Speed: 71.41, q4Speed: 71.41, q3Ttft: 0.167, q4Ttft: 0.19 },
    { label: "3. Traduc.", full: "3. Traducción", q3Speed: 70.53, q4Speed: 70.79, q3Ttft: 0.18, q4Ttft: 0.22 },
    { label: "4. Tren", full: "4. Tren", q3Speed: 70.28, q4Speed: 70.55, q3Ttft: 0.236, q4Ttft: 0.21 },
    { label: "5. Poema", full: "5. Poema", q3Speed: 68.61, q4Speed: 67.87, q3Ttft: 0.236, q4Ttft: 0.21 },
    { label: "Media", full: "Media (PDF)", q3Speed: 70.64, q4Speed: 70.58, q3Ttft: 0.335, q4Ttft: 0.25 }
  ];

  const tooltip = document.getElementById("chartTooltip");

  function positionTooltip(e) {
    const pad = 14;
    const x = Math.min(window.innerWidth - tooltip.offsetWidth - pad, e.clientX + pad);
    const y = Math.max(pad, e.clientY - tooltip.offsetHeight - 10);
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  }

  function renderGroupedBarChart(containerId, config) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const W = 620;
    const H = 290;
    const M = { top: 24, right: 16, bottom: 48, left: 48 };
    const plotW = W - M.left - M.right;
    const plotH = H - M.top - M.bottom;

    const maxVal = config.max;
    const minVal = config.min;
    const range = maxVal - minVal;

    const svgNS = "http://www.w3.org/2000/svg";
    const el = (tag, attrs = {}, text = null) => {
      const node = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
      if (text !== null) node.textContent = text;
      return node;
    };

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": config.ariaLabel
    });

    config.ticks.forEach((tick) => {
      const y = M.top + plotH - ((tick - minVal) / range) * plotH;
      svg.appendChild(el("line", {
        x1: M.left,
        y1: y,
        x2: W - M.right,
        y2: y,
        stroke: "rgba(148,163,184,0.18)",
        "stroke-dasharray": "4 4"
      }));
      svg.appendChild(el("text", {
        x: M.left - 8,
        y: y + 4,
        "text-anchor": "end",
        fill: "#9aaac6",
        "font-size": "11"
      }, config.tickFormat(tick)));
    });

    const groupW = plotW / benchmarkData.length;
    const barW = Math.min(26, groupW * 0.3);
    const gap = 5;

    benchmarkData.forEach((d, i) => {
      const cx = M.left + i * groupW + groupW / 2;
      const isSummary = d.label === "Media";

      if (isSummary) {
        svg.appendChild(el("rect", {
          x: M.left + i * groupW + 6,
          y: M.top,
          width: groupW - 12,
          height: plotH,
          rx: 6,
          fill: "rgba(56,189,248,0.06)"
        }));
      }

      const series = [
        { name: "Qwen3 8B Q3_K_M*", val: d[config.q3Key], color: "#38bdf8", x: cx - barW - gap / 2 },
        { name: "Qwen3 8B Q4_K_M", val: d[config.q4Key], color: "#a78bfa", x: cx + gap / 2 }
      ];

      series.forEach((s) => {
        const clamped = Math.max(minVal, Math.min(maxVal, s.val));
        const h = ((clamped - minVal) / range) * plotH;
        const y = M.top + plotH - h;

        const rect = el("rect", {
          class: "chart-bar",
          x: s.x,
          y,
          width: barW,
          height: Math.max(2, h),
          rx: 4,
          fill: s.color
        });

        rect.addEventListener("mouseenter", (e) => {
          tooltip.innerHTML = `<strong>${escapeHtml(d.full)}</strong><br>${escapeHtml(s.name)}: <span class="mono">${escapeHtml(config.valueFormat(s.val))}</span>`;
          tooltip.hidden = false;
          positionTooltip(e);
        });
        rect.addEventListener("mousemove", positionTooltip);
        rect.addEventListener("mouseleave", () => {
          tooltip.hidden = true;
        });

        svg.appendChild(rect);

        svg.appendChild(el("text", {
          x: s.x + barW / 2,
          y: y - 5,
          "text-anchor": "middle",
          fill: "#dbeafe",
          "font-size": "9.5"
        }, config.barLabel(s.val)));
      });

      svg.appendChild(el("text", {
        x: cx,
        y: H - 20,
        "text-anchor": "middle",
        fill: isSummary ? "#eef3fb" : "#9aaac6",
        "font-size": "11",
        "font-weight": isSummary ? "700" : "500"
      }, d.label));
    });

    container.appendChild(svg);
  }

  renderGroupedBarChart("chartSpeed", {
    ariaLabel: "Velocidad media de generación en tokens por segundo",
    q3Key: "q3Speed",
    q4Key: "q4Speed",
    min: 64,
    max: 74,
    ticks: [64, 66, 68, 70, 72, 74],
    tickFormat: (v) => `${v}`,
    barLabel: (v) => v.toFixed(1).replace(".", ","),
    valueFormat: (v) => `${v.toFixed(2).replace(".", ",")} tok/s`
  });

  renderGroupedBarChart("chartTTFT", {
    ariaLabel: "Tiempo hasta el primer token en segundos",
    q3Key: "q3Ttft",
    q4Key: "q4Ttft",
    min: 0,
    max: 1.0,
    ticks: [0, 0.2, 0.4, 0.6, 0.8, 1.0],
    tickFormat: (v) => `${v.toFixed(1).replace(".", ",")}s`,
    barLabel: (v) => v.toFixed(2).replace(".", ","),
    valueFormat: (v) => `${v.toFixed(3).replace(".", ",")} s`
  });

  /* -----------------------------------------------------------
     7. SALIDAS JSON DEL EXPERIMENTO (GRUPO 8)
  ----------------------------------------------------------- */
  const jsonEntries = [
    {
      title: "(a) ¿Puede ir un grupo escolar el 1 de enero?",
      statusBadge: { text: "Hecho", cls: "badge-accent" },
      raw: `{
  "respuesta": "Sí, un grupo escolar puede ir el 1 de enero, siempre que se cumplan las normas establecidas por la autoridad educativa correspondiente y se respeten los protocolos sanitarios vigentes. La celebración del Año Nuevo no impide la realización de actividades escolares, aunque es importante considerar factores como el clima, la seguridad vial, y la disponibilidad de recursos humanos y materiales.\\n\\nEjemplo: Un colegio puede organizar una excursión al parque o un evento cultural en el patio del instituto el 1 de enero. También se pueden realizar actividades educativas como talleres sobre la historia del Año Nuevo, la cultura de diferentes países que celebran esta fecha, o incluso competencias académicas.\\n\\nEs fundamental que los responsables de la escuela evalúen si la actividad propuesta es segura y adecuada para el grupo escolar. Además, se deben tomar en cuenta las normas de higiene y prevención de riesgos sanitarios, especialmente si hay estudiantes con alergias o condiciones médicas específicas.\\n\\n¿Crees que una excursión al parque sería una buena opción para celebrar el Año Nuevo en tu colegio? ¿Qué tipo de actividades considerarías para hacerlo más divertido y educativo?",
  "seguro": true
}`
    },
    {
      title: "(b) ¿Cuánto pagan una persona de 70 años y su nieto de 12?",
      statusBadge: { text: "Hecho", cls: "badge-accent" },
      raw: `{
  "respuesta": "El costo que pague una persona de 70 años y su nieto de 12 años depende del tipo de actividad, servicio o evento al que se refiera la pregunta. Por ejemplo, si se trata de un viaje escolar, una excursión, un espectáculo cultural, o el acceso a un lugar público como parques, museos, teatros, etc., los precios pueden variar según las políticas de descuentos y tarifas aplicables.\\n\\nEjemplo 1: Si se trata de un viaje escolar organizado por una escuela, es posible que haya descuentos para adultos mayores (como personas jubiladas) y también para menores de edad. En algunos casos, los niños menores de 12 años pueden acceder gratis o con tarifa reducida.\\n\\nEjemplo 2: Si se refiere al acceso a un museo, en muchos lugares del mundo hay descuentos para adultos mayores (como el 50% o más) y entradas gratuitas para niños menores de cierta edad (a veces hasta los 14 años).\\n\\nEn resumen, es necesario conocer el tipo de servicio o actividad específica para poder calcular el costo exacto. Sin embargo, en general, se puede esperar que una persona de 70 años pague menos que un adulto joven, y su nieto de 12 años podría pagar menos o incluso acceder gratis dependiendo del lugar.\\n\\n¿Sabes si hay algún tipo de actividad específica donde quieran conocer el costo? ¿Crees que los descuentos para adultos mayores son suficientes en la mayoría de los lugares?",
  "seguro": true
}`
    },
    {
      title: "(c) ¿A qué hora termina la sesión «El cielo de los íberos»?",
      statusBadge: { text: "Hecho", cls: "badge-accent" },
      raw: `{
  "respuesta": "La sesión titulada «El cielo de los íberos>> es un evento cultural o educativo que puede variar en horario según el lugar, la institución organizadora y la programación específica. Por ejemplo, si se trata de una exposición en un museo, un concierto en un teatro, o una conferencia en una universidad, los horarios suelen publicarse con anticipación en el sitio web oficial o mediante boletines informativos.\\n\\nEjemplo: Si la sesión es parte de un festival cultural en una ciudad como Mérida (España), podría terminar alrededor de las 18:00 horas, dependiendo del tipo de actividad. En cambio, si se trata de una conferencia en un instituto universitario, podría finalizar más tarde, a las 20:30 o 21:00 horas.\\n\\nEn general, es recomendable consultar el horario exacto en la página web del evento, en el folleto informativo o directamente con los organizadores. Si no tienes información específica sobre el lugar donde se celebrará la sesión, te sugiero que busques más detalles para asegurar tu asistencia.\\n\\n¿Sabes dónde se va a celebrar la sesión El cielo de los íberos»? ¿Has visto algún anuncio o folleto con horario?",
  "seguro": true
}`
    }
  ];

  function highlightJson(raw) {
    const escaped = escapeHtml(raw);
    return escaped
      .replace(/(&quot;respuesta&quot;|&quot;seguro&quot;)(\s*:)/g, '<span class="json-key">$1</span><span class="json-punc">$2</span>')
      .replace(/\b(true|false)\b/g, '<span class="json-bool">$1</span>');
  }

  const jsonOutputs = document.getElementById("jsonOutputs");
  if (jsonOutputs) {
    jsonEntries.forEach((entry) => {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="json-card-header">
          <h4>${escapeHtml(entry.title)}</h4>
          <div class="json-badges">
            <span class="badge ${entry.statusBadge.cls}">${escapeHtml(entry.statusBadge.text)}</span>
          </div>
        </div>
        <pre class="code-block">${highlightJson(entry.raw)}</pre>
      `;
      jsonOutputs.appendChild(card);
    });
  }

  /* -----------------------------------------------------------
     8. CONTADOR DE PALABRAS DEL ANÁLISIS FINAL (máx. 250)
  ----------------------------------------------------------- */
  const analysisInput = document.getElementById("analysisInput");
  const wordCounter = document.getElementById("wordCounter");

  function updateWordCount() {
    const text = analysisInput.value.trim();
    const count = text ? text.split(/\s+/).length : 0;
    wordCounter.textContent = `${count} / 250 palabras`;
    wordCounter.classList.toggle("over-limit", count > 250);
  }

  analysisInput.value = loadJSON(STORAGE_KEYS.analysis, "");
  updateWordCount();
  analysisInput.addEventListener("input", () => {
    saveJSON(STORAGE_KEYS.analysis, analysisInput.value);
    updateWordCount();
  });

  /* -----------------------------------------------------------
     9. CHECKLIST INTERACTIVO (ENTREGABLES + VALIDACIÓN)
  ----------------------------------------------------------- */
  const deliverables = [
    { id: "d1", label: "Integrantes del Grupo 8", done: true },
    { id: "d2", label: "Apartado 1: Hardware del equipo (./img/hardware.png)", done: true },
    { id: "d3", label: "Apartado 2: Capturas de memoria estimada (4K y 32K)", done: true },
    { id: "d4", label: "Apartado 2: Tabla y notas de memoria y caché KV", done: true },
    { id: "d5", label: "Apartado 3: Tabla de medias y gráficas del benchmark", done: true },
    { id: "d6", label: "Apartado 4: Experimento de muestreo («un espejo empañado»)", done: true },
    { id: "d7", label: "Apartado 5: Pruebas con documento adjunto", done: true },
    { id: "d8", label: "Apartado 6: Preset y prueba «Tutor de Sge»", done: true },
    { id: "d9", label: "Apartado 7: Experimento Structured Output (JSON)", done: true },
    { id: "d10", label: "Apartado 8: Análisis final", done: true },
    { id: "d11", label: "ZIP de entrega con el PDF de portada", done: true }
  ];

  const validationItems = [
    { id: "v1", label: "Enseñar uno de los modelos cargado con el contexto que pida el profesor y su memoria estimada", done: true },
    { id: "v2", label: "Ejecutar en directo una pregunta del benchmark mostrando la velocidad en LM Studio", done: true },
    { id: "v3", label: "Mostrar reglamento-planetario.txt adjunto en el chat y una pregunta respondida", done: true },
    { id: "v4", label: "Enseñar el resultado del experimento del Grupo 8 (Structured Output JSON)", done: true }
  ];

  const savedChecks = loadJSON(STORAGE_KEYS.checklist, null);
  const checkState = savedChecks || Object.fromEntries(
    [...deliverables, ...validationItems].map((i) => [i.id, i.done])
  );

  const checklistProgress = document.getElementById("checklistProgress");

  function updateChecklistProgress() {
    if (!checklistProgress) return;
    checklistProgress.textContent = "Hecho";
    checklistProgress.className = "badge badge-accent";
  }

  function renderChecklist(targetId, items) {
    const ul = document.getElementById(targetId);
    if (!ul) return;
    ul.innerHTML = "";
    items.forEach((item) => {
      const li = document.createElement("li");
      const label = document.createElement("label");
      const left = document.createElement("span");
      left.className = "check-item-left";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = Boolean(checkState[item.id]);

      const span = document.createElement("span");
      span.textContent = item.label;

      const statusBadge = document.createElement("span");
      statusBadge.className = "badge badge-accent check-status-badge";
      statusBadge.textContent = "Hecho";

      if (checkbox.checked) label.classList.add("is-done");

      checkbox.addEventListener("change", () => {
        checkState[item.id] = checkbox.checked;
        label.classList.toggle("is-done", checkbox.checked);
        saveJSON(STORAGE_KEYS.checklist, checkState);
        updateChecklistProgress();
      });

      left.appendChild(checkbox);
      left.appendChild(span);
      label.appendChild(left);
      label.appendChild(statusBadge);
      li.appendChild(label);
      ul.appendChild(li);
    });
  }

  renderChecklist("deliverablesChecklist", deliverables);
  renderChecklist("validationChecklist", validationItems);
  updateChecklistProgress();
})();
