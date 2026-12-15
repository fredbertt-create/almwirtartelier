/* Almwirt Artelier – progressive enhancement (CSP-sicher: keine Inline-Skripte, keine externen Aufrufe, kein Tracking). */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  /* ---- Mobile-Navigation ---- */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("hauptnavigation");
    if (!toggle || !nav) return;
    function setzen(offen) {
      toggle.setAttribute("aria-expanded", String(offen));
      nav.classList.toggle("offen", offen);
    }
    toggle.addEventListener("click", function () {
      setzen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setzen(false);
    });
    document.addEventListener("click", function (e) {   // Klick außerhalb schließt das Menü
      if (!nav.contains(e.target) && !toggle.contains(e.target)) setzen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setzen(false); toggle.focus(); }
    });
  }

  /* ---- Anfrage-Formular (nur auf anfrage.html) ----
     ERWEITERUNG: Tally / eigener Endpunkt – siehe docs/ERWEITERUNG.md.
     Aktueller Modus (data-modus="mailto"): validieren, dann eine vorbereitete E-Mail im
     Mailprogramm des Besuchers öffnen. Es werden KEINE Daten an einen Server gesendet. */
  function initForm() {
    var form = document.getElementById("anfrage-form");
    if (!form) return;
    var summary = document.getElementById("fehler-summary");
    var status = document.getElementById("status");
    var gruppe = document.getElementById("produkt-gruppe");
    var vorschlag = { bilderrahmen: "p-bilderrahmen", trophaee: "p-trophaee", andenken: "p-andenken", hochzeit: "p-hochzeit", sonder: "p-sonder" };

    // Vorauswahl über ?produkt=slug (nur Auswahl, keine Speicherung)
    var m = /[?&]produkt=([a-z]+)/.exec(location.search);
    if (m && vorschlag[m[1]]) { var r = document.getElementById(vorschlag[m[1]]); if (r) r.checked = true; }

    function setFehler(feld, errEl, text) {
      var base = (feld.getAttribute("data-base") !== null ? feld.getAttribute("data-base") : (feld.getAttribute("aria-describedby") || ""));
      if (feld.getAttribute("data-base") === null) feld.setAttribute("data-base", base);
      base = feld.getAttribute("data-base");
      if (text) {
        errEl.textContent = text; errEl.hidden = false;
        feld.setAttribute("aria-invalid", "true");
        feld.setAttribute("aria-describedby", (base ? base + " " : "") + errEl.id);
        feld.classList.add("ungueltig");
      } else {
        errEl.textContent = ""; errEl.hidden = true;
        feld.removeAttribute("aria-invalid");
        if (base) feld.setAttribute("aria-describedby", base); else feld.removeAttribute("aria-describedby");
        feld.classList.remove("ungueltig");
      }
    }
    function pruefeProdukt() {
      var ok = !!form.querySelector('input[name="produkt"]:checked');
      setFehler(gruppe, document.getElementById("e-produkt"), ok ? "" : gruppe.getAttribute("data-fehler"));
      return ok;
    }
    function pruefeText(id, errId, typ) {
      var f = document.getElementById(id), v = f.value.trim(), ok = v.length > 0, text = f.getAttribute("data-fehler");
      if (!ok && f.getAttribute("data-fehler-leer")) text = f.getAttribute("data-fehler-leer");   // eigener Text für leeres Feld
      if (ok && typ === "mail") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      setFehler(f, document.getElementById(errId), ok ? "" : text);
      return ok;
    }
    function pruefeOptional(id, errId, muster) {   // optionales Feld: nur prüfen, wenn gefüllt
      var f = document.getElementById(id), v = f.value.trim(), ok = v === "" || muster.test(v);
      setFehler(f, document.getElementById(errId), ok ? "" : f.getAttribute("data-fehler"));
      return ok;
    }
    var pruefer = [
      { id: "produkt-gruppe", fokus: function () { return form.querySelector('input[name="produkt"]'); }, test: pruefeProdukt },
      { id: "name", fokus: function () { return document.getElementById("name"); }, test: function () { return pruefeText("name", "e-name", "text"); } },
      { id: "wunschmass", fokus: function () { return document.getElementById("wunschmass"); }, test: function () { return pruefeOptional("wunschmass", "e-wunschmass", /\d+\s*[x×]\s*\d+/i); } },
      { id: "mail", fokus: function () { return document.getElementById("mail"); }, test: function () { return pruefeText("mail", "e-mail", "mail"); } },
      { id: "tel", fokus: function () { return document.getElementById("tel"); }, test: function () { return pruefeOptional("tel", "e-tel", /^[0-9 +()\/-]{5,}$/); } }
    ];
    // Live-Korrektur: Fehler verschwindet, sobald das Feld stimmt
    form.addEventListener("change", function (e) { if (e.target.name === "produkt") pruefeProdukt(); });
    ["name", "mail", "wunschmass", "tel"].forEach(function (id) {
      document.getElementById(id).addEventListener("blur", function () { pruefer.filter(function (p) { return p.id === id; })[0].test(); });
    });

    function baueMail() {
      function wert(n) { var f = form.elements[n]; return f && f.value ? f.value.trim() : ""; }
      var prod = (form.querySelector('input[name="produkt"]:checked') || {}).value || "";
      var zeilen = ["Produkt: " + prod, "Größe: " + (wert("groesse") || "-"), "Eigenes Maß: " + (wert("wunschmass") || "-"), "Holzart: " + (wert("holz") || "-"), "Finish: " + (wert("finish") || "-"),
        "", "Gravurtext / Nachricht:", wert("text") || "-", "", "Name: " + wert("name"), "E-Mail: " + wert("mail"), "Telefon: " + (wert("tel") || "-"),
        "", "(Foto/Logo bitte als Anhang beifügen.)"];
      var body = zeilen.join("\n"); if (body.length > 1500) body = body.slice(0, 1500) + " …";
      return "mailto:" + form.getAttribute("data-empfaenger") + "?subject=" + encodeURIComponent("Anfrage: " + prod) + "&body=" + encodeURIComponent(body);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.textContent = "";
      var ersterFehler = null, anzahl = 0;
      pruefer.forEach(function (p) { if (!p.test()) { anzahl++; if (!ersterFehler) ersterFehler = p.fokus(); } });
      if (anzahl) {
        summary.textContent = anzahl === 1
          ? "Bitte prüfen Sie Ihre Angaben: Ein Punkt braucht noch etwas Aufmerksamkeit."
          : "Bitte prüfen Sie Ihre Angaben: " + anzahl + " Punkte brauchen noch etwas Aufmerksamkeit.";
        summary.hidden = false;
        if (ersterFehler) ersterFehler.focus();   // Fokus auf erstes ungültiges Feld
        return;
      }
      summary.hidden = true; summary.textContent = "";
      // ERWEITERUNG: hier statt mailto später fetch() an Endpunkt (CSP connect-src ergänzen) oder Weiterleitung zu Tally.
      window.location.href = baueMail();
      status.textContent = "Ihr E-Mail-Programm sollte sich jetzt öffnen. Bitte senden Sie die Nachricht dort ab und hängen Sie gern ein Foto an. Es öffnet sich nichts? Schreiben Sie uns direkt an " + form.getAttribute("data-empfaenger") + ".";
    });
  }

  document.addEventListener("DOMContentLoaded", function () { initNav(); initForm(); });
})();
