// assistant-voice.js - GIU MIC + FIX NUT BAT/TAT
(function (global) {
  "use strict";
  function speakText(text) {
    try {
      var t = (text || "").toString().trim();
      if (!t) return false;
      if (global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.TextToSpeech) {
        global.Capacitor.Plugins.TextToSpeech.speak({ text: t, lang: 'vi-VN', rate: 1.06, pitch: 1.08, volume: 1.0, category: 'ambient' });
        return true;
      }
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
  }
  var engine = { speakAssistantText: speakText, speak: speakText, stop: stopSpeak, updateConfig: function(){}, hasNativeBridge: function(){ try{ return !!(global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.TextToSpeech); }catch(e){ return false; } }, refreshVoices: function(){ return []; }, getVietnameseVoices: function(){ return []; }, config: { autoSpeak: true, voiceStyle: "chau_tinh_tri" } };
  global.assistantVoiceEngine = engine;
  global.AssistantVoice = engine;
  global.speakAssistantText = speakText;
  global.stopAssistantSpeech = stopSpeak;
  global.stopSpeak = stopSpeak;
})(window);
