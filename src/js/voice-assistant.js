// assistant-voice.js - BAN FIX NUT BAT/TAT - Giu giong Chau Tinh Tri
(function (global) {
  "use strict";
  try {
    var VOICE_PRESETS = {
      chau_tinh_tri: { label: "Chau Tinh Tri", rate: 1.06, pitch: 1.08 },
      standard: { label: "Tieng Viet chuan", rate: 1.0, pitch: 1.0 },
      calm_slow: { label: "Nhe nhang, cham rai", rate: 0.88, pitch: 0.95 }
    };
    var DEFAULT_CONFIG = {
      voiceStyle: "chau_tinh_tri",
      ttsVoiceName: "",
      autoSpeak: true,
      speechRate: 1.06,
      pitch: 1.08,
      volume: 1.0,
      lang: "vi-VN",
      isBackgrounded: false,
      onSpeakStart: null,
      onSpeakEnd: null,
      onSpeakError: null,
      onVoicesChanged: null,
      onNotify: null
    };

    function AssistantVoiceEngine(customConfig) {
      this.config = Object.assign({}, DEFAULT_CONFIG, customConfig || {});
      this.voices = [];
      this.activeUtterance = null;
      this.isSpeaking = false;
    }
    AssistantVoiceEngine.prototype.hasSpeechSynthesis = function () { return false; };
    AssistantVoiceEngine.prototype.hasNativeBridge = function () {
      try {
        return !!(global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.TextToSpeech);
      } catch (e) { return false; }
    };
    AssistantVoiceEngine.prototype.updateConfig = function (partial) {
      try { this.config = Object.assign(this.config, partial || {}); } catch (e) {}
    };
    AssistantVoiceEngine.prototype.refreshVoices = function () { return []; };
    AssistantVoiceEngine.prototype.getVietnameseVoices = function () { return []; };
    AssistantVoiceEngine.prototype.pickVoice = function () { return null; };
    AssistantVoiceEngine.prototype.stop = function () {
      this.isSpeaking = false;
      try {
        if (global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.TextToSpeech) {
          global.Capacitor.Plugins.TextToSpeech.stop();
        }
      } catch (e) {}
      try { if (global.speechSynthesis) global.speechSynthesis.cancel(); } catch (e) {}
    };
    AssistantVoiceEngine.prototype.speakAssistantText = function (text, options) {
      try {
        var content = (text || "").toString().trim();
        if (!content) return false;
        if (!this.config.autoSpeak && !(options && options.force)) return false;
        var preset = VOICE_PRESETS[this.config.voiceStyle] || VOICE_PRESETS.standard;
        var rate = (options && options.rate) || preset.rate || this.config.speechRate;
        var pitch = (options && options.pitch) || preset.pitch || this.config.pitch;
        var lang = (options && options.lang) || this.config.lang || "vi-VN";
        var self = this;
        if (typeof this.config.onSpeakStart === "function") { try { this.config.onSpeakStart(); } catch (e) {} }
        this.isSpeaking = true;
        // 1. Uu tien TTS Native - cai nay moi doc duoc tren Android
        if (global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.TextToSpeech) {
          global.Capacitor.Plugins.TextToSpeech.speak({ text: content, lang: lang, rate: rate, pitch: pitch, volume: 1.0, category: 'ambient' }).then(function () {
            self.isSpeaking = false;
            if (typeof self.config.onSpeakEnd === "function") { try { self.config.onSpeakEnd(); } catch (e) {} }
          }).catch(function () {
            self.isSpeaking = false;
          });
          return true;
        }
        // 2. Fallback Web - chi de chay tren trinh duyet, khong lam ket app
        if (global.speechSynthesis && global.SpeechSynthesisUtterance) {
          try { global.speechSynthesis.cancel(); } catch (e) {}
          var u = new global.SpeechSynthesisUtterance(content);
          u.lang = lang; u.rate = rate; u.pitch = pitch; u.volume = 1.0;
          u.onend = function () { self.isSpeaking = false; if (typeof self.config.onSpeakEnd === "function") { try { self.config.onSpeakEnd(); } catch (e) {} } };
          global.speechSynthesis.speak(u);
          return true;
        }
        self.isSpeaking = false;
        return false;
      } catch (e) { this.isSpeaking = false; return false; }
    };

    var engine = new AssistantVoiceEngine();
    global.assistantVoiceEngine = engine;
    global.AssistantVoice = engine;
    global.AssistantVoiceEngine = AssistantVoiceEngine;
    global.speakAssistantText = function (t, o) { return engine.speakAssistantText(t, o); };
    global.stopAssistantSpeech = function () { return engine.stop(); };
    global.stopSpeak = function () { return engine.stop(); };
  } catch (e) {
    // Du co loi gi cung khong cho chet app, de nut Bat/Tat van bam duoc
    try {
      global.speakAssistantText = function () { return false; };
      global.stopAssistantSpeech = function () {};
      global.assistantVoiceEngine = { speakAssistantText: function () { return false; }, stop: function () {}, updateConfig: function () {}, hasNativeBridge: function () { return false; } };
    } catch (e2) {}
  }
})(window);
