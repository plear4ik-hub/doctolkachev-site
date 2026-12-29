{
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  /* ---- 1. Трекинг источника перехода для @psymozg_zapisbot ---- */
  function detectSource() {
    const clean = v => String(v || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 32);
    const params = new URLSearchParams(location.search);
    const rawParam = params.get("utm_source") || params.get("from") || params.get("src");
    let src = "";

    if (rawParam) {
      const p = clean(rawParam);
      if (/^(ig|insta|instagram)/.test(p)) src = "ig";
      else if (/^threads/.test(p)) src = "threads";
      else if (/^(tg|telegram|tme)/.test(p)) src = "tg";
      else if (/^(yt|youtube)/.test(p)) src = "yt";
      else if (/^(tt|tiktok)/.test(p)) src = "tt";
      else if (/^(ya|yandex)/.test(p)) src = "yandex";
      else if (/^google/.test(p)) src = "google";
      else if (/^fomin/.test(p)) src = "fomin";
      else src = p;
    } else if (document.referrer) {
      try {
        const host = new URL(document.referrer).hostname.toLowerCase();
        if (host.includes("instagram.com")) src = "ig";
        else if (host.includes("threads.net")) src = "threads";
        else if (host.includes("t.me") || host.includes("telegram.")) src = "tg";
        else if (host.includes("youtube.com") || host.includes("youtu.be")) src = "yt";
        else if (host.includes("tiktok.com")) src = "tt";
        else if (host.includes("yandex.") || host.includes("ya.ru")) src = "yandex";
        else if (host.includes("google.")) src = "google";
        else if (host.includes("fomin-clinic.ru")) src = "fomin";
        else if (host && host !== location.hostname) src = clean(host.replace(/^www\./, "").split(".")[0]);
      } catch {}
    }

    try {
      if (src) sessionStorage.setItem("site_src", src);
      else src = sessionStorage.getItem("site_src") || "";
    } catch {}

    return src;
  }

  const trafficSrc = detectSource();
  const botPayload = trafficSrc ? `site_${trafficSrc}` : "site";
  const botUrl = `https://t.me/psymozg_zapisbot?start=${encodeURIComponent(botPayload)}`;
  $$("a.js-bot").forEach(a => { a.href = botUrl; });
  const maxBotUrl = `https://max.ru/se1000023290_bot?start=${encodeURIComponent(botPayload)}`;
  $$("a.js-max-bot").forEach(a => { a.href = maxBotUrl; });

  /* ---- 2. Лёгкий параллакс портрета на первом экране ---- */
  const hero = $("#nachalo");
  const picFrame = $(".pic-frame");
  const picOrb = $(".pic-orb");
  const rm = matchMedia("(prefers-reduced-motion:reduce)");
  if (hero && picFrame && picOrb && matchMedia("(hover:hover)").matches && !rm.matches) {
    hero.addEventListener("pointermove", e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      picFrame.style.transform = `translate3d(${(x * 10).toFixed(1)}px, ${(y * 8).toFixed(1)}px, 0)`;
      picOrb.style.transform = `translate3d(${(-x * 16).toFixed(1)}px, ${(-y * 12).toFixed(1)}px, 0)`;
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
      picFrame.style.transform = "";
      picOrb.style.transform = "";
    });
  }

  /* ---- 3. Скролл-история с дорисовыванием деталей ---- */
  const st = $("#istoriya");
  const scs = $$(".sc");
  const svgs = scs.map(s => s.firstElementChild);
  const btn = $("#calm");
  const dots = $(".dots");
  const N = scs.length;
  const bar = $(".top");
  const stg = $(".stage");
  const ctl = $(".ctl");
  const caps = scs.map(s => s.querySelector("figcaption"));
  let HD = 60;

  dots.innerHTML = scs.map(() => "<i></i>").join("");
  const ds = $$(".dots i");

  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ez = v => v * v * (3 - 2 * v);
  const seg = (p, a, b) => ez(cl((p - a) / (b - a)));

  // Подготовка линий с классом .draw-line (включая сквозную золотую нить .gold-thread)
  const drawLines = svgs.map(svg => {
    const els = [...svg.querySelectorAll(".draw-line")];
    return els.map(el => {
      let len = 160;
      try { len = Math.ceil(el.getTotalLength()); } catch {}
      el.dataset.len = String(len);
      el.style.strokeDasharray = `${len} ${len + 24}`;
      return el;
    });
  });

  function updateDraw(i, p) {
    const v = seg(p, 0.02, 0.72);
    drawLines[i].forEach(el => {
      const len = Number(el.dataset.len || 160);
      el.style.strokeDashoffset = (len * (1 - v)).toFixed(1);
    });
  }

  /* точка, в которую улетает камера: x%, y%, во сколько раз */
  const out = [[28, 30, 5], [50, 50, 2.4], [55, 36, 2.6], [52, 52, 2], [50, 44.6, 3.6], [50, 60, 2.2], [51.5, 37, 2], [50, 48.8, 0.5], [50, 50, 1]];
  const q = (i, s) => svgs[i].querySelector(s);
  const qa = (i, s) => [...svgs[i].querySelectorAll(s)];

  const T = {
    amp: q(1, ".amp"),
    halo: q(1, ".halo"),
    tk: qa(1, ".tk"),
    road: q(1, ".road"),
    ecg: q(1, ".ecg"),
    rock: q(2, ".rock"),
    hh: q(2, ".hh"),
    mh: q(2, ".mh"),
    tn: q(2, ".tn"),
    shade: q(2, ".shade"),
    nt: qa(3, ".nt"),
    leaf: q(4, ".leaf"),
    spill: q(4, ".spill"),
    on: qa(5, ".on"),
    fold: q(6, ".fold"),
    man: q(6, ".man"),
    dr: q(6, ".dr"),
    pt: qa(7, ".pt"),
    th: qa(7, ".th"),
    pf: qa(7, ".pf"),
    ic: qa(7, ".ic"),
    ctr: q(7, ".ctr")
  };

  const act = [
    p => { updateDraw(0, p); },
    p => {
      updateDraw(1, p);
      const k = cl(p / 0.8) * 4.2, f = Math.min(k, 4) % 1, u = k >= 4 ? 0 : Math.sin(f * Math.PI);
      if (T.amp) T.amp.setAttribute("transform", `translate(0 ${-150 * u})`);
      if (T.halo) {
        T.halo.setAttribute("opacity", (u * 0.55).toFixed(2));
        T.halo.setAttribute("cy", 446 - 150 * u + 20);
      }
      T.tk.forEach((e, i) => e.style.opacity = p * 0.95 > 0.08 + Math.sqrt(i / 11) * 0.62 ? 1 : 0);
      if (T.road) T.road.setAttribute("transform", `translate(${-p * 380} 0)`);
      if (T.ecg) T.ecg.setAttribute("transform", `translate(${-(p * 4 % 1) * 100} 0)`);
    },
    p => {
      updateDraw(2, p);
      const v = cl(p);
      if (T.rock) T.rock.setAttribute("transform", `translate(0 ${-60 + v * 150}) rotate(${Math.sin(v * 11) * 5} 420 -300)`);
      if (T.mh) T.mh.setAttribute("transform", `rotate(${v * 1260} 626 196)`);
      if (T.hh) T.hh.setAttribute("transform", `rotate(${40 + v * 105} 626 196)`);
      if (T.tn) T.tn.setAttribute("opacity", (0.55 + 0.45 * Math.sin(v * 34)).toFixed(2));
      if (T.shade) T.shade.setAttribute("opacity", (0.35 + 0.6 * v).toFixed(2));
    },
    p => {
      updateDraw(3, p);
      T.nt.forEach((e, i) => e.style.opacity = seg(p, 0.02 + (i % 9) / 9 * 0.6, 0.1 + (i % 9) / 9 * 0.6) * (1 - seg(p, 0.7, 0.8)));
    },
    p => {
      updateDraw(4, p);
      const o = seg(p, 0.45, 0.78);
      if (T.leaf) T.leaf.setAttribute("transform", `translate(352 0) scale(${1 - 0.86 * o} 1) translate(-352 0)`);
      if (T.spill) T.spill.setAttribute("opacity", (o * 0.6).toFixed(2));
    },
    p => {
      updateDraw(5, p);
      const o = seg(p, 0.22, 0.5);
      T.on.forEach(e => e.style.opacity = o);
    },
    p => {
      updateDraw(6, p);
      const a = seg(p, 0.12, 0.34), b = seg(p, 0.3, 0.6);
      if (T.fold) {
        T.fold.setAttribute("transform", `translate(0 ${-70 * a})`);
        T.fold.style.opacity = 1 - b;
      }
      if (T.man) {
        T.man.style.opacity = b;
        T.man.setAttribute("transform", `translate(${380 * (1 - (0.3 + 0.7 * b))} ${420 * (1 - (0.3 + 0.7 * b))}) scale(${0.3 + 0.7 * b})`);
      }
      if (T.dr) T.dr.setAttribute("transform", `translate(${66 * (1 - b)} 0)`);
    },
    p => {
      updateDraw(7, p);
      if (T.ctr) T.ctr.style.opacity = seg(p, 0, 0.08);
      const d = cl((p + 0.05) / 0.55) * 5;
      T.th.forEach((e, i) => {
        const v = cl(d - i);
        e.style.strokeDasharray = "100 120";
        e.style.strokeDashoffset = 100 * (1 - v);
        if (T.pf[i]) T.pf[i].style.opacity = seg(v, 0.5, 1);
        if (T.ic[i]) T.ic[i].style.opacity = seg(v, 0.7, 1);
      });
      const o = seg(p, 0.62, 0.84);
      if (T.pt[0]) {
        T.pt[0].setAttribute("transform", `translate(${70 * o} ${-46 * o}) rotate(${26 * o} 380 420)`);
        T.pt[0].style.opacity = 1 - 0.45 * o;
      }
      if (o > 0 && T.th[0]) T.th[0].style.strokeDashoffset = 34 * o;
    },
    p => { updateDraw(8, p); }
  ];

  let live = false, want = true, tick = 0, last = -1;

  function draw() {
    tick = 0;
    if (!live) return;
    const r = st.getBoundingClientRect();
    const h = innerHeight - HD;
    const t = cl((HD - r.top) / (r.height - h)) * (N - 0.12);
    const cur = cl(Math.floor(t + 0.1), 0, N - 1);

    svgs.forEach((s, i) => {
      const p = t - i;
      const vis = p > -0.2 && (p < 1 || i === N - 1);
      s.style.visibility = vis ? "visible" : "hidden";
      if (!vis) return;
      const e = i ? seg(p, -0.2, -0.02) : 1;
      const x = i === N - 1 ? 0 : cl((p - 0.8) / 0.2);
      const [ox, oy, z] = out[i];
      const zz = x ? Math.exp(Math.log(z) * x * x) : 1;
      const mv = i === 4 ? 1 + 0.75 * seg(p, 0, 0.8) : 1;
      s.style.transformOrigin = `${ox}% ${oy}%`;
      s.style.transform = `scale(${(i ? 0.9 + 0.1 * e : 1) * zz * mv})`;
      s.style.opacity = e * (i === N - 1 ? 1 : 1 - cl((p - 0.9) / 0.1));
      s.style.zIndex = i;
      act[i](cl(p, -0.2, 1));
    });

    if (cur !== last) {
      last = cur;
      scs.forEach((s, i) => s.classList.toggle("on", i === cur));
      ds.forEach((d, i) => d.classList.toggle("on", i === cur));
    }
  }

  function mode(on) {
    live = on;
    st.className = "story " + (on ? "live" : "calm");
    last = -1;
    btn.textContent = on ? "Без анимации" : "С анимацией";
    if (!on) {
      svgs.forEach(s => s.removeAttribute("style"));
      act.forEach((f, i) => f(i === 7 ? 0.6 : 0.75));
      if (T.amp) T.amp.setAttribute("transform", "translate(0 -96)");
    } else {
      draw();
    }
  }

  function fit() {
    const b = bar.querySelector("b");
    bar.classList.remove("tight");
    if (b.offsetHeight > 1.6 * parseFloat(getComputedStyle(b).lineHeight)) bar.classList.add("tight");
    HD = bar.offsetHeight;
    document.documentElement.style.setProperty("--hd", HD + "px");
    btn.hidden = false;
    ctl.classList.remove("nd");
    if (!want || rm.matches) return mode(false);
    st.className = "story live";
    if (ctl.lastElementChild.offsetTop > btn.offsetTop + 4) ctl.classList.add("nd");
    const H = stg.clientHeight;
    const m = Math.max(...caps.map(c => c.offsetHeight));
    const c = ctl.offsetHeight;
    let ok;
    if (innerWidth <= 760) {
      const pic = Math.floor(Math.min(H * 0.6, H - m - c - 42));
      ok = pic >= Math.max(190, H * 0.33);
      st.style.setProperty("--cut", Math.max(pic, 0) + "px");
    } else {
      ok = m <= H - 2 * (c + 34);
    }
    ok = ok && caps.every(c => c.scrollWidth <= c.clientWidth + 1);
    btn.hidden = !ok;
    mode(ok);
  }

  try { want = localStorage.getItem("calm") !== "1"; } catch {}
  btn.addEventListener("click", () => {
    const i = Math.max(0, last);
    want = !live;
    try { localStorage.setItem("calm", want ? "0" : "1"); } catch {}
    fit();
    if (live) scrollTo({ top: st.offsetTop - HD + (st.offsetHeight - innerHeight + HD) * 0.02, behavior: "instant" });
    else scs[i].scrollIntoView({ block: "center", behavior: "instant" });
  });

  let W = innerWidth, V = innerHeight;
  addEventListener("scroll", () => { if (!tick) tick = requestAnimationFrame(draw); }, { passive: true });
  addEventListener("resize", () => {
    if (innerWidth !== W || Math.abs(innerHeight - V) > 120) { W = innerWidth; V = innerHeight; fit(); }
    else draw();
  });
  rm.addEventListener("change", fit);
  fit();

  const pr = document.createElement("span");
  pr.textContent = "Жщы";
  pr.setAttribute("aria-hidden", "true");
  pr.style.cssText = "position:absolute;display:block;left:0;top:0;visibility:hidden;font:700 17px Mont";
  bar.append(pr);
  let ps = pr.offsetWidth;
  new ResizeObserver(() => { if (pr.offsetWidth !== ps) { ps = pr.offsetWidth; fit(); } }).observe(pr);

  /* ---- 4. Интерактивные порочные круги ---- */
  const C = {
    trevoga: [
      ["Страшно, что случится плохое", "Проверяю ещё раз", "Отпускает ненадолго", "Снова страшно"],
      "Отложить проверку и увидеть, что тревога спадает и без неё.",
      "Хорошо помогает психотерапия. Когда тревога сильная, на очном приёме обсуждают и лекарства."
    ],
    depressiya: [
      ["Нет сил, ничего не хочется", "Ругаю себя: соберись", "Делаю ещё меньше", "Кажется, что я безнадёжный"],
      "Заметить, как вы себя подгоняете. И начать с очень маленького дела, не дожидаясь желания.",
      "Помогает психотерапия. При выраженной депрессии на очном приёме часто подключают и лекарства."
    ],
    ras: [
      ["Весь день стараюсь выглядеть обычно", "К вечеру сил нет", "Срываюсь или пропадаю", "Решаю стараться ещё сильнее"],
      "Вести дневник сил: что их забирает, а что возвращает. И искать места и договорённости, где можно не притворяться.",
      "Это особенность работы мозга, её не лечат. Работаем через дневники и круги, которые наросли сверху."
    ],
    rdvg: [
      ["Дело большое, непонятно, с чего начать", "Откладываю, и сразу легче", "Сроки горят", "Думаю, что я ленивый"],
      "Вынести время и память наружу: таймер, список на виду, первый шаг на пять минут.",
      "Терапия помогает искать рабочие внешние опоры и замечать порочные круги. Если нужны лекарства, это обсуждают на очном приёме."
    ],
    okr: [
      ["Пришла пугающая мысль", "Делаю ритуал", "Становится легче", "Мысль кажется ещё важнее"],
      "Остаться с мыслью и не делать ритуал. Начинаем с самого простого.",
      "Основа терапии здесь — экспозиция без ритуала. Иногда на очном приёме добавляют лекарства."
    ],
    panika: [
      ["Забилось сердце", "Кажется, что я умираю", "От страха сердце бьётся сильнее", "Избегаю мест, где это было"],
      "Дать приступу пройти и увидеть, что он заканчивается сам.",
      "Хорошо помогает психотерапия."
    ],
    br: [
      ["Сплю мало, сил много", "Берусь за всё сразу", "Спад и стыд за сделанное", "Навёрстываю и снова не сплю"],
      "Беречь сон и режим. И знать свои первые признаки подъёма.",
      "Здесь первичны лекарства (на очном приёме у врача). Терапия идёт вместе с ними и помогает дольше удерживать стабильность."
    ],
    rl: [
      ["Кажется, что меня бросят", "Проверяю, требую или отталкиваю", "Человек отдаляется", "Убеждаюсь, что никому не нужен"],
      "Остановиться, проверить факты и сказать о своём страхе прямо.",
      "Это пример для пограничного расстройства. Основа здесь — длительная психотерапия."
    ],
    ptsr: [
      ["Что-то напомнило о прошлом", "Будто всё происходит снова", "Избегаю мест, людей, разговоров", "Прошлое не отпускает"],
      "Возвращаться к воспоминанию в своём темпе, когда уже есть опора.",
      "Основа здесь — терапия, направленная на травму."
    ]
  };

  const ring = $("#ring"), cut = $("#cut"), how = $("#how"), tb = $$(".tabs button"), base = $("#base");
  let k = "trevoga";
  const open = o => {
    ring.classList.toggle("cut", o);
    how.textContent = o ? C[k][1] : "";
    cut.textContent = o ? "Замкнуть обратно" : "Разомкнуть круг";
  };

  tb.forEach(b => b.addEventListener("click", () => {
    k = b.id.slice(2);
    tb.forEach(x => x.setAttribute("aria-pressed", x === b));
    $("#steps").innerHTML = C[k][0].map(s => `<li>${s}</li>`).join("");
    arrows();
    base.textContent = C[k][2];
    open(false);
  }));
  cut.addEventListener("click", () => open(!ring.classList.contains("cut")));

  const arr = $("#arr"), ol = $("#steps");
  function arrows() {
    const R = ring.getBoundingClientRect();
    if (!R.width) return;
    const b = [...ol.children].map(e => {
      const r = e.getBoundingClientRect();
      return {
        l: r.left - R.left, r: r.right - R.left,
        t: r.top - R.top, b: r.bottom - R.top,
        x: (r.left + r.right) / 2 - R.left, y: (r.top + r.bottom) / 2 - R.top
      };
    });
    const [a, c, d, e] = b;
    const w = Math.max(4.5, R.width * 0.0125), h = w * 2.9, n = v => v.toFixed(1);
    const cx = (p, q) => (p + q) / 2;
    const segSvg = (x1, y1, qx, qy, x2, y2, cls = "") => {
      const L = Math.hypot(x2 - qx, y2 - qy) || 1;
      const ux = (x2 - qx) / L, uy = (y2 - qy) / L;
      const bx = x2 - ux * h, by = y2 - uy * h;
      return `<g class="${cls}"><path class="arc" stroke-width="${n(w)}" d="M${n(x1)} ${n(y1)}Q${n(qx)} ${n(qy)} ${n(bx)} ${n(by)}"/><path class="hd" d="M${n(x2)} ${n(y2)}L${n(bx - uy * h * 0.62)} ${n(by + ux * h * 0.62)}L${n(bx + uy * h * 0.62)} ${n(by - ux * h * 0.62)}Z"/></g>`;
    };
    const X = cx(a.r, R.width) + 4, Y = cx(0, a.l) - 4, g = 7;
    arr.setAttribute("viewBox", `0 0 ${n(R.width)} ${n(R.height)}`);
    arr.innerHTML =
      segSvg(a.r + g + 2, a.y, X, a.y, X, c.t - g) +
      segSvg(X, c.b + g + 2, X, d.y, d.r + g, d.y) +
      segSvg(d.l - g - 2, d.y, Y, d.y, Y, e.b + g) +
      segSvg(Y, e.t - g - 2, Y, a.y, a.l - g, a.y, "x");
  }
  new ResizeObserver(arrows).observe(ol);
  arrows();
}
