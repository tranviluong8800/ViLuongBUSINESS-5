// voice-assistant.js - CO NUT BAT/TAT + CO MIC - KHONG DUNG VO assistant-voice.js
(function () {
  "use strict";
  var isEnabled = true;
  try {
    var saved = localStorage.getItem("assistantEnabled");
    if (saved === "0") isEnabled = false;
    if (saved === "1") isEnabled = true;
  } catch (e) {}

  var recognition = null;
  var isListening = false;

  function getBtn() {
    return document.getElementById("assistantToggleBtn")
      || document.getElementById("voiceAssistantToggle")
      || document.querySelector('[data-assistant-toggle]')
      || document.querySelector('.assistant-toggle');
  }

  function updateBtn() {
    var btn = getBtn();
    if (!btn) return;
    // Dang BAT thi hien "Tat tro ly", dang TAT thi hien "Bat tro ly"
    btn.textContent = isEnabled ? "Tắt trợ lý" : "Bật trợ lý";
    btn.setAttribute("aria-pressed", isEnabled ? "true" : "false");
    try { btn.dataset.enabled = isEnabled ? "1" : "0"; } catch (e) {}
    var status = document.getElementById("assistantStatus");
    if (status) status.textContent = isEnabled ? "Đang bật" : "Đã tắt";
  }

  function toggleAssistant() {
    isEnabled = !isEnabled;
    try { localStorage.setItem("assistantEnabled", isEnabled ? "1" : "0"); } catch (e) {}
    updateBtn();
    if (!isEnabled) { stopListening(); stopSpeakNow(); }
    else { speakNow("Trợ lý đã bật. Anh nói đi, em nghe."); }
    return isEnabled;
  }

  function speakNow(text) {
    if (!isEnabled) return false;
    try {
      if (window.speakAssistantText) return window.speakAssistantText(text);
      if (window.assistantVoiceEngine && window.assistantVoiceEngine.speakAssistantText) return window.assistantVoiceEngine.speakAssistantText(text);
    } catch (e) {}
    return false;
  }

  function stopSpeakNow() {
    try { if (window.stopAssistantSpeech) window.stopAssistantSpeech(); } catch (e) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  }

  function stopListening() {
    try { if (recognition) recognition.stop(); } catch (e) {}
    isListening = false;
    var micBtn = document.getElementById("micBtn") || document.querySelector('[data-mic]');
    if (micBtn) micBtn.textContent = "🎤";
  }

  function startListening() {
    if (!isEnabled) { alert("Trợ lý đang tắt, bấm Bật trợ lý trước."); return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Máy này không hỗ trợ mic."); return; }
    if (isListening) { stopListening(); return; }
    try {
      recognition = new SR();
      recognition.lang = "vi-VN";
      recognition.interimResults = true;
      recognition.continuous = false;
      var micBtn = document.getElementById("micBtn") || document.querySelector('[data-mic]');
      recognition.onstart = function () { isListening = true; if (micBtn) micBtn.textContent = "🔴"; };
      recognition.onresult = function (ev) {
        var text = "";
        for (var i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
        var input = document.getElementById("assistantInput") || document.getElementById("chatInput") || document.querySelector("input[type='text']");
        if (input) input.value = text;
        if (ev.results[ev.results.length - 1].isFinal) {
          stopListening();
          // Gui lenh cho app xu ly - giu nguyen ham cu neu co
          if (window.handleAssistantCommand) window.handleAssistantCommand(text);
          else speakNow("Em nghe là: " + text);
        }
      };
      recognition.onend = function () { isListening = false; if (micBtn) micBtn.textContent = "🎤"; };
      recognition.onerror = function () { isListening = false; if (micBtn) micBtn.textContent = "🎤"; };
      recognition.start();
    } catch (e) { isListening = false; }
  }

  function bindAll() {
    var btn = getBtn();
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = "1";
      btn.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); toggleAssistant(); });
    }
    var micBtn = document.getElementById("micBtn") || document.querySelector('[data-mic]');
    if (micBtn && !micBtn.dataset.bound) {
      micBtn.dataset.bound = "1";
      micBtn.addEventListener("click", function (e) { e.preventDefault(); startListening(); });
    }
    updateBtn();
  }

  document.addEventListener("DOMContentLoaded", bindAll);
  // Thu bind lai sau 1s vi app render nut tre
  setTimeout(bindAll, 1000);
  setTimeout(bindAll, 3000);

  window.toggleAssistant = toggleAssistant;
  window.voiceAssistant = { toggle: toggleAssistant, startListening: startListening, stopListening: stopListening, speak: speakNow, getEnabled: function () { return isEnabled; } };
  window.isAssistantEnabled = function () { return isEnabled; };
})();
