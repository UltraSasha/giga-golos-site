// Демо в первом экране: зажали клавишу — фраза пишется «как сказана»,
// отпустили — правки подсвечиваются маркером и встают на место.
// Ведёт себя как сама программа: отпустили раньше, чем договорили, —
// плашка «Договаривайте…», фраза дописывается до конца.
(function () {
  "use strict";

  // [как сказано, как в тексте]; второе пропущено — слово не меняется.
  // Пустая строка — слово убирается, знак — приклеивается к предыдущему слову.
  var PHRASES = [
    [["э-э", ""], ["напиши", "Напиши"], ["Вите"], ["запятая", ","], ["что"], ["встреча"],
     ["переносится"], ["на"], ["пятницу"], ["запятая", ","], ["в"], ["три"], ["часа"], ["точка", "."]],
    [["залей", "Залей"], ["на"], ["гитхаб", "GitHub"], ["и"], ["проверь"], ["в"], ["винде", "Windows"]],
    [["м-м", ""], ["созвон", "Созвон"], ["завтра"], ["в"], ["десять"], ["точка", "."],
     ["новая строка", "\n"], ["не", "Не"], ["опаздывайте"], ["восклицательный знак", "!"]]
  ];
  var WORD_MS = 230;

  var key = document.getElementById("key");
  var doc = document.getElementById("doc");
  var pill = document.getElementById("pill");
  var label = document.getElementById("pill-label");
  if (!key || !doc || !pill) return;
  var bars = pill.querySelectorAll(".meter i");
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var phrase = 0, tokens = [], spans = [], shown = 0;
  var held = false, timers = [], wordTimer = null, meterTimer = null, auto = false;

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearAll() {
    timers.forEach(clearTimeout); timers = [];
    clearInterval(wordTimer); wordTimer = null;
    clearInterval(meterTimer); meterTimer = null;
  }

  function setState(state, text) {
    pill.setAttribute("data-state", state);
    label.textContent = text;
    var live = state === "listen" || state === "tail";
    if (live && !meterTimer && !calm) {
      meterTimer = setInterval(function () {
        for (var i = 0; i < bars.length; i++) {
          bars[i].style.height = (4 + Math.round(Math.random() * 12)) + "px";
        }
      }, 90);
    }
    if (!live) {
      clearInterval(meterTimer); meterTimer = null;
      for (var j = 0; j < bars.length; j++) bars[j].style.height = "";
    }
  }

  function isPunct(s) { return s === "," || s === "." || s === "!" || s === "?" || s === "\n"; }

  function start() {
    clearAll();
    tokens = PHRASES[phrase % PHRASES.length];
    phrase++;
    spans = []; shown = 0;
    doc.setAttribute("aria-busy", "true");
    doc.textContent = "";
    var caret = document.createElement("span");
    caret.className = "caret";
    doc.appendChild(caret);
    setState("listen", "Слушаю");
    wordTimer = setInterval(step, WORD_MS);
    step();
  }

  function step() {
    if (shown >= tokens.length) {
      clearInterval(wordTimer); wordTimer = null;
      if (!held) finish();
      return;
    }
    var span = document.createElement("span");
    span.className = "w raw";
    span.textContent = (shown ? " " : "") + tokens[shown][0];
    doc.insertBefore(span, doc.lastChild);
    spans.push(span);
    shown++;
  }

  function release() {
    if (!held) return;
    held = false;
    key.setAttribute("aria-pressed", "false");
    if (shown < tokens.length) {
      setState("tail", "Договаривайте…");   // фраза не закончена — дослушиваем
    } else {
      finish();
    }
  }

  function finish() {
    clearInterval(wordTimer); wordTimer = null;
    var caret = doc.querySelector(".caret");
    if (caret) caret.remove();
    setState("busy", "Распознаю");
    later(function () {
      setState("busy", "Причёсываю…");
      var delay = 0;
      tokens.forEach(function (t, i) {
        var span = spans[i];
        var out = t.length > 1 ? t[1] : null;
        span.classList.remove("raw");
        if (out === null) return;
        later(function () {
          if (out === "") {
            span.classList.add("gone");
            later(function () { span.remove(); tidyFirst(); }, 380);
          } else if (out === "\n") {
            span.textContent = "";
            span.appendChild(document.createElement("br"));
          } else {
            span.textContent = (isPunct(out) || i === 0 ? "" : " ") + out;
            span.classList.add("fix");
          }
        }, delay);
        delay += calm ? 0 : 140;
      });
      later(function () {
        setState("done", "Готово");
        doc.setAttribute("aria-busy", "false");
        later(function () {
          spans.forEach(function (s) { s.classList.remove("fix"); });
          setState("idle", "Готов");
        }, 1800);
      }, delay + 420);
    }, calm ? 0 : 520);
  }

  // Первое слово могло исчезнуть («э-э») — у нового первого не должно быть пробела в начале.
  function tidyFirst() {
    var first = doc.querySelector(".w");
    if (first && first.firstChild && first.firstChild.nodeType === 3) {
      first.firstChild.nodeValue = first.firstChild.nodeValue.replace(/^ /, "");
    }
  }

  function press() {
    if (held && !auto) return;
    auto = false;
    held = true;
    key.setAttribute("aria-pressed", "true");
    start();
  }

  key.addEventListener("pointerdown", function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    try { key.setPointerCapture(e.pointerId); } catch (_) { /* не важно */ }
    press();
  });
  key.addEventListener("pointerup", release);
  key.addEventListener("pointercancel", release);
  key.addEventListener("keydown", function (e) {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) press(); }
  });
  key.addEventListener("keyup", function (e) {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); release(); }
  });
  // Настоящий правый Ctrl тоже работает, где бы ни был фокус.
  document.addEventListener("keydown", function (e) {
    if (e.code === "ControlRight" && !e.repeat) press();
  });
  document.addEventListener("keyup", function (e) {
    if (e.code === "ControlRight") release();
  });
  key.setAttribute("aria-pressed", "false");

  // Один показ при загрузке: «зажали», договорили, отпустили.
  if (!calm) {
    later(function () {
      if (held) return;
      auto = true;
      held = true;
      key.setAttribute("aria-pressed", "true");
      start();
      later(function () { if (auto) release(); }, WORD_MS * (tokens.length + 1));
    }, 900);
  }
})();
