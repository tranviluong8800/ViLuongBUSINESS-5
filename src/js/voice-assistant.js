// assistant-voice.js
// Mô-đun xử lý giọng nói TTS cho VĨ LƯƠNG BUSINESS
// Bao gồm: speechSynthesis, SpeechSynthesisUtterance, speakAssistantText

(function (global) {
"use strict";

const VOICE_PRESETS = {
chau_tinh_tri: {
label: "Châu Tinh Trì (Hài hước, tưng tửng, lật kèo)",
rate: 1.06,
pitch: 1.08
},
standard: {
label: "Tiếng Việt chuẩn",
rate: 1.0,
pitch: 1.0
},
calm_slow: {
label: "Nhẹ nhàng, chậm rãi",
rate: 0.88,
pitch: 0.95
}
};

const DEFAULT_CONFIG = {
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

class AssistantVoiceEngine {
constructor(customConfig = {}) {
this.config = { ...DEFAULT_CONFIG, ...customConfig };
this.voices = [];
this.activeUtterance = null;
this.isSpeaking = false;

this.refreshVoices();  
  if (  
    this.hasSpeechSynthesis() &&  
    typeof global.speechSynthesis.addEventListener === "function"  
  ) {  
    global.speechSynthesis.addEventListener("voiceschanged", () => {  
      const list = this.refreshVoices();  
      if (typeof this.config.onVoicesChanged === "function") {  
        this.config.onVoicesChanged(list, this.getVietnameseVoices());  
      }  
    });  
  }  
}  

hasSpeechSynthesis() {  
  return (  
    typeof global !== "undefined" &&  
    "speechSynthesis" in global &&  
    typeof global.SpeechSynthesisUtterance !== "undefined"  
  );  
}  

hasNativeBridge
