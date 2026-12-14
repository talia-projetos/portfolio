(() => {
  const $ = (id) => document.getElementById(id);
  const route = $("arena-route"),
    robot = $("arena-robot");
  let
    length = route.getTotalLength();
  const list = $("commands"),
    play = $("arena-play"),
    speed = $("arena-speed");
  const trail = route.cloneNode(false);
  trail.id = "arena-trail";
  trail.setAttribute("stroke", "#9cf9d3");
  trail.setAttribute("stroke-width", "3.5");
  trail.setAttribute("opacity", "1");
  trail.setAttribute("stroke-dasharray", String(length));
  trail.setAttribute("stroke-dashoffset", String(length));
  route.after(trail);
  let steps = [
    [
      "Seguir a linha",
      "Linha detectada",
      "Livre",
      "O robô segue a trilha até a aproximação do obstáculo.",
    ],
    [
      "Detectar obstáculo",
      "Linha detectada",
      "Obstáculo",
      "O sensor de distância identifica o bloqueio.",
    ],
    [
      "Contornar obstáculo",
      "Fora da linha",
      "Desvio",
      "O robô desvia pelo caminho superior.",
    ],
    [
      "Retomar a linha",
      "Linha detectada",
      "Livre",
      "O robô volta à linha e segue até a chegada.",
    ],
  ];
  let hints = [
    "O robô ainda está na partida. Qual comando o faz avançar pela trilha?",
    "Há algo adiante. Use o sensor de distância antes de mudar de direção.",
    "A linha está bloqueada. Que movimento evita o obstáculo?",
    "O caminho está livre. Volte à trilha para chegar ao fim.",
  ];
  const symbols = [
    "M12 20V4M5 11l7-7 7 7",
    "M4 12h1m3-4q4 4 0 8m4-11q7 7 0 14M20 4v16",
    "M4 20v-6q0-3 3-3h10q3 0 3-3V4m-4 4 4-4 4 4",
    "M4 20V9q0-4 4-4h9m-4-4 4 4-4 4M20 13v7",
  ];
  const order = [0, 2, 1, 3];
  let distance = 0,
    state = "Pronto",
    frame,
    last,
    active = -1,
    drag;
  let boundaries;
  const measure = xs => xs.map((x) => {
    let lo = 0,
      hi = length;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (route.getPointAtLength(mid).x < x) lo = mid;
      else hi = mid;
    }
    return hi;
  });
  const cargo = document.createElementNS("http://www.w3.org/2000/svg","rect");
  for(const [name,v] of Object.entries({x:-7,y:-7,width:14,height:14,rx:2,fill:"#ffc754",stroke:"#142b38"})) cargo.setAttribute(name,v);
  robot.append(cargo);
  const parcel = cargo.cloneNode();
  $("markers").append(parcel);
  const missions = [
    {steps,hints,order:[0,2,1,3],goal:"Leve o robô até a chegada sem atingir o obstáculo.",done:"O robô detectou o bloqueio, fez o desvio e reencontrou a linha."},
    {goal:"Leia a faixa azul, reduza a velocidade até a amarela e volte ao ritmo normal.",order:[2,0,3,1],
      steps:[["Seguir a trilha","Linha detectada"],["Ler azul","Azul"],["Reduzir ritmo","Entre faixas"],["Retomar ritmo","Amarelo"]],
      hints:["Primeiro saia da partida.","Qual cor aparece primeiro?","O azul inicia o trecho lento.","A faixa amarela encerra a redução."],
      done:"O robô respeitou o trecho de velocidade reduzida."},
    {goal:"Vá até a faixa azul, colete a carga, transporte até a amarela e entregue antes de seguir para a chegada.",order:[1,3,0,2],
      steps:[["Ir até o azul","Linha detectada"],["Coletar carga","Azul"],["Transportar","Entre faixas"],["Entregar carga","Amarelo"]],
      hints:["Localize o ponto de coleta.","O robô chegou ao pacote. O que falta fazer?","A carga precisa chegar à outra faixa.","Deixe o pacote na faixa amarela."],
      done:"Entrega concluída na faixa amarela. O robô voltou à trilha."}
  ];
  const original = route.getAttribute("d");
  const tabs = document.querySelectorAll(".missions button");
  let mission = 0;
  function choose(i) {
    mission = i;
    $("arena-svg").setAttribute("aria-label", missions[i].goal);
    const m = missions[i];
    steps = m.steps.map(([a,c,d="Livre",note=a])=>[a,c,d,note]);
    hints = m.hints;
    order.splice(0,4,...m.order);
    tabs.forEach((tab,j)=>tab.setAttribute("aria-pressed",String(i===j)));
    document.querySelector(".arena-top span").textContent="ROBÓTICA / DESAFIO 0"+(i+1);
    document.querySelector(".arena-intro").textContent=m.goal+" Ordene os comandos arrastando ou usando as setas.";
    $("blocker").setAttribute("visibility",i?"hidden":"visible");
    $("markers").setAttribute("visibility",i?"visible":"hidden");
    const path=i?original.replace(/H306.*H486/,"H486"):original;
    route.setAttribute("d",path);
    trail.setAttribute("d",path);
    length=route.getTotalLength();
    trail.setAttribute("stroke-dasharray",length);
    boundaries=measure(i?[288,298,408]:[288,306,447]);
    render();
    reset();
  }
  function draw() {
    parcel.setAttribute("visibility",mission===2 && (active<1 || active===3)?"visible":"hidden");
    parcel.setAttribute("transform",active===3?"translate(408 110)":"translate(288 110)");
    cargo.setAttribute("visibility",mission===2 && active>=1 && active<=2 && state!=="Revisar"?"visible":"hidden");
    const p = route.getPointAtLength(distance),
      q = route.getPointAtLength(Math.min(length, distance + 1)),
      r = route.getPointAtLength(Math.max(0, distance - 1));
    const angle = (Math.atan2(q.y - r.y, q.x - r.x) * 180) / Math.PI;
    robot.setAttribute(
      "transform",
      "translate(" + p.x + " " + p.y + ") rotate(" + angle + ")",
    );
    trail.setAttribute("stroke-dashoffset", String(length - distance));
    const pct = Math.floor((100 * distance) / length);
    $("arena-pct").textContent = pct + "%";
    $("arena-progress").style.width = pct + "%";
  }
  function status(s) {
    state = s;
    $("step-count").textContent =
      s === "Pronto"
        ? "4 comandos"
        : s === "Concluído"
          ? "4 de 4 concluídos"
          : "Passo " + Math.max(1, active + 1) + " de 4";
    $("arena-state").parentElement.dataset.state = s;
    const running = s === "Em movimento";
    $("arena-state").textContent = s;
    $("arena-play-label").textContent = running
      ? "Pausar"
      : s === "Pausado"
        ? "Continuar"
        : s === "Concluído"
          ? "Repetir programa"
          : "Executar programa";
    $("arena-play-icon").setAttribute(
      "d",
      running ? "M6 5h4v14H6zM14 5h4v14h-4z" : "M8 5l12 7-12 7Z",
    );
    list.parentElement.dataset.error = String(s === "Revisar");
  }
  function readings(action, color, sensor, note) {
    $("arena-color").dataset.alert = String(color !== "Linha detectada");
    $("arena-distance").dataset.alert = String(sensor !== "Livre");
    if (active >= 0)
      $("step-count").textContent =
        state === "Concluído"
          ? "4 de 4 concluídos"
          : "Passo " + Math.max(1, active + 1) + " de 4";
    $("arena-action").textContent = action;
    $("arena-color").textContent = color;
    $("arena-distance").textContent = sensor;
    $("arena-note").textContent = note;
    $("arena-beam").setAttribute(
      "fill",
      sensor === "Obstáculo" ? "#ffc58b" : "#8ce3c1",
    );
  }
  function reset() {
    cancelAnimationFrame(frame);
    last = 0;
    distance = 0;
    active = -1;
    draw();
    status("Pronto");
    readings(
      "Monte a sequência",
      "Linha detectada",
      "Livre",
      "Use as setas para ordenar os comandos. Depois, execute o programa.",
    );
    for (const row of list.children) {
      row.className = "";
      row.removeAttribute("aria-describedby");
      row.removeAttribute("aria-current");
      row.removeAttribute("aria-invalid");
    }
  }
  function move(from, to) {
    if (from === to || to < 0 || to >= order.length) return;
    order.splice(to, 0, order.splice(from, 1)[0]);
    reset();
    render();
    $("arena-action").textContent = "Sequência alterada";
    list.children[to].focus({ preventScroll: true });
    $("arena-note").textContent =
      steps[order[to]][0] +
      " na posição " +
      (to + 1) +
      ". Execute para testar.";
  }
  function render() {
    list.replaceChildren();
    order.forEach((id, i) => {
      const row = document.createElement("li");
      row.tabIndex = 0;
      row.draggable = true;
      row.dataset.id = id;
      row.innerHTML =
        "<small>0" +
        (i + 1) +
        '</small><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="' +
        symbols[id] +
        '"/></svg><span>' +
        steps[id][0] +
        "</span>";
      for (const delta of [-1, 1]) {
        const button = document.createElement("button");
        button.type = "button";
        button.disabled = i + delta < 0 || i + delta >= order.length;
        button.setAttribute(
          "aria-label",
          (delta < 0 ? "Subir " : "Descer ") + steps[id][0],
        );
        button.innerHTML =
          '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="' +
          (delta < 0 ? "M3 10l5-5 5 5" : "M3 6l5 5 5-5") +
          '"/></svg>';
        button.onclick = () => move(i, i + delta);
        row.append(button);
      }
      row.onkeydown = (e) => {
        if (["ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          move(i, i + (e.key === "ArrowUp" ? -1 : 1));
        }
      };
      row.ondragstart = (e) => {
        drag = i;
        e.dataTransfer.setData("text/plain", String(i));
      };
      row.ondragover = (e) => {
        if (drag != null) {
          e.preventDefault();
          row.classList.add("over");
        }
      };
      row.ondragleave = () => row.classList.remove("over");
      row.ondragend = () => {
        drag = null;
        for (const item of list.children) item.classList.remove("over");
      };
      row.ondrop = (e) => {
        e.preventDefault();
        row.classList.remove("over");
        if (drag != null) move(drag, i);
        drag = null;
      };
      list.append(row);
    });
  }
  function enter(i) {
    if (active === i) return true;
    active = i;
    [...list.children].forEach(
      (row, j) => (row.className = j < i ? "done" : j === i ? "current" : ""),
    );
    for (const row of list.children) row.removeAttribute("aria-current");
    list.children[i].setAttribute("aria-current", "step");
    if (order[i] !== i) {
      list.children[i].setAttribute("aria-invalid", "true");
      status("Revisar");
      list.children[i].setAttribute("aria-describedby", "arena-note");
      readings(
        "Revise o passo " + (i + 1),
        mission ? steps[i][1] : i === 3 ? "Fora da linha" : "Linha detectada",
        !mission && (i === 2 || i === 1) ? "Obstáculo" : "Livre",
        "“" + steps[order[i]][0] + "” veio antes da hora. " + hints[i],
      );
      return false;
    }
    readings(...steps[i]);
    return true;
  }
  function tick(t) {
    const dt = last ? Math.min(t - last, 80) : 0;
    last = t;
    const next = Math.min(
      length,
      distance +
        (dt * Number(speed.value) * length) / (active === 1 ? 49000 : mission && active === 2 ? 23500 : 11000),
    );
    const i = boundaries.filter((d) => next >= d).length;
    if (!enter(i)) {
      distance = boundaries[i - 1] || 0;
      draw();
      return;
    }
    distance = next;
    draw();
    if (distance === length) {
      status("Concluído");
      list.lastElementChild.className = "done";
      list.lastElementChild.removeAttribute("aria-current");
      readings(
        "Concluído",
        "Linha detectada",
        "Livre",
        missions[mission].done,
      );
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  play.onclick = () => {
    if (state === "Em movimento") {
      cancelAnimationFrame(frame);
      status("Pausado");
      return;
    }
    if (state !== "Pausado") reset();
    last = 0;
    status("Em movimento");
    frame = requestAnimationFrame(tick);
  };
  $("arena-reset").onclick = reset;
  tabs.forEach((tab,i)=>tab.onclick=()=>choose(i));
  choose(0);
})();
