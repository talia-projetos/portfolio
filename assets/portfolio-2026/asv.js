"use strict";
(() => {
  const $ = (id) => document.getElementById(id),
    svg = $("gis-map"),
    ns = "http://www.w3.org/2000/svg",
    tip = $("maptip"),
    box = $("map-canvas");
  const P = {
    property: [
      [166, 173], [316, 136], [398, 158], [423, 110],
      [567, 80], [612, 128], [696, 104], [699, 155],
      [855, 174], [870, 292], [833, 307], [847, 448],
      [822, 456], [801, 454], [779, 461], [748, 476],
      [703, 492], [651, 529], [597, 557], [555, 569],
      [510, 573], [464, 569], [404, 554], [356, 541],
      [312, 535], [278, 536], [230, 546], [212, 415],
      [180, 423], [202, 294], [160, 276],
    ],
    asv: [
      [300, 192],
      [565, 168],
      [650, 225],
      [621, 455],
      [350, 482],
      [268, 390],
    ],
    cleared: [
      [405, 246],
      [716, 226],
      [785, 395],
      [694, 440],
      [458, 421],
    ],
  };
  const area = (p) =>
    Math.abs(
      p.reduce((s, a, i) => {
        const b = p[(i + 1) % p.length];
        return s + a[0] * b[1] - b[0] * a[1];
      }, 0),
    ) / 2;
  const cross = (a, b, p) =>
    (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  function clip(poly, a, b, inside) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const u = poly[i],
        v = poly[(i + 1) % poly.length],
        du = cross(a, b, u),
        dv = cross(a, b, v),
        ui = inside ? du >= 0 : du <= 0,
        vi = inside ? dv >= 0 : dv <= 0;
      if (ui) out.push(u);
      if (ui !== vi) {
        const t = du / (du - dv);
        out.push([u[0] + t * (v[0] - u[0]), u[1] + t * (v[1] - u[1])]);
      }
    }
    return out;
  }
  let mode = "inspect",
    view = { x: 0, y: 0, w: 1000, h: 680 },
    drag = null;
  function point(e) {
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }
  function apply() {
    $("scale").style.width = 10000 / view.w + "%";
    svg.setAttribute("viewBox", [view.x, view.y, view.w, view.h].join(" "));
  }
  function tooltip(e, k) {
    if (mode !== "inspect" || e.pointerType === "touch") return;
    const f = F[k];
    tip.replaceChildren();
    const t = document.createElement("strong"),
      s = document.createElement("span");
    t.textContent = f[0];
    s.textContent = ha(f[1]);
    tip.append(t, s);
    tip.hidden = false;
    const r = box.getBoundingClientRect();
    tip.style.left =
      Math.max(
        4,
        Math.min(e.clientX - r.left + 12, r.width - tip.offsetWidth - 6),
      ) + "px";
    tip.style.top =
      Math.max(
        4,
        Math.min(e.clientY - r.top + 12, r.height - tip.offsetHeight - 6),
      ) + "px";
  }
  function polygon(poly, k) {
    const f = F[k],
      p = document.createElementNS(ns, "polygon");
    p.setAttribute("points", poly.map((a) => a.join(",")).join(" "));
    p.setAttribute("fill", f[4]);
    p.setAttribute("stroke", f[5]);
    p.setAttribute("fill-opacity", f[6]);
    p.dataset.feature = k;
    p.setAttribute("tabindex", "0");
    p.setAttribute("role", "button");
    p.setAttribute("aria-label", f[0] + ", " + ha(f[1]));
    p.addEventListener("pointermove", (e) => tooltip(e, k));
    p.addEventListener("pointerleave", () => (tip.hidden = true));
    p.addEventListener("click", () => {
      if (mode === "inspect") identify(k);
    });
    p.addEventListener("focus", () => {
      if (mode === "inspect") identify(k);
    });
    p.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        identify(k);
      }
    });
    $("layer-" + k).append(p);
    if (k === "property") {
      // Marcos ilustrativos apenas nas mudanças de direção das divisas secas.
      for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 26, 27, 28, 29, 30]) {
        const pin = document.createElementNS(ns, "circle");
        const [cx, cy] = poly[i];
        for (const [name, value] of Object.entries({
          cx, cy, r: 4, fill: "#163b35", stroke: f[5], "stroke-width": 2,
          "pointer-events": "none", "aria-hidden": "true",
        })) pin.setAttribute(name, value);
        $("layer-property").append(pin);
      }
    }
    if (k === "outside") {
      const hatch = p.cloneNode();
      ["tabindex", "role", "aria-label", "data-feature"].forEach((a) =>
        hatch.removeAttribute(a),
      );
      hatch.setAttribute("fill", "url(#hatch)");
      hatch.setAttribute("stroke", "none");
      hatch.setAttribute("pointer-events", "none");
      $("layer-" + k).append(hatch);
    }
  }
  function setMode(m) {
    mode = m;
    svg.classList.toggle("pan-mode", m === "pan");
    $("inspect").setAttribute("aria-pressed", String(m === "inspect"));
    $("move").setAttribute("aria-pressed", String(m === "pan"));
    tip.hidden = true;
  }
  function changeZoom(f) {
    const w = Math.min(1000, Math.max(250, view.w * f)),
      h = w * 0.68;
    view.x += (view.w - w) / 2;
    view.y += (view.h - h) / 2;
    view.w = w;
    view.h = h;
    apply();
    tip.hidden = true;
  }
  $("inspect").onclick = () => setMode("inspect");
  $("move").onclick = () => setMode("pan");
  $("zoom-in").onclick = () => changeZoom(0.78);
  $("zoom-out").onclick = () => changeZoom(1 / 0.78);
  $("reset").onclick = () => {
    view = { x: 0, y: 0, w: 1000, h: 680 };
    apply();
    tip.hidden = true;
  };
  svg.addEventListener("pointerdown", (e) => {
    if (mode !== "pan") return;
    drag = { p: point(e), x: view.x, y: view.y };
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove", (e) => {
    const p = point(e);
    $("coords").textContent =
      "X " + Math.round(p.x) + " m · Y " + Math.round(680 - p.y) + " m";
    if (drag) {
      view.x = Math.min(
        1000 - view.w + 160,
        Math.max(-160, drag.x + drag.p.x - p.x),
      );
      view.y = Math.min(
        680 - view.h + 110,
        Math.max(-110, drag.y + drag.p.y - p.y),
      );
      apply();
      drag = { p: point(e), x: view.x, y: view.y };
    }
  });
  svg.addEventListener("pointerup", () => (drag = null));
  svg.addEventListener("pointercancel", () => (drag = null));

  const ha = (v) =>
    (v / 10000).toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " ha";
  let F, ratio, selected;
  function calculate() {
    const shift = Number($("boundary").value);
    P.asv[2][0] = 650 + shift;
    P.asv[3][0] = 621 + shift;
    let rem = P.cleared,
      ext = [];
    for (let i = 0; i < P.asv.length; i++) {
      const a = P.asv[i],
        b = P.asv[(i + 1) % P.asv.length],
        o = clip(rem, a, b, false);
      if (o.length >= 3 && area(o) > 1e-8) ext.push(o);
      rem = clip(rem, a, b, true);
    }
    const outside = ext.reduce((s, p) => s + area(p), 0);
    F = {
      property: [
        "Imóvel",
        area(P.property),
        "Limite cadastral",
        "O limite acompanha a estrada a noroeste e a curva do curso d’água ao sul.",
        "#faf7dc",
        "#fffbe1",
        0.05,
      ],
      asv: [
        "Área da ASV",
        area(P.asv),
        "Autorização",
        "O contorno verde delimita o polígono autorizado.",
        "#51ce98",
        "#94ffbc",
        0.3,
      ],
      cleared: [
        "Alteração",
        area(P.cleared),
        "Cobertura vegetal",
        "Inclui as parcelas dentro e fora do limite.",
        "#efbc3e",
        "#ffdd81",
        0.46,
      ],
      intersection: [
        "Dentro da ASV",
        area(rem),
        "Interseção",
        "Parcela comum à alteração e à ASV.",
        "#89e9bd",
        "#defbea",
        0.76,
      ],
      outside: [
        "Fora da ASV",
        outside,
        "Diferença espacial",
        outside
          ? "A hachura marca a parcela externa."
          : "Toda a alteração está dentro do limite.",
        "#df5438",
        "#ffad8a",
        0.76,
      ],
    };
    for (const key in F) $("layer-" + key).replaceChildren();
    for (const k of ["property", "asv", "cleared"]) polygon(P[k], k);
    if (rem.length >= 3) polygon(rem, "intersection");
    ext.forEach((poly) => polygon(poly, "outside"));
    ratio = (outside / area(P.cleared)) * 100;
    $("stat-ratio").textContent =
      ratio.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
    $("ratio-bar").style.width = ratio + "%";
    for (const k of ["asv", "cleared", "outside", "intersection"])
      $(k === "intersection" ? "stat-inside" : "stat-" + k).textContent = ha(
        F[k][1],
      );
    $("offset").textContent = (shift > 0 ? "+" : "") + shift + " m";
    $("restore").disabled = shift === 0;
    $("boundary").setAttribute(
      "aria-valuetext",
      $("offset").textContent + " · " + ha(outside) + " fora da ASV",
    );
  }
  const checks = [...document.querySelectorAll("[data-layer]")],
    views = [...document.querySelectorAll("[data-lab-view]")],
    steps = [...document.querySelectorAll("[data-tour-step]")];
  const play = $("tour-play");
  const all = checks.map((c) => c.dataset.layer);
  const presets = {
    all,
    compare: ["base", "asv", "cleared"],
    outside: ["base", "asv", "outside"],
  };
  const stages = [
    [
      "Delimitar o imóvel",
      "O perímetro claro define o recorte da análise.",
      ["base", "property"],
      "property",
    ],
    [
      "Localizar a autorização",
      "O contorno verde mostra onde a supressão foi autorizada na simulação.",
      ["base", "property", "asv"],
      "asv",
    ],
    [
      "Mapear a alteração",
      "O amarelo delimita a alteração observada na cobertura vegetal.",
      ["base", "property", "asv", "cleared"],
      "cleared",
    ],
    [
      "Calcular a interseção",
      "A parcela em verde claro pertence aos dois polígonos.",
      ["base", "property", "asv", "cleared", "intersection"],
      "intersection",
    ],
    ["Conferir o resultado", "", all, "outside"],
  ];
  let current = -1,
    timer = null;
  function identify(k) {
    selected = k;
    const f = F[k];
    $("feature-layer").textContent = f ? f[2] : "Identificar";
    $("feature-name").textContent = f ? f[0] : "Nenhuma feição visível";
    $("feature-area").textContent = f ? ha(f[1]) : "";
    $("feature-status").textContent = f ? f[3] : "Ative uma camada vetorial.";
    svg
      .querySelectorAll("[data-feature]")
      .forEach((el) =>
        el.classList.toggle("selected", el.dataset.feature === k),
      );
  }
  function display(keys, feature, preset) {
    tip.hidden = true;
    for (const c of checks) c.checked = keys.includes(c.dataset.layer);
    for (const key of [...all, "intersection"])
      $("layer-" + key).style.display = keys.includes(key) ? "" : "none";
    views.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.labView === preset)),
    );
    identify(
      keys.includes(feature)
        ? feature
        : keys.filter((k) => k !== "base").at(-1),
    );
  }
  function label() {
    play.dataset.icon =
      timer !== null ? "pause" : current === 4 ? "replay" : "play";
    const t =
      timer !== null
        ? "Pausar"
        : current === 4
          ? "Repetir análise"
          : current < 0
            ? "Iniciar análise"
            : "Continuar";
    $("tour-play-label").textContent = t;
    play.setAttribute("aria-label", t);
  }
  let autoStart;
  function stop() {
    autoStart?.disconnect();
    autoStart = null;
    clearTimeout(timer);
    timer = null;
    label();
  }
  function step(n) {
    current = n;
    steps.forEach((b, i) => {
      if (i === n) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    const [title, desc, keys, feature] = stages[n] || [
      "Análise de sobreposição",
      "Explore o mapa ou acompanhe o cálculo em cinco etapas.",
    ];
    $("tour-title").textContent = title;
    $("tour-description").textContent =
      n === 4
        ? ha(F.outside[1]) +
          " fora do limite, de um total de " +
          ha(F.cleared[1]) +
          " de alteração."
        : desc;
    if (keys) display(keys, feature, n === 4 ? "all" : null);
    label();
  }
  function advance() {
    step(current + 1);
    timer = current === 4 ? null : setTimeout(advance, 3400);
    label();
  }
  play.onclick = () => {
    autoStart?.disconnect();
    autoStart = null;
    if (timer !== null) {
      stop();
      return;
    }
    if (current === 4 || current < 0) {
      current = -1;
      $("reset").click();
      setMode("inspect");
    }
    advance();
  };
  steps.forEach(
    (b, i) =>
      (b.onclick = () => {
        stop();
        step(i);
      }),
  );
  views.forEach(
    (b) =>
      (b.onclick = () => {
        stop();
        step(-1);
        const v = b.dataset.labView;
        display(presets[v], v === "compare" ? "cleared" : "outside", v);
      }),
  );
  checks.forEach(
    (c) =>
      (c.onchange = () => {
        stop();
        step(-1);
        display(
          checks.filter((x) => x.checked).map((x) => x.dataset.layer),
          c.checked && c.dataset.layer !== "base" ? c.dataset.layer : selected,
        );
      }),
  );
  function simulate() {
    stop();
    calculate();
    step(4);
  }
  $("boundary").oninput = simulate;
  $("restore").onclick = () => {
    $("boundary").value = 0;
    simulate();
  };
  svg.addEventListener("pointerdown", stop);
  svg.addEventListener("pointerleave", () => {
    $("coords").textContent = "X — · Y —";
  });
  for (const btn of document.querySelectorAll(".asv .tools button"))
    btn.addEventListener("click", stop);
  calculate();
  display(all, "outside", "all");
  label();

  // Só a primeira entrada no laboratório pode iniciar a sequência.
  if ("IntersectionObserver" in window &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    autoStart = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.5 || current !== -1 || autoStart === null) return;
      autoStart.disconnect();
      autoStart = null;
      advance();
    }, {threshold: 0.5});
    autoStart.observe(play.closest(".walk"));
  }
})();
