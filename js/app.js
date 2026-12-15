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
     Mehrfachauswahl: jedes gewählte Produkt blendet seinen eigenen Abschnitt ein (Reihenfolge = Auswahl),
     nicht gewählte Abschnitte werden ausgeblendet und deaktiviert (nicht mitgesendet).
     Vorschau: Holz/Farbe tauschen das Bild, wenn data-holz-… bzw. data-farbe-… ein passendes Foto nennt, sonst Hinweis.
     Upload: Liste mit Entfernen-Knöpfen, max. 10 Bilder, je 10 MB, JPG/PNG/HEIC.
     Versand: POST (multipart) an data-endpoint; leer = freundlicher Hinweis, nichts wird gesendet. */
  function initForm() {
    var form = document.getElementById("anfrage-form");
    if (!form) return;
    var $ = function (id) { return document.getElementById(id); };
    var alle = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
    var summary = $("fehler-summary"), status = $("status"), gruppe = $("produkt-gruppe");
    var versandHinweis = $("versand-hinweis"), leerHinweis = $("details-leer"), liste = $("details-liste");
    var boxen = alle('input[name="produkte[]"]', form);
    var slug = function (s) { return s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-"); };

    // Vorauswahl über ?produkt=slug (alte Links hochzeit/andenken werden umgeleitet)
    var alias = { hochzeit: "relief", andenken: "magneten" };
    var m = /[?&]produkt=([a-z]+)/.exec(location.search);
    if (m) { var k0 = alias[m[1]] || m[1], b0 = $("p-" + k0); if (b0) b0.checked = true; }

    function abschnittZeigen(box) {
      var sek = $("d-" + box.getAttribute("data-key"));
      if (!sek) return;
      var an = box.checked;
      if (an && sek.hidden) liste.appendChild(sek);   // neu gewählt -> ans Ende (Auswahl-Reihenfolge)
      sek.hidden = !an;
      alle("input, select, textarea", sek).forEach(function (f) { f.disabled = !an; });
    }
    function alleZeigen() {
      boxen.forEach(abschnittZeigen);
      if (leerHinweis) leerHinweis.hidden = boxen.some(function (x) { return x.checked; });
    }

    // Vorschau je Produkt
    function vorschau(sek) {
      var img = sek.querySelector(".vorschau img"); if (!img) return;
      var holz = sek.querySelector('.holzwahl input:checked'), farbe = sek.querySelector('.farbwahl input:checked');
      var src = img.getAttribute("data-standard"), alt = img.getAttribute("data-standard-alt");
      var holzNote = sek.querySelector(".holzbeispiel"), box = sek.querySelector(".farbbeispiel");
      if (holz) {
        var hs = img.getAttribute("data-holz-" + slug(holz.value));
        if (hs) { src = hs; alt = img.getAttribute("data-holz-" + slug(holz.value) + "-alt") || alt; }
        if (holzNote) holzNote.hidden = !!hs;
      }
      var farbFoto = farbe && img.getAttribute("data-farbe-" + slug(farbe.value));
      if (farbFoto) { src = farbFoto; alt = img.getAttribute("data-farbe-" + slug(farbe.value) + "-alt") || alt; }
      if (img.getAttribute("src") !== src) img.setAttribute("src", src);   // nur eigene Bilder (CSP img-src 'self')
      img.setAttribute("alt", alt);
      if (box) {
        var zeigen = !!farbe && farbe.value !== "keines" && !farbFoto;
        box.hidden = !zeigen;
        if (zeigen) {
          box.querySelector(".farbpunkt").className = "farbpunkt fp-" + slug(farbe.value);
          box.querySelector(".farbbeispiel-text").textContent = "Farbbeispiel: " + farbe.value + " – am Bildschirm kann die Farbe abweichen.";
        }
      }
    }

    function setFehler(feld, errEl, text) {
      if (feld.getAttribute("data-base") === null) feld.setAttribute("data-base", feld.getAttribute("aria-describedby") || "");
      var base = feld.getAttribute("data-base"), gruppeEl = feld.tagName === "FIELDSET";
      if (text) {
        errEl.textContent = text; errEl.hidden = false;
        if (!gruppeEl) feld.setAttribute("aria-invalid", "true");
        feld.setAttribute("aria-describedby", (base ? base + " " : "") + errEl.id);
        feld.classList.add("ungueltig");
      } else {
        errEl.textContent = ""; errEl.hidden = true;
        feld.removeAttribute("aria-invalid");
        if (base) feld.setAttribute("aria-describedby", base); else feld.removeAttribute("aria-describedby");
        feld.classList.remove("ungueltig");
      }
    }
    function gewaehlt(key) { var x = $("p-" + key); return !!x && x.checked; }
    function pruefeProdukt() {
      var ok = boxen.some(function (x) { return x.checked; });
      setFehler(gruppe, $("e-produkt"), ok ? "" : gruppe.getAttribute("data-fehler"));
      return ok;
    }
    function pruefeGruppe(key, id) {   // Pflicht-Auswahl innerhalb eines Produktabschnitts
      var fs = $(id), ok = !gewaehlt(key) || !!fs.querySelector("input:checked");
      setFehler(fs, $("e-" + id), ok ? "" : fs.getAttribute("data-fehler"));
      return ok;
    }
    function pruefeText(id, typ, key) {
      var f = $(id), v = f.value.trim(), ok = (key && !gewaehlt(key)) || v.length > 0, text = f.getAttribute("data-fehler");
      if (!ok && f.getAttribute("data-fehler-leer")) text = f.getAttribute("data-fehler-leer");
      if (ok && typ === "mail") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      setFehler(f, $("e-" + id), ok ? "" : text);
      return ok;
    }
    function pruefeOptional(id, muster) {   // nur prüfen, wenn sichtbar und gefüllt
      var f = $(id), v = f.value.trim(), ok = f.disabled || v === "" || muster.test(v);
      setFehler(f, $("e-" + id), ok ? "" : f.getAttribute("data-fehler"));
      return ok;
    }

    // Upload-Liste
    var upload = $("bilder"), bilderListe = $("bilder-liste"), zaehler = $("bilder-zaehler"), dateien = [];
    var maxN = parseInt(upload.getAttribute("data-max-anzahl"), 10) || 10, maxMb = parseFloat(upload.getAttribute("data-max-mb")) || 10;
    var kannSetzen = (function () { try { return !!new DataTransfer(); } catch (e) { return false; } })();
    function dateienSetzen() {
      if (!kannSetzen) return;
      var dt = new DataTransfer();
      dateien.forEach(function (d) { dt.items.add(d); });
      upload.files = dt.files;
    }
    function groesse(b) { return b > 1048576 ? (b / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"; }
    function listeZeichnen() {
      bilderListe.textContent = "";
      dateien.forEach(function (d, i) {
        var li = document.createElement("li"), name = document.createElement("span"), btn = document.createElement("button");
        name.textContent = d.name + " (" + groesse(d.size) + ")";
        btn.type = "button"; btn.className = "bild-entfernen"; btn.textContent = "Entfernen";
        btn.setAttribute("aria-label", "Bild entfernen: " + d.name);
        btn.addEventListener("click", function () {
          dateien.splice(i, 1); dateienSetzen(); listeZeichnen(); pruefeBilder();
          zaehler.textContent = d.name + " entfernt. " + zaehlText(); upload.focus();
        });
        li.appendChild(name); li.appendChild(btn); bilderListe.appendChild(li);
      });
      bilderListe.hidden = dateien.length === 0;
      zaehler.textContent = zaehlText();
    }
    function zaehlText() { return dateien.length ? dateien.length + " von höchstens " + maxN + " Bildern ausgewählt." : ""; }
    function pruefeBilder() {
      var liste2 = kannSetzen ? dateien : Array.prototype.slice.call(upload.files || []), text = "";
      if (liste2.length > maxN) text = "Bitte wähle höchstens " + maxN + " Bilder aus (gewählt: " + liste2.length + "). Entferne einfach die überzähligen.";
      for (var i = 0; !text && i < liste2.length; i++) {
        if (!/\.(jpe?g|png|heic)$/i.test(liste2[i].name)) text = "„" + liste2[i].name + "“ ist kein JPG-, PNG- oder HEIC-Bild. Bitte entferne es.";
        else if (liste2[i].size > maxMb * 1048576) text = "„" + liste2[i].name + "“ ist größer als " + maxMb + " MB. Bitte entferne oder verkleinere das Bild.";
      }
      setFehler(upload, $("e-bilder"), text);
      return !text;
    }
    upload.addEventListener("change", function () {
      if (kannSetzen) {
        Array.prototype.forEach.call(upload.files, function (f) {
          if (!dateien.some(function (d) { return d.name === f.name && d.size === f.size; })) dateien.push(f);
        });
        dateienSetzen(); listeZeichnen();
      }
      pruefeBilder();
    });

    var pruefer = [
      { fokus: function () { return boxen[0]; }, test: pruefeProdukt },
      { fokus: function () { return $("relief-groesse").querySelector("input"); }, test: function () { return pruefeGruppe("relief", "relief-groesse"); } },
      { fokus: function () { return $("magneten-motiv").querySelector("input"); }, test: function () { return pruefeGruppe("magneten", "magneten-motiv"); } },
      { fokus: function () { return $("jesuskreuz-wunschmass"); }, test: function () { return pruefeOptional("jesuskreuz-wunschmass", /\d+\s*[x×]\s*\d+/i); } },
      { fokus: function () { return $("engel-wunschmass"); }, test: function () { return pruefeOptional("engel-wunschmass", /\d+\s*[x×]\s*\d+/i); } },
      { fokus: function () { return $("sonder-beschreibung"); }, test: function () { return pruefeText("sonder-beschreibung", "text", "sonder"); } },
      { fokus: function () { return upload; }, test: pruefeBilder },
      { fokus: function () { return $("name"); }, test: function () { return pruefeText("name", "text"); } },
      { fokus: function () { return $("mail"); }, test: function () { return pruefeText("mail", "mail"); } },
      { fokus: function () { return $("tel"); }, test: function () { return pruefeOptional("tel", /^[0-9 +()\/-]{5,}$/); } }
    ];

    form.addEventListener("change", function (e) {
      var t = e.target;
      if (t.name === "produkte[]") {
        abschnittZeigen(t);
        // Ansage nur bei Nutzer-Aktion (nicht beim Laden / ?produkt=-Vorauswahl)
        var sekT = $("d-" + t.getAttribute("data-key")), titel = sekT && sekT.querySelector(".details-titel");
        if (titel) status.textContent = "Abschnitt " + titel.textContent.trim() + (t.checked ? " eingeblendet" : " ausgeblendet");
        if (leerHinweis) leerHinweis.hidden = boxen.some(function (x) { return x.checked; });
        if (!gruppe.hidden && $("e-produkt").textContent) pruefeProdukt();
      }
      var sek = t.closest(".produkt-details");
      if (sek) {
        vorschau(sek);
        if (t.closest("#relief-groesse") && $("e-relief-groesse").textContent) pruefeGruppe("relief", "relief-groesse");
        if (t.closest("#magneten-motiv") && $("e-magneten-motiv").textContent) pruefeGruppe("magneten", "magneten-motiv");
      }
    });
    ["name", "mail", "tel", "jesuskreuz-wunschmass", "engel-wunschmass"].forEach(function (id) {
      $(id).addEventListener("blur", function () {
        if (id === "name") pruefeText("name", "text"); else if (id === "mail") pruefeText("mail", "mail");
        else if (id === "tel") pruefeOptional("tel", /^[0-9 +()\/-]{5,}$/); else pruefeOptional(id, /\d+\s*[x×]\s*\d+/i);
      });
    });

    // Startzustand: in Auswahl-Reihenfolge des Vorauswahl-Links
    boxen.forEach(function (x) { var s = $("d-" + x.getAttribute("data-key")); if (s) s.hidden = true; });
    alleZeigen();
    alle(".produkt-details", form).forEach(vorschau);

    form.addEventListener("submit", function (e) {
      status.textContent = "";
      if (versandHinweis) versandHinweis.hidden = true;
      var ersterFehler = null, anzahl = 0;
      pruefer.forEach(function (p) { if (!p.test()) { anzahl++; if (!ersterFehler) ersterFehler = p.fokus(); } });
      if (anzahl) {
        e.preventDefault();
        summary.textContent = anzahl === 1
          ? "Bitte prüf deine Angaben: Ein Punkt braucht noch etwas Aufmerksamkeit."
          : "Bitte prüf deine Angaben: " + anzahl + " Punkte brauchen noch etwas Aufmerksamkeit.";
        summary.hidden = false;
        if (ersterFehler) ersterFehler.focus();
        return;
      }
      summary.hidden = true; summary.textContent = "";
      var endpoint = (form.getAttribute("data-endpoint") || "").trim();
      if (!endpoint) {
        e.preventDefault();
        if (versandHinweis) { versandHinweis.hidden = false; versandHinweis.focus(); }
        return;
      }
      form.action = endpoint;   // normaler POST (multipart) an den Formular-Dienst
      status.textContent = "Deine Anfrage wird gesendet …";
    });
  }

  document.addEventListener("DOMContentLoaded", function () { initNav(); initForm(); });
})();
