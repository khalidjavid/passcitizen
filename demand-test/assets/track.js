// Demand-test tracking: cookie consent, Meta + TikTok pixels, ad-source capture,
// and the waitlist form (saved by Netlify Forms). No other scripts needed.
(function () {
  var C = window.TEST_CONFIG || {};
  var page = document.body.getAttribute("data-page") || "unknown";
  var T = window.PAGE_TEXT || {};

  function store(k, v) { try { v === undefined ? (v = localStorage.getItem(k)) : localStorage.setItem(k, v); } catch (e) { v = null; } return v; }

  // 1. Remember which ad brought the visitor (utm_* in the ad URL).
  var params = new URLSearchParams(location.search);
  ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (k) {
    var v = params.get(k);
    if (v) store("dt_" + k, v);
    var field = document.querySelector('input[name="' + k + '"]');
    if (field) field.value = v || store("dt_" + k) || "";
  });

  // 2. Pixels load only after the visitor accepts cookies.
  function loadPixels() {
    if (C.metaPixelId) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", C.metaPixelId);
      window.fbq("track", "PageView");
    }
    if (C.tiktokPixelId) {
      !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie"]; ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; }; for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]); ttq.load = function (e, n) { var i = "https://analytics.tiktok.com/i18n/pixel/events.js"; ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = i; ttq._t = ttq._t || {}; ttq._t[e] = +new Date(); ttq._o = ttq._o || {}; ttq._o[e] = n || {}; var o = d.createElement("script"); o.type = "text/javascript"; o.async = !0; o.src = i + "?sdkid=" + e + "&lib=" + t; var a = d.getElementsByTagName("script")[0]; a.parentNode.insertBefore(o, a); }; }(window, document, "ttq");
      window.ttq.load(C.tiktokPixelId);
      window.ttq.page();
    }
  }
  function track(meta, tiktok, data) {
    if (window.fbq) window.fbq("track", meta, data || {});
    if (window.ttq) window.ttq.track(tiktok, data || {});
  }

  var banner = document.getElementById("consent");
  var choice = store("dt_consent");
  if (choice === "yes") loadPixels();
  else if (choice !== "no" && banner) banner.hidden = false;
  if (banner) {
    banner.querySelector("[data-consent=yes]").addEventListener("click", function () { store("dt_consent", "yes"); banner.hidden = true; loadPixels(); });
    banner.querySelector("[data-consent=no]").addEventListener("click", function () { store("dt_consent", "no"); banner.hidden = true; });
  }

  // 3. Waitlist dialog. "pay" = clicked the price button (strongest buying signal).
  var dialog = document.getElementById("join");
  var form = dialog && dialog.querySelector("form");
  var intentField = form && form.querySelector('input[name="intent"]');
  var note = dialog && dialog.querySelector("[data-note]");
  document.querySelectorAll("[data-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var intent = btn.getAttribute("data-open");
      if (intentField) intentField.value = intent;
      if (note) note.textContent = intent === "pay" ? T.payNote : T.freeNote;
      if (intent === "pay") track("InitiateCheckout", "InitiateCheckout", { content_name: page });
      dialog.showModal();
      var first = form.querySelector("input:not([type=hidden]), select");
      if (first) first.focus();
    });
  });
  if (dialog) dialog.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", function () { dialog.close(); }); });

  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var btn = form.querySelector("button[type=submit]");
      var status = form.querySelector("[data-status]");
      btn.disabled = true;
      status.textContent = T.sending || "Sending…";
      var body = new URLSearchParams(new FormData(form)).toString();
      var done = function (saved) {
        form.hidden = true;
        var thanks = dialog.querySelector("[data-thanks]");
        thanks.hidden = false;
        if (!saved) thanks.insertAdjacentHTML("beforeend", "<p class=\"small\">(Local preview: not saved. Sign-ups save once the site is on Netlify.)</p>");
        track("Lead", "SubmitForm", { content_name: page });
      };
      if (location.protocol === "file:") { done(false); return; }
      fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body })
        .then(function (r) { if (!r.ok) throw new Error(r.status); done(true); })
        .catch(function () { btn.disabled = false; status.textContent = T.error || "That didn't send. Check your connection and try again."; });
    });
  }
})();
