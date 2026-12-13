// Движение страницы. Каждое показывает то, что делает сама программа:
//  — пары «сказали / получилось»: сказанное зачёркивается, итог печатается с маркером;
//  — пять шагов: живая плашка проходит состояния, шаг подсвечивается;
//  — приватность: звуковая волна мечется внутри рамки компьютера и не выходит наружу.
// Всё стоит, пока не видно, и выключено при prefers-reduced-motion.
(function () {
  "use strict";
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !("IntersectionObserver" in window)) return;

  function watch(el, onShow, onHide, threshold) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { (e.isIntersecting ? onShow : (onHide || function () {}))(e.target); });
    }, { threshold: threshold || 0.35 }).observe(el);
  }

  // ── пары
  document.querySelectorAll(".morph").forEach(function (el) {
    var final = el.textContent.trim();
    var said = el.getAttribute("data-said") || "";
    var cancel = el.classList.contains("morph-cancel");
    // Для читалок экрана текст остаётся прежним, анимация — только для глаз.
    var sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = final;
    var live = document.createElement("span");
    live.setAttribute("aria-hidden", "true");
    el.textContent = "";
    el.appendChild(sr);
    el.appendChild(live);
    live.innerHTML = '<span class="m-said"></span>';
    live.firstChild.textContent = said;
    var done = false;

    watch(el, function () {
      if (done) return;
      done = true;
      var saidEl = live.firstChild;
      setTimeout(function () { saidEl.classList.add("strike"); }, 500);
      if (cancel) {
        setTimeout(function () {
          live.innerHTML = '<span class="m-out lit"></span>';
          live.firstChild.textContent = final;
          setTimeout(function () { live.firstChild.classList.add("unlit"); }, 1400);
        }, 1300);
        return;
      }
      setTimeout(function () {
        var chip = document.createElement("span");
        chip.className = "m-chip";
        chip.textContent = "Причёсываю…";
        live.insertBefore(chip, saidEl);
      }, 1000);
      setTimeout(function () {
        live.innerHTML = '<span class="m-out"></span><span class="m-caret"></span>';
        var out = live.firstChild, i = 0;
        var t = setInterval(function () {
          i++;
          out.textContent = final.slice(0, i);
          if (i >= final.length) {
            clearInterval(t);
            live.lastChild.remove();
            out.classList.add("lit");
            setTimeout(function () { out.classList.add("unlit"); }, 1500);
          }
        }, 24);
      }, 1700);
    }, null, 0.8);
  });

  // ── пять шагов
  var steps = document.getElementById("steps");
  var spill = document.getElementById("steps-pill");
  if (steps && spill) {
    var label = document.getElementById("steps-label");
    var fill = document.getElementById("steps-fill");
    var items = steps.querySelectorAll("li");
    var bars = spill.querySelectorAll(".meter i");
    var STATES = [["listen", "Слушаю"], ["tail", "Договаривайте…"], ["busy", "Распознаю"],
                  ["busy", "Причёсываю…"], ["done", "Готово"]];
    var idx = -1, stepTimer = null, meterTimer = null;
    var show = function (i) {
      idx = i;
      items.forEach(function (li, k) { li.classList.toggle("on", k === i); });
      spill.setAttribute("data-state", STATES[i][0]);
      label.textContent = STATES[i][1];
      fill.style.width = ((i + 1) / STATES.length * 100) + "%";
    };
    watch(steps.parentNode, function () {
      if (stepTimer) return;
      steps.classList.add("live");
      show(0);
      stepTimer = setInterval(function () { show((idx + 1) % STATES.length); }, 1700);
      meterTimer = setInterval(function () {
        var st = spill.getAttribute("data-state");
        var on = st === "listen" || st === "tail";
        for (var k = 0; k < bars.length; k++) {
          bars[k].style.height = on ? (4 + Math.round(Math.random() * 12)) + "px" : "";
        }
      }, 90);
    }, function () {
      clearInterval(stepTimer); clearInterval(meterTimer);
      stepTimer = meterTimer = null;
    }, 0.25);
  }

  // ── волна в рамке
  var box = document.querySelector(".box");
  var wave = document.getElementById("wave");
  if (box && wave) {
    var N = 14;
    for (var b = 0; b < N; b++) wave.appendChild(document.createElement("i"));
    var wbars = wave.querySelectorAll("i");
    var x = 20, y = 18, vx = 1.6, vy = 1.1, raf = null, tick = 0;
    var frame = function () {
      var W = box.clientWidth - wave.offsetWidth, H = box.clientHeight - wave.offsetHeight;
      x += vx; y += vy;
      if (x < 0) { x = 0; vx = -vx; } else if (x > W) { x = W; vx = -vx; }   // отскок от края
      if (y < 0) { y = 0; vy = -vy; } else if (y > H) { y = H; vy = -vy; }
      wave.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      if (++tick % 6 === 0) {
        for (var k = 0; k < wbars.length; k++) {
          var mid = 1 - Math.abs(k - (N - 1) / 2) / N;      // в середине волны выше
          wbars[k].style.height = Math.round(6 + Math.random() * 40 * mid) + "px";
        }
      }
      raf = requestAnimationFrame(frame);
    };
    watch(box, function () { if (!raf) raf = requestAnimationFrame(frame); },
          function () { cancelAnimationFrame(raf); raf = null; }, 0.1);
  }
})();
