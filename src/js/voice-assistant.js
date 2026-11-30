// assistant-voice.js - EP DOC BANG BRIDGE ANDROID, KHONG DUNG WebView SpeechSynthesis
(function (global) {
  "use strict";
  function speakText(text) {
    var t = (text || "").toString().trim();
    if (!t) return false;

    // 1. Capacitor TextToSpeech - duong chuan
    try {
      if (global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.TextToSpeech) {
        global.Capacitor.Plugins.TextToSpeech.speak({ text: t, lang: 'vi-VN', rate: 1.06, pitch: 1.08, volume: 1.0, category: 'ambient' });
        return true;
      }
    } catch (e) {}

    // 2. Bridge Android - cac ten thuong gap trong app
    var bridges = [global.Android, global.AndroidBridge, global.AppBridge, global.NativeBridge, global.AndroidTTS, global.Bridge];
    for (var i = 0; i < bridges.length; i++) {
      var b = bridges[i];
      if (!b) continue;
      try {
        if (b.speak) { b.speak(t); return true; }
        if (b.speakText) { b.speakText(t); return true; }
        if (b.textToSpeech) { b.textToSpeech(t); return true; }
        if (b.tts) { b.tts(t); return true; }
      } catch (e) {}
    }

    // 3. Neu khong co bridge, thu WebView nhung KHONG bao loi "WebView khong co SpeechSynthesis"
    try {
      if (global.speechSynthesis && global.SpeechSynthesisUtterance) {
        try { global.speechSynthesis.cancel(); } catch (e) {}
        var u = new global.SpeechSynthesisUtterance(t);
        u.lang = 'vi-VN'; u.rate = 1.06; u.pitch = 1.08; u.volume = 1.0;
        global.speechSynthesis.speak(u);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function stopSpeak() {
    try { if (global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.TextToSpeech) global.Capacitor.Plugins.TextToSpeech.stop(); } catch (e) {}
    try { if (global.speechSynthesis) global.speechSynthesis.cancel(); } catch (e) {}
    try { if (global.Android && global.Android.stop) global.Android.stop(); } catch (e) {}
  }

  var engine = {
    speakAssistantText: speakText, speak: speakText, stop: stopSpeak,
    updateConfig: function(){}, hasNativeBridge: function(){ return true; },
    refreshVoices: function(){ return []; }, getVietnameseVoices: function(){ return []; },
    config: { autoSpeak: true, voiceStyle: "chau_tinh_tri" }
  };
  global.assistantVoiceEngine = engine;
  global.AssistantVoice = engine;
  global.speakAssistantText = speakText;
  global.stopAssistantSpeech = stopSpeak;
  global.stopSpeak = stopSpeak;
})(window);
