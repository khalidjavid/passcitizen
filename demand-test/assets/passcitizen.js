// PassCitizen landing page: the "try a real question" card and fade-in on scroll.
// Plain JavaScript, no libraries. Example explanations are fixed text (no AI call).
(function () {
  var ANSWER = 1;
  var EX = {
    en: { rtl: false, text: "The answer is Claudius. Julius Caesar came to Britain in 55 BC but did not conquer it. In AD 43 the army of Emperor Claudius invaded successfully." },
    ur: { rtl: true, text: "صحیح جواب \"Claudius\" ہے۔ جولیس سیزر نے 55 قبل مسیح میں حملہ کیا مگر برطانیہ فتح نہیں کر سکا۔ 43 عیسوی میں شہنشاہ کلاڈیئس کی فوج نے کامیابی سے حملہ کیا۔" },
    hi: { rtl: false, text: "सही उत्तर \"Claudius\" है। जूलियस सीज़र 55 ईसा पूर्व में ब्रिटेन आया, लेकिन उसे जीत नहीं पाया। 43 ईस्वी में सम्राट क्लॉडियस की सेना ने सफल आक्रमण किया।" },
    bn: { rtl: false, text: "সঠিক উত্তর \"Claudius\"। জুলিয়াস সিজার ৫৫ খ্রিস্টপূর্বাব্দে ব্রিটেনে এসেছিলেন, কিন্তু জয় করতে পারেননি। ৪৩ খ্রিস্টাব্দে সম্রাট ক্লডিয়াসের সেনাবাহিনী সফলভাবে আক্রমণ করে।" },
    ar: { rtl: true, text: "الإجابة الصحيحة هي \"Claudius\". جاء يوليوس قيصر إلى بريطانيا عام 55 قبل الميلاد لكنه لم يتمكن من غزوها. وفي عام 43 ميلادية نجح جيش الإمبراطور كلوديوس في غزوها." },
    ro: { rtl: false, text: "Răspunsul corect este „Claudius”. Iulius Cezar a venit în Britannia în anul 55 î.Hr., dar nu a cucerit-o. În anul 43 d.Hr., armata împăratului Claudius a invadat-o cu succes." }
  };

  var card = document.querySelector("[data-try]");
  if (card) {
    var opts = card.querySelectorAll(".pc-opt");
    var result = card.querySelector("[data-result]");
    var hint = card.querySelector("[data-hint]");
    var verdict = card.querySelector("[data-verdict]");
    var box = card.querySelector("[data-explain]");
    var chips = card.querySelectorAll(".pc-chip[data-lang]");
    var timer = card.querySelector("[data-timer]");
    var seconds = 45 * 60 - 19;
    var tick = setInterval(function () {
      seconds = Math.max(0, seconds - 1);
      timer.textContent = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    }, 1000);

    function show(lang) {
      var e = EX[lang];
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-lang") === lang)); });
      box.setAttribute("dir", e.rtl ? "rtl" : "ltr");
      box.setAttribute("lang", lang);
      box.firstChild.textContent = e.text;
      box.style.animation = "none"; void box.offsetWidth; box.style.animation = "";
    }

    opts.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        clearInterval(tick);
        opts.forEach(function (b, j) {
          b.disabled = true;
          if (j === ANSWER) b.classList.add("right");
          else if (j === i) b.classList.add("wrong");
        });
        var ok = i === ANSWER;
        verdict.textContent = ok ? "Correct! Here's why:" : "Not quite. Here's why:";
        verdict.className = "pc-verdict " + (ok ? "good" : "bad");
        hint.hidden = true;
        result.hidden = false;
        show("ur");
      });
    });
    chips.forEach(function (c) { c.addEventListener("click", function () { show(c.getAttribute("data-lang")); }); });
  }

  // Fade sections in as they scroll into view.
  document.documentElement.classList.add("js");
  var items = document.querySelectorAll(".pc-reveal");
  if (!("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10% 0px" });
  items.forEach(function (el) { io.observe(el); });
})();
