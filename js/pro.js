/* Μνημόνιο Τσέπης Pro — ενισχύσεις (προσθετικές, δεν αγγίζουν τη μηχανή v2).
   1) Φωνητική αναζήτηση πεδίου (Web Speech, el-GR) στο #homeSearch.
   2) Πλωτό SOS dial (100 / 166 / 112 / 199) προσβάσιμο από κάθε οθόνη. */
(function () {
  "use strict";
  document.title = "Μνημόνιο Τσέπης Pro — Περιπολικό";

  /* ---------- SOS dial ---------- */
  function buildSOS() {
    if (document.getElementById("proSosFab")) return;
    const fab = document.createElement("button");
    fab.id = "proSosFab"; fab.type = "button"; fab.className = "pro-sos-fab";
    fab.setAttribute("aria-label", "Κλήση έκτακτης ανάγκης"); fab.textContent = "SOS";
    const sheet = document.createElement("div");
    sheet.id = "proSosSheet"; sheet.className = "pro-sos-sheet hidden";
    sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-label", "Κλήσεις έκτακτης ανάγκης");
    sheet.innerHTML =
      '<div class="pro-sos-head">Άμεση κλήση<button type="button" class="pro-sos-x" id="proSosX" aria-label="Κλείσιμο">×</button></div>' +
      '<a class="pro-sos-btn" href="tel:100">100 <small>Άμεση Δράση</small></a>' +
      '<a class="pro-sos-btn" href="tel:166">166 <small>ΕΚΑΒ</small></a>' +
      '<a class="pro-sos-btn" href="tel:112">112 <small>Έκτακτα (ΕΕ)</small></a>' +
      '<a class="pro-sos-btn" href="tel:199">199 <small>Πυροσβεστική</small></a>';
    const ov = document.createElement("div");
    ov.id = "proSosOv"; ov.className = "pro-sos-ov hidden";
    document.body.appendChild(ov); document.body.appendChild(sheet); document.body.appendChild(fab);
    const open = () => { sheet.classList.remove("hidden"); ov.classList.remove("hidden"); };
    const close = () => { sheet.classList.add("hidden"); ov.classList.add("hidden"); };
    fab.addEventListener("click", open);
    ov.addEventListener("click", close);
    sheet.querySelector("#proSosX").addEventListener("click", close);
  }

  /* ---------- voice search ---------- */
  function speechAvailable() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
  function attachVoice() {
    const hs = document.getElementById("homeSearch");
    if (!hs || document.getElementById("proVoiceBtn")) return;
    const btn = document.createElement("button");
    btn.type = "button"; btn.id = "proVoiceBtn"; btn.className = "pro-voice";
    btn.innerHTML = speechAvailable() ? "🎤 Φωνητική αναζήτηση" : "🎤 Φωνή (μη διαθέσιμη)";
    if (!speechAvailable()) btn.disabled = true;
    const anchor = document.getElementById("homeSearchResults") || hs;
    anchor.insertAdjacentElement("afterend", btn);
    btn.addEventListener("click", () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return;
      const rec = new SR(); rec.lang = "el-GR"; rec.interimResults = false; rec.maxAlternatives = 1;
      btn.classList.add("listening"); btn.innerHTML = "🎤 Ακούω… μίλα τώρα";
      const done = () => { btn.classList.remove("listening"); btn.innerHTML = "🎤 Φωνητική αναζήτηση"; };
      rec.onresult = (e) => {
        const t = e.results[0][0].transcript;
        hs.value = t; hs.dispatchEvent(new Event("input", { bubbles: true })); hs.focus(); done();
      };
      rec.onerror = done; rec.onend = done;
      try { rec.start(); } catch (e) { done(); }
    });
  }

  /* ---------- re-attach after each v2 render ---------- */
  let t = null;
  function enhance() { clearTimeout(t); t = setTimeout(() => { attachVoice(); }, 60); }
  function start() {
    buildSOS(); attachVoice();
    const main = document.getElementById("appMain");
    if (main && window.MutationObserver) {
      new MutationObserver(enhance).observe(main, { childList: true, subtree: true });
    }
    window.addEventListener("hashchange", enhance);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();