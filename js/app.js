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
     Versand: POST (multipart/form-data, inkl. Bildern) an die URL in data-endpoint des Formulars.
     Leer = noch nicht eingerichtet -> freundlicher Hinweis mit E-Mail/Telefon, es wird nichts gesendet.
     Beim Einrichten auch die CSP (form-action) der Seite auf genau diesen Ursprung setzen – siehe README. */
  function initForm() {
    var form = document.getElementById("anfrage-form");
    if (!form) return;
    var summary = document.getElementById("fehler-summary");
    var status = document.getElementById("status");
    var gruppe = document.getElementById("produkt-gruppe");
    var versandHinweis = document.getElementById("versand-hinweis");
    var leerHinweis = document.getElementById("details-leer");
    var abhaengig = Array.prototype.slice.call(form.querySelectorAll("[data-fuer]"));
    // Vorauswahl über ?produkt=slug (alte Links hochzeit/andenken werden umgeleitet)
    var vorschlag = { relief: "p-relief", hochzeit: "p-relief", magneten: "p-magneten", andenken: "p-magneten", jesuskreuz: "p-jesuskreuz", engel: "p-engel", sonder: "p-sonder" };
    var m = /[?&]produkt=([a-z]+)/.exec(location.search);
    if (m && vorschlag[m[1]]) { var r = document.getElementById(vorschlag[m[1]]); if (r && !r.disabled) r.checked = true; }

    // Produktabhängige Felder: nur zeigen (und mitsenden), was zum gewählten Produkt passt
    function felderZeigen() {
      var sel = form.querySelector('input[name="produkt"]:checked');
      var key = sel ? sel.getAttribute("data-key") : "";
      abhaengig.forEach(function (el) {
        var an = !!key && (" " + el.getAttribute("data-fuer") + " ").indexOf(" " + key + " ") >= 0;
        el.hidden = !an;
        Array.prototype.forEach.call(el.querySelectorAll("input, select, textarea"), function (f) { f.disabled = !an; });
      });
      if (leerHinweis) leerHinweis.hidden = !!key;
    }

    function setFehler(feld, errEl, text) {
      if (feld.getAttribute("data-base") === null) feld.setAttribute("data-base", feld.getAttribute("aria-describedby") || "");
      var base = feld.getAttribute("data-base");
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
      if (!ok && f.getAttribute("data-fehler-leer")) text = f.getAttribute("data-fehler-leer");
      if (ok && typ === "mail") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      setFehler(f, document.getElementById(errId), ok ? "" : text);
      return ok;
    }
    function pruefeOptional(id, errId, muster) {   // optionales Feld: nur prüfen, wenn sichtbar und gefüllt
      var f = document.getElementById(id), v = f.value.trim(), ok = f.disabled || v === "" || muster.test(v);
      setFehler(f, document.getElementById(errId), ok ? "" : f.getAttribute("data-fehler"));
      return ok;
    }
    function pruefeBilder() {   // Upload: max. Anzahl, Größe je Datei, nur JPG/PNG/HEIC
      var f = document.getElementById("bilder"); if (!f) return true;
      var files = f.files || [], text = "";
      var maxN = parseInt(f.getAttribute("data-max-anzahl"), 10) || 5, maxMb = parseFloat(f.getAttribute("data-max-mb")) || 10;
      if (!f.disabled && files.length) {
        if (files.length > maxN) text = "Bitte wählen Sie höchstens " + maxN + " Bilder aus (gewählt: " + files.length + ").";
        for (var i = 0; !text && i < files.length; i++) {
          if (!/\.(jpe?g|png|heic)$/i.test(files[i].name)) text = "„" + files[i].name + "“ ist kein JPG-, PNG- oder HEIC-Bild.";
          else if (files[i].size > maxMb * 1024 * 1024) text = "„" + files[i].name + "“ ist größer als " + maxMb + " MB. Bitte verkleinern Sie das Bild.";
        }
      }
      setFehler(f, document.getElementById("e-bilder"), text);
      return !text;
    }
    var pruefer = [
      { id: "produkt-gruppe", fokus: function () { return form.querySelector('input[name="produkt"]:not([disabled])'); }, test: pruefeProdukt },
      { id: "wunschmass", fokus: function () { return document.getElementById("wunschmass"); }, test: function () { return pruefeOptional("wunschmass", "e-wunschmass", /\d+\s*[x×]\s*\d+/i); } },
      { id: "bilder", fokus: function () { return document.getElementById("bilder"); }, test: pruefeBilder },
      { id: "name", fokus: function () { return document.getElementById("name"); }, test: function () { return pruefeText("name", "e-name", "text"); } },
      { id: "mail", fokus: function () { return document.getElementById("mail"); }, test: function () { return pruefeText("mail", "e-mail", "mail"); } },
      { id: "tel", fokus: function () { return document.getElementById("tel"); }, test: function () { return pruefeOptional("tel", "e-tel", /^[0-9 +()\/-]{5,}$/); } }
    ];
    form.addEventListener("change", function (e) {
      if (e.target.name === "produkt") { pruefeProdukt(); felderZeigen(); pruefeBilder(); }
      if (e.target.id === "bilder") pruefeBilder();
    });
    ["name", "mail", "wunschmass", "tel"].forEach(function (id) {
      document.getElementById(id).addEventListener("blur", function () { pruefer.filter(function (p) { return p.id === id; })[0].test(); });
    });
    felderZeigen();

    form.addEventListener("submit", function (e) {
      status.textContent = "";
      if (versandHinweis) versandHinweis.hidden = true;
      var ersterFehler = null, anzahl = 0;
      pruefer.forEach(function (p) { if (!p.test()) { anzahl++; if (!ersterFehler) ersterFehler = p.fokus(); } });
      if (anzahl) {
        e.preventDefault();
        summary.textContent = anzahl === 1
          ? "Bitte prüfen Sie Ihre Angaben: Ein Punkt braucht noch etwas Aufmerksamkeit."
          : "Bitte prüfen Sie Ihre Angaben: " + anzahl + " Punkte brauchen noch etwas Aufmerksamkeit.";
        summary.hidden = false;
        if (ersterFehler) ersterFehler.focus();
        return;
      }
      summary.hidden = true; summary.textContent = "";
      var endpoint = (form.getAttribute("data-endpoint") || "").trim();
      if (!endpoint) {   // Versand noch nicht eingerichtet
        e.preventDefault();
        if (versandHinweis) { versandHinweis.hidden = false; versandHinweis.focus(); }
        return;
      }
      form.action = endpoint;   // normaler POST (multipart) an den Formular-Dienst
      status.textContent = "Ihre Anfrage wird gesendet …";
    });
  }

  document.addEventListener("DOMContentLoaded", function () { initNav(); initForm(); });
})();
