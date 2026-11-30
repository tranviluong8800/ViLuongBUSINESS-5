// voice-assistant.js - MAC DINH BAT SAN, BAM DOI DUOC, CO NHO
(function () {
  "use strict";
  // Chua bam gi thi mac dinh la BAT = true. Da bam roi thi lay theo lan bam truoc.
  var isEnabled = true;
  try {
    var s = localStorage.getItem("assistantEnabled");
    if (s === "0") isEnabled = false; // lan truoc anh da tat
    if (s === "1") isEnabled = true;  // lan truoc anh da bat
  } catch (e) {}

  function findBtn() {
    var all = document.querySelectorAll("button, a");
    for (var i = 0; i < all.length; i++) {
      var t = (all[i].textContent || "");
      if (t.indexOf("trợ lý") >= 0 || t.indexOf("Trợ lý") >= 0) return all[i];
    }
    return document.getElementById("assistantToggleBtn");
  }

  function updateBtn() {
    var btn = findBtn();
    if (!btn) return;
    // Dang BAT thi hien "Tat tro ly", dang TAT thi hien "Bat tro ly"
    var want = isEnabled ? "Tắt trợ lý" : "Bật trợ lý";
    if (btn.textContent !== want) btn.textContent = want;
  }

  function toggle() {
    isEnabled = !isEnabled;
    try { localStorage.setItem("assistantEnabled", isEnabled ? "1" : "0"); } catch (e) {}
    updateBtn();
    if (isEnabled) { try { if (window.speakAssistantText) window.speakAssistantText("Trợ lý đã bật."); } catch (e) {} }
    else { try { if (window.stopAssistantSpeech) window.stopAssistantSpeech(); } catch (e) {} }
  }

  // Chan click truoc tat ca ham khac
  document.addEventListener("click", function (e) {
    var t = e.target;
    while (t && t !== document) {
      var txt = (t.textContent || "");
      if ((t.tagName === "BUTTON" || t.tagName === "A") && (txt.indexOf("trợ lý") >= 0 || txt.indexOf("Trợ lý") >= 0)) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        toggle();
        return false;
      }
      t = t.parentNode;
    }
  }, true);

  // Neu app ve lai nut, ep no ve dung chu ngay
  new MutationObserver(updateBtn).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  setInterval(updateBtn, 500);
  window.toggleAssistant = toggle;
})();
