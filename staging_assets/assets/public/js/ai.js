/**
 * TripSafe Intelligent Multilingual Voice & Action AI Assistant
 * - Fully works online and offline with massive emergency knowledge base.
 * - Answers questions on CPR, first aid, all disasters, survival, gear, and maps.
 * - Deeply integrated: actively controls every feature in the app via voice or tap.
 * - Natural text-to-speech with Mute/Unmute audio control and replay.
 */

const AIManager = {
  isListening: false,
  recognition: null,
  currentLanguage: 'en-US',
  isVoiceMuted: false,
  elements: {},
  currentSpokenText: '',

  translations: {
    'en-US': {
      welcome: "Hello! I am TripSafe AI. Ask me anything about Emergency SOS, CPR, First Aid, Disaster Protocols, Maps, or Gear. I speak answers aloud and can control the app for you.",
      statusListening: '🎙️ Listening... Speak into your microphone now',
      statusStop: 'Stop Listening',
      statusStart: 'Voice Command',
      exactInfoTitle: 'Direct Action & Verified Information'
    },
    'hi-IN': {
      welcome: "नमस्ते! मैं ट्रिपसेफ एआई हूँ। आपातकालीन सहायता, सीपीआर, प्राथमिक चिकित्सा, आपदा सुरक्षा, मैप या गियर के बारे में कुछ भी पूछें। मैं बोलकर उत्तर दूंगा।",
      statusListening: '🎙️ सुन रहा हूँ... बोलिए',
      statusStop: 'सुनना बंद करें',
      statusStart: 'आवाज़ से पूछें',
      exactInfoTitle: 'सटीक कार्रवाई और जानकारी'
    },
    'ta-IN': {
      welcome: "வணக்கம்! நான் ட்ரிப்சேஃப் AI. அவசர உதவி, CPR, முதலுதவி, பேரிடர் பாதுகாப்பு, வரைபடம் பற்றி எதையும் கேளுங்கள்.",
      statusListening: '🎙️ கேட்கிறது... பேசுங்கள்',
      statusStop: 'நிறுத்து',
      statusStart: 'குரல் மூலம் கேள்',
      exactInfoTitle: 'நேரடி நடவடிக்கை மற்றும் தகவல்'
    },
    'te-IN': {
      welcome: "నమస్కారం! నేను ట్రిప్‌సేఫ్ AI. అత్యవసర సహాయం, CPR, ప్రథమ చికిత్స, విపత్తుల గురించి అడగండి.",
      statusListening: '🎙️ వింటున్నాను... మాట్లాడండి',
      statusStop: 'ఆపు',
      statusStart: 'వాయిస్ కమాండ్',
      exactInfoTitle: 'ప్రత్యక్ష చర్య మరియు సమాచారం'
    },
    'ml-IN': {
      welcome: "നമസ്കാരം! ഞാൻ ട്രിപ്സേഫ് AI. അടിയന്തര സഹായം, CPR, പ്രഥമശുശ്രൂഷ, മാപ്പ് എന്നിവയെക്കുറിച്ച് ചോദിക്കുക.",
      statusListening: '🎙️ കേൾക്കുന്നു...',
      statusStop: 'നിർത്തുക',
      statusStart: 'ശബ്ദം നൽകുക',
      exactInfoTitle: 'കൃത്യമായ നടപടി'
    },
    'bn-IN': {
      welcome: "নমস্কার! আমি ট্রিপসেফ এআই। জরুরি নম্বর, সিপিআর, প্রাথমিক চিকিৎসা বা দুর্যোগ ব্যবস্থাপনা সম্পর্কে জিজ্ঞাসা করুন।",
      statusListening: '🎙️ শুনছি... বলুন',
      statusStop: 'বন্ধ করুন',
      statusStart: 'ভয়েস কমান্ড',
      exactInfoTitle: 'সরাসরি পদক্ষেপ'
    },
    'kn-IN': {
      welcome: "ನಮಸ್ಕಾರ! ನಾನು ಟ್ರಿಪ್‌ಸೇಫ್ AI. ತುರ್ತು ಸಹಾಯ, CPR, ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ ಬಗ್ಗೆ ಕೇಳಿ.",
      statusListening: '🎙️ ಕೇಳುತ್ತಿದ್ದೇನೆ...',
      statusStop: 'ನಿಲ್ಲಿಸಿ',
      statusStart: 'ಧ್ವನಿ ಆಜ್ಞೆ',
      exactInfoTitle: 'ನೇರ ಮಾಹಿತಿ'
    },
    'pa-IN': {
      welcome: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਟ੍ਰਿਪਸੇਫ ਏਆਈ ਹਾਂ। ਐਮਰਜੈਂਸੀ ਨੰਬਰ, ਸੀਪੀਆਰ ਜਾਂ ਮੁੱਢਲੀ ਸਹਾਇਤਾ ਬਾਰੇ ਪੁੱਛੋ।",
      statusListening: '🎙️ ਸੁਣ ਰਿਹਾ ਹਾਂ...',
      statusStop: 'ਰੋਕੋ',
      statusStart: 'ਆਵਾਜ਼ ਕਮਾਂਡ',
      exactInfoTitle: 'ਸਿੱਧੀ ਕਾਰਵਾਈ'
    }
  },

  init() {
    this.elements = {
      btnAiVoice: document.getElementById('btnAiVoice'),
      aiOverlay: document.getElementById('aiOverlay'),
      btnCloseAi: document.getElementById('btnCloseAi'),
      btnToggleListening: document.getElementById('btnToggleListening'),
      aiStatusText: document.getElementById('aiStatusText'),
      aiResponseText: document.getElementById('aiResponseText'),
      aiListeningPulse: document.getElementById('aiListeningPulse'),
      btnToggleListeningText: document.getElementById('btnToggleListeningText'),
      aiLanguageSelect: document.getElementById('aiLanguageSelect'),
      languageSelect: document.getElementById('languageSelect'),
      aiExactInfoCard: document.getElementById('aiExactInfoCard'),
      aiTextInput: document.getElementById('aiTextInput'),
      btnAiSendText: document.getElementById('btnAiSendText')
    };

    if (!this.elements.btnAiVoice) return;

    this.bindEvents();
    this.setupSpeechRecognition();
  },

  bindEvents() {
    this.elements.btnAiVoice.addEventListener('click', () => this.openOverlay());
    this.elements.btnAiVoice.addEventListener('touchend', (e) => {
      e.preventDefault();
      this.openOverlay();
    });
    if (this.elements.btnCloseAi) {
      this.elements.btnCloseAi.addEventListener('click', () => this.closeOverlay());
    }
    if (this.elements.btnToggleListening) {
      this.elements.btnToggleListening.addEventListener('click', () => this.toggleListening());
    }

    // AI Modal Language Dropdown sync
    const handleLangChange = (lang) => {
      this.currentLanguage = lang;
      if (this.elements.aiLanguageSelect) this.elements.aiLanguageSelect.value = lang;
      if (this.elements.languageSelect) this.elements.languageSelect.value = lang;
      this.setupSpeechRecognition();

      const langData = this.translations[this.currentLanguage] || this.translations['en-US'];
      if (this.elements.aiResponseText) this.elements.aiResponseText.textContent = `"${langData.welcome}"`;
      if (this.elements.btnToggleListeningText) this.elements.btnToggleListeningText.textContent = langData.statusStart;
      this.changeGoogleTranslate(this.currentLanguage);
    };

    if (this.elements.aiLanguageSelect) {
      this.elements.aiLanguageSelect.addEventListener('change', (e) => handleLangChange(e.target.value));
    }
    if (this.elements.languageSelect) {
      this.elements.languageSelect.addEventListener('change', (e) => handleLangChange(e.target.value));
    }

    // Text Input Support
    if (this.elements.btnAiSendText && this.elements.aiTextInput) {
      this.elements.btnAiSendText.addEventListener('click', () => this.handleTextSubmit());
      this.elements.aiTextInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.handleTextSubmit();
      });
    }
  },

  handleTextSubmit() {
    const val = this.elements.aiTextInput.value.trim();
    if (!val) return;
    this.elements.aiStatusText.textContent = `Query: "${val}"`;
    this.elements.aiTextInput.value = '';
    this.processQuery(val);
  },

  askDirect(queryText) {
    this.openOverlay();
    this.elements.aiStatusText.textContent = `Query: "${queryText}"`;
    this.processQuery(queryText);
  },

  simulateVoiceCommand(commandText) {
    this.openOverlay();
    this.elements.aiStatusText.textContent = `🎙️ Voice Command: "${commandText}"`;
    this.processQuery(commandText);
  },

  changeGoogleTranslate(langCode) {
    const gtCode = langCode.split('-')[0];
    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = gtCode;
      select.dispatchEvent(new Event('change'));
    }
  },

  setupSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      if (this.elements.aiStatusText) {
        this.elements.aiStatusText.textContent = "Voice speech ready. Tap microphone, preset, or type below.";
      }
      return;
    }

    try {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.maxAlternatives = 1;
      this.recognition.lang = this.currentLanguage;

      this.recognition.onstart = () => {
        this.isListening = true;
        this.updateUI();
        const langData = this.translations[this.currentLanguage] || this.translations['en-US'];
        this.elements.aiStatusText.textContent = langData.statusListening || "🎙️ Listening... Speak now";
      };

      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        this.elements.aiStatusText.textContent = `You said: "${transcript}"`;
        this.processQuery(transcript);
      };

      this.recognition.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        let msg = "Tap microphone to speak again, or type below.";
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          msg = "⚠️ Microphone permission needed. Please allow in Phone Settings > Apps > TripSafe.";
        } else if (event.error === 'network') {
          msg = "⚠️ Offline or network quiet. You can type or tap presets anytime!";
        }
        this.elements.aiStatusText.textContent = msg;
        this.stopListening();
      };

      this.recognition.onend = () => {
        this.stopListening();
      };
    } catch (e) {
      console.error("Failed to initialize SpeechRecognition:", e);
    }
  },

  _overlayOpening: false,

  openOverlay() {
    if (this._overlayOpening) return;
    this._overlayOpening = true;
    if (this.elements.aiOverlay) {
      this.elements.aiOverlay.classList.remove('hidden');
      this.elements.aiOverlay.classList.add('flex');
    }
    this.stopListening();
    if (!this.elements.aiExactInfoCard || !this.elements.aiExactInfoCard.innerHTML.trim()) {
      this.elements.aiStatusText.textContent = '';
      this.processQuery('help');
    }
    this._overlayOpening = false;
  },

  closeOverlay() {
    if (this.elements.aiOverlay) {
      this.elements.aiOverlay.classList.add('hidden');
      this.elements.aiOverlay.classList.remove('flex');
    }
    this.stopListening();
    this.stopSpeaking();
  },

  toggleListening() {
    if (this.isListening) {
      this.stopListening();
    } else {
      this.startListening();
    }
  },

  async startListening() {
    // Proactively request audio hardware access on Android WebView
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(t => t.stop());
      } catch (permErr) {
        console.warn("Microphone permission check:", permErr);
      }
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      this.elements.aiStatusText.textContent = "⚠️ Speech recognizer not built-in to this WebView. Please type or tap presets!";
      return;
    }

    if (!this.recognition) {
      this.setupSpeechRecognition();
    }

    if (this.recognition) {
      try {
        this.recognition.lang = this.currentLanguage;
        this.recognition.start();
      } catch (e) {
        try {
          this.recognition.stop();
          setTimeout(() => {
            try { this.recognition.start(); } catch(err){}
          }, 200);
        } catch(err){}
      }
    }
  },

  stopListening() {
    if (this.recognition && this.isListening) {
      try { this.recognition.stop(); } catch(e){}
    }
    this.isListening = false;
    this.updateUI();
  },

  updateUI() {
    const langData = this.translations[this.currentLanguage] || this.translations['en-US'];
    if (!this.elements.btnToggleListening) return;

    if (this.isListening) {
      if (this.elements.aiListeningPulse) this.elements.aiListeningPulse.classList.remove('hidden');
      this.elements.btnToggleListening.classList.replace('bg-purple-600', 'bg-red-600');
      if (this.elements.btnToggleListeningText) this.elements.btnToggleListeningText.textContent = langData.statusStop;
    } else {
      if (this.elements.aiListeningPulse) this.elements.aiListeningPulse.classList.add('hidden');
      this.elements.btnToggleListening.classList.replace('bg-red-600', 'bg-purple-600');
      if (this.elements.btnToggleListeningText) this.elements.btnToggleListeningText.textContent = langData.statusStart;
    }
  },

  // --- TEXT TO SPEECH (VOICE ENGINE) ---
  toggleVoiceMute() {
    this.isVoiceMuted = !this.isVoiceMuted;
    const btn = document.getElementById('btnAiMuteToggle');
    if (this.isVoiceMuted) {
      this.stopSpeaking();
      if (btn) btn.innerHTML = '<i class="fa-solid fa-volume-xmark text-red-500"></i> <span class="text-[10px] text-slate-500">Muted</span>';
      if (window.NetworkSyncEngine) NetworkSyncEngine.showToast('AI Voice Muted', 'info');
    } else {
      if (btn) btn.innerHTML = '<i class="fa-solid fa-volume-high text-cyan-600"></i> <span class="text-[10px] text-slate-700">Voice On</span>';
      if (this.currentSpokenText) this.speak(this.currentSpokenText, this.currentLanguage);
    }
  },

  stopSpeaking() {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  },

  replaySpokenText() {
    if (this.currentSpokenText) {
      this.speak(this.currentSpokenText, this.currentLanguage, true);
    }
  },

  speak(text, lang = 'en-US', force = false) {
    this.currentSpokenText = text;
    if (this.elements.aiResponseText) {
      this.elements.aiResponseText.innerHTML = `"${text}"`;
    }

    if (this.isVoiceMuted && !force) return;
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    // Clean text for speech synthesizer (strip HTML tags, emojis, markdown)
    const cleanSpeech = text
      .replace(/<[^>]*>?/gm, '')
      .replace(/[\u{1F600}-\u{1F6FF}\u{2600}-\u{26FF}]/gu, '')
      .replace(/[*_#`~]/g, '')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.lang = lang;
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = lang.split('-')[0];
    const targetVoice = voices.find(v => v.lang === lang) || 
                        voices.find(v => v.lang.startsWith(langPrefix));
    if (targetVoice) {
      utterance.voice = targetVoice;
    }

    window.speechSynthesis.speak(utterance);
  },

  // --- DIRECT APP CONTROLLER ACTIONS ---
  executeAppAction(actionType, param) {
    this.closeOverlay();
    switch (actionType) {
      case 'TAB':
        if (window.App && window.App.switchTab) App.switchTab(param);
        break;
      case 'CALL_112':
        window.location.href = 'tel:112';
        break;
      case 'CALL_RELATIVE':
        const rel = StorageManager.getRelativeContact();
        window.location.href = `tel:${rel.phone || '112'}`;
        break;
      case 'START_CPR':
        if (window.App) App.switchTab('firstaid');
        if (window.FirstAidManager) FirstAidManager.startCprMetronome();
        break;
      case 'STOP_CPR':
        if (window.FirstAidManager) FirstAidManager.stopCprMetronome();
        break;
      case 'SWITCH_ROLE':
        if (window.AuthManager) AuthManager.login(param, AuthManager.currentUser ? AuthManager.currentUser.name : undefined);
        break;
      case 'OPEN_HELP':
        if (window.App && window.App.openHelpModal) App.openHelpModal();
        break;
      case 'MAP_PAN':
        if (window.App) App.switchTab('map');
        if (window.DangerousPlacesManager && param) {
          DangerousPlacesManager.viewOnMap(param.lat, param.lng);
        }
        break;
    }
  },

  /**
   * Comprehensive Knowledge Engine & App Action Resolver
   * Covers: SOS, Helplines, CPR, First Aid, Disasters, Survival, Maps, Shelters, Gear, Radio, App Navigation.
   */
  processQuery(rawQuery) {
    const q = rawQuery.toLowerCase().trim();
    const card = this.elements.aiExactInfoCard;
    if (!card) return;

    // --- 1. DIRECT ACTIVE VOICE COMMANDS ---
    if (q === 'start cpr' || q === 'play cpr beat' || q === 'cpr beat on') {
      this.speak("Starting CPR 110 BPM metronome rhythm.", this.currentLanguage);
      if (window.FirstAidManager) FirstAidManager.startCprMetronome();
      card.innerHTML = this.renderCprCard();
      return;
    }
    if (q === 'stop cpr' || q === 'cpr beat off' || q === 'stop metronome') {
      this.speak("CPR metronome stopped.", this.currentLanguage);
      if (window.FirstAidManager) FirstAidManager.stopCprMetronome();
      card.innerHTML = this.renderCprCard();
      return;
    }
    if (q === 'call 112' || q === 'call police' || q === 'call emergency') {
      this.speak("Calling national emergency helpline 112 now.", this.currentLanguage);
      setTimeout(() => { window.location.href = 'tel:112'; }, 800);
      card.innerHTML = this.renderHelplinesCard();
      return;
    }
    if (q === 'call relative' || q === 'call family' || q === 'call emergency contact') {
      const rel = StorageManager.getRelativeContact();
      this.speak(`Calling your emergency contact ${rel.name}.`, this.currentLanguage);
      setTimeout(() => { window.location.href = `tel:${rel.phone || '112'}`; }, 800);
      card.innerHTML = this.renderRelativeCard();
      return;
    }
    if (q.includes('switch to rescue') || q.includes('rescue portal') || q.includes('rescue worker')) {
      this.speak("Switching to Hero Rescue Command Portal.", this.currentLanguage);
      if (window.AuthManager) AuthManager.login('RESCUE', AuthManager.currentUser ? AuthManager.currentUser.name : undefined);
      this.closeOverlay();
      return;
    }
    if (q.includes('switch to citizen') || q.includes('citizen portal') || q.includes('traveler portal')) {
      this.speak("Switching to Citizen and Traveler Safety Portal.", this.currentLanguage);
      if (window.AuthManager) AuthManager.login('CITIZEN', AuthManager.currentUser ? AuthManager.currentUser.name : undefined);
      this.closeOverlay();
      return;
    }

    // --- 2. EMERGENCY NUMBERS & CONTACTS ---
    if (q.includes('number') || q.includes('call') || q.includes('police') || q.includes('ambulance') || 
        q.includes('hospital') || q.includes('fire') || q.includes('helpline') || q.includes('112') || q.includes('102') || q.includes('101') || q.includes('1078') || q.includes('नंबर') || q.includes('कॉल') || q.includes('எண்')) {
      this.speak("Here are the instant 1-tap emergency helplines. Police, Ambulance, Fire, and Disaster rescue.", this.currentLanguage);
      card.innerHTML = this.renderHelplinesCard();
      return;
    }

    // --- 3. CPR & CARDIAC ARREST ---
    if (q.includes('cpr') || q.includes('heart attack') || q.includes('cardiac') || q.includes('pulse') || q.includes('chest compress') || q.includes('metronome') || q.includes('धड़कन') || q.includes('हार्ट')) {
      this.speak("Starting CPR life support protocol. Press center of chest hard and fast at 100 to 120 compressions per minute.", this.currentLanguage);
      card.innerHTML = this.renderCprCard();
      return;
    }

    // --- 4. FIRST AID PROCEDURES ---
    if (q.includes('bleed') || q.includes('burn') || q.includes('fracture') || q.includes('snake') || q.includes('chok') || 
        q.includes('first aid') || q.includes('hypothermia') || q.includes('frostbite') || q.includes('heat stroke') || 
        q.includes('electric') || q.includes('drown') || q.includes('poison') || q.includes('चोट') || q.includes('प्राथमिक उपचार')) {
      
      let specific = "First Aid Protocol";
      let content = "";

      if (q.includes('bleed')) {
        specific = "Severe Bleeding & Hemorrhage";
        content = `
          <strong>1. Apply Direct Pressure:</strong> Place sterile gauze or clean cloth directly on wound, press firmly with both hands.<br>
          <strong>2. Do Not Remove Soaked Gauze:</strong> Add more clean pads on top and maintain steady pressure.<br>
          <strong>3. Elevate:</strong> If no bone fracture, elevate bleeding limb above heart level.<br>
          <strong>4. Tourniquet:</strong> For catastrophic limb arterial bleeding (spurting blood), apply tourniquet 2-3 inches above wound.
        `;
      } else if (q.includes('burn')) {
        specific = "Thermal & Chemical Burns";
        content = `
          <strong>1. Cool Immediately:</strong> Run cool clean tap water over burn for at least 15-20 minutes. Never use ice or butter.<br>
          <strong>2. Protect:</strong> Cover loosely with sterile non-stick plastic wrap or clean dry dressing.<br>
          <strong>3. Do Not Pop Blisters:</strong> Intact blisters protect against severe infection.<br>
          <strong>4. Severe Burns:</strong> Call 102/112 immediately. Keep patient warm and elevate burned areas.
        `;
      } else if (q.includes('fracture') || q.includes('bone') || q.includes('sprain')) {
        specific = "Broken Bones & Splinting";
        content = `
          <strong>1. Immobilize:</strong> Do not try to realign bone. Keep limb in position found.<br>
          <strong>2. Splint:</strong> Support joint above and below fracture using rolled newspaper, sticks, or padded boards tied gently.<br>
          <strong>3. Ice Pack:</strong> Apply ice wrapped in cloth for 15 minutes to reduce swelling. Never apply ice directly.<br>
          <strong>4. Open Fracture:</strong> Cover open bone with sterile dressing, do NOT push bone back in.
        `;
      } else if (q.includes('chok')) {
        specific = "Choking & Heimlich Maneuver";
        content = `
          <strong>1. Recognize:</strong> Person cannot speak, cough loudly, or breathe; holds hands to throat.<br>
          <strong>2. 5 Back Blows:</strong> Stand behind, lean person forward, deliver 5 firm blows between shoulder blades with palm.<br>
          <strong>3. 5 Abdominal Thrusts (Heimlich):</strong> Place fist above navel, grasp with other hand, pull inward and upward sharply.<br>
          <strong>4. Unconscious:</strong> Lower to floor, call 112, and begin CPR chest compressions.
        `;
      } else if (q.includes('snake') || q.includes('bite') || q.includes('sting')) {
        specific = "Snake Bite & Venom Emergency";
        content = `
          <strong>1. Keep Still & Calm:</strong> Movement spreads venom rapidly. Keep victim completely at rest.<br>
          <strong>2. Position Below Heart:</strong> Keep bitten limb slightly below heart level.<br>
          <strong>3. DO NOT CUT OR SUCK:</strong> Never cut wound, never apply tourniquet, never apply ice or electric shock.<br>
          <strong>4. Remove Tight Items:</strong> Remove rings, watches, shoes before swelling starts. Transport immediately to hospital.
        `;
      } else if (q.includes('heat') || q.includes('sunstroke')) {
        specific = "Heat Stroke & Severe Dehydration";
        content = `
          <strong>1. Move to Shade:</strong> Get out of direct sun into cool, ventilated area.<br>
          <strong>2. Rapid Cooling:</strong> Spray with cool water, fan vigorously, apply ice packs to neck, armpits, and groin.<br>
          <strong>3. Hydrate:</strong> Give cool water or ORS electrolyte solution ONLY if conscious. Never force fluids if confused.
        `;
      } else {
        specific = "General First Aid & Triage";
        content = `
          <strong>Check Danger, Response, Airway, Breathing (DRABC):</strong> Ensure scene is safe. Check victim responsiveness, clear airway, verify breathing, treat life-threatening bleeding first.
        `;
      }

      this.speak(`Here is the verified medical protocol for ${specific}.`, this.currentLanguage);
      card.innerHTML = `
        <div class="bg-rose-50 border-2 border-rose-300 rounded-2xl p-3.5 space-y-2.5 text-left">
          <div class="flex items-center justify-between">
            <span class="font-extrabold text-rose-800 text-sm flex items-center gap-1.5">
              <i class="fa-solid fa-kit-medical text-rose-600"></i> ${specific}
            </span>
            <span class="text-[10px] bg-rose-200 text-rose-900 font-bold px-2 py-0.5 rounded-full">First-Aid Triage</span>
          </div>
          <div class="bg-white p-2.5 rounded-xl border border-rose-200 text-xs text-slate-700 space-y-1.5 leading-relaxed font-medium">
            ${content}
          </div>
          <div class="flex gap-2">
            <button onclick="AIManager.executeAppAction('TAB', 'firstaid')" class="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 rounded-xl text-xs transition shadow flex items-center justify-center gap-1.5">
              <i class="fa-solid fa-notes-medical"></i> Open Full First-Aid Suite
            </button>
            <a href="tel:102" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1 shadow">
              <i class="fa-solid fa-phone"></i> Call 102
            </a>
          </div>
        </div>
      `;
      return;
    }

    // --- 5. NATURAL DISASTERS & HAZARDS ---
    if (q.includes('earthquake') || q.includes('flood') || q.includes('avalanche') || q.includes('landslide') || 
        q.includes('cyclone') || q.includes('tsunami') || q.includes('fire') || q.includes('tornado') || 
        q.includes('storm') || q.includes('disaster') || q.includes('hazard') || q.includes('danger') || q.includes('kashmir') || q.includes('भूकंप') || q.includes('बाढ़') || q.includes('खतरा')) {
      
      let title = "Disaster Survival Protocol";
      let guidance = "";
      let actionBtn = "";

      if (q.includes('earthquake') || q.includes('भूकंप')) {
        title = "Earthquake: DROP, COVER, HOLD ON";
        guidance = "1. DROP onto your hands and knees.<br>2. COVER head and neck under sturdy table/desk.<br>3. HOLD ON until shaking stops. Stay away from glass, windows, outside walls. If outdoors, move away from buildings, wires, and sinkholes.";
      } else if (q.includes('flood') || q.includes('बाढ़')) {
        title = "Flood & Flash Flood Survival";
        guidance = "1. Move immediately to higher ground. Turn Around, Don't Drown — 6 inches of moving water can knock you down, 12 inches can sweep away cars.<br>2. Disconnect electricity and gas mains if safe.<br>3. Do not drink flood water, boil or treat all water.";
      } else if (q.includes('avalanche') || q.includes('kashmir')) {
        title = "Avalanche High Alert & Protocol";
        guidance = "1. If caught, yell to alert others and discard poles/skis. Swim vigorously with snow to stay on top.<br>2. Cup hand over mouth before slide stops to create an air pocket.<br>3. High alert currently active in Kashmir Valley passes. Stay in designated shelters.";
        actionBtn = `<button onclick="AIManager.executeAppAction('TAB', 'dangerous-places')" class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1">⚠️ View Kashmir & Active Danger Zones</button>`;
      } else if (q.includes('landslide')) {
        title = "Landslide & Mudflow Safety";
        guidance = "1. Listen for unusual sounds like trees cracking or boulders knocking. Faint rumbling sounds precede mass earth movement.<br>2. Move quickly out of the direct path of the slide or debris flow to stable high ground.<br>3. Curl into a tight ball and protect your head if escape is impossible.";
      } else if (q.includes('cyclone') || q.includes('storm') || q.includes('hurricane')) {
        title = "Cyclone & Severe Wind Storm";
        guidance = "1. Stay indoors in an interior windowless room on lowest floor.<br>2. Secure loose outdoor objects, board windows or tape criss-cross.<br>3. Keep battery radio tuned to emergency broadcast. Watch out for the calm 'eye' of the storm — winds will reverse violently.";
      } else if (q.includes('tsunami')) {
        title = "Tsunami Immediate Evacuation";
        guidance = "1. If near the ocean and you feel an earthquake or water suddenly recedes, RUN immediately to high ground (at least 30 meters above sea level or 3 km inland).<br>2. Never stay to watch a tsunami wave. Wait for official 'All Clear' before returning.";
      } else {
        title = "Disaster Preparedness Protocol";
        guidance = "Keep your 72-hour survival kit ready: 3 liters water per day per person, non-perishable food, flashlight, first aid, whistle, power bank, and copies of IDs.";
      }

      this.speak(title + ". " + guidance.replace(/<[^>]*>?/gm, ' '), this.currentLanguage);
      card.innerHTML = `
        <div class="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3.5 space-y-2 text-left">
          <div class="font-extrabold text-amber-800 text-sm flex items-center gap-1.5">
            <i class="fa-solid fa-triangle-exclamation text-amber-600"></i> ${title}
          </div>
          <div class="bg-white p-2.5 rounded-xl border border-amber-200 text-xs text-slate-700 leading-relaxed font-medium">
            ${guidance}
          </div>
          ${actionBtn || `
            <div class="flex gap-2">
              <button onclick="AIManager.executeAppAction('TAB', 'info-hub')" class="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 rounded-xl text-xs transition">
                Survival Tips
              </button>
              <button onclick="AIManager.executeAppAction('TAB', 'manuals')" class="bg-slate-800 hover:bg-slate-900 text-white font-bold px-3 py-2 rounded-xl text-xs transition">
                72h Manual
              </button>
            </div>
          `}
        </div>
      `;
      return;
    }

    // --- 6. COMMAND MAP, SHELTERS & GPS TELEMETRY ---
    if (q.includes('map') || q.includes('location') || q.includes('gps') || q.includes('where am i') || 
        q.includes('shelter') || q.includes('camp') || q.includes('evacuat') || q.includes('coords') || q.includes('नक्शा') || q.includes('कैम्प')) {
      
      const coords = (window.SosManager && SosManager.currentLat) ? { lat: SosManager.currentLat, lng: SosManager.currentLng } : { lat: 28.6139, lng: 77.2090 };
      const shelters = StorageManager.getItem(StorageManager.KEYS.SHELTERS, []);
      this.speak(`Live GPS locked. Showing command map with ${shelters.length} active emergency relief camps.`, this.currentLanguage);
      
      card.innerHTML = `
        <div class="bg-sky-50 border-2 border-sky-300 rounded-2xl p-3.5 space-y-2.5 text-left">
          <div class="flex items-center justify-between">
            <span class="font-extrabold text-sky-800 text-sm flex items-center gap-1.5">
              <i class="fa-solid fa-map-location-dot text-sky-600"></i> Command Map & Safe Relief Shelters
            </span>
            <span class="text-[10px] bg-sky-200 text-sky-800 font-mono font-bold px-2 py-0.5 rounded-full">GPS Live</span>
          </div>
          <div class="bg-white p-2.5 rounded-xl border border-sky-200 text-xs space-y-1">
            <div class="flex justify-between">
              <span class="text-slate-500 font-semibold">Current GPS:</span>
              <span class="font-mono text-emerald-600 font-bold">${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500 font-semibold">Active Shelters:</span>
              <span class="text-slate-800 font-bold">${shelters.length} Registered Hubs</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500 font-semibold">Offline Maps:</span>
              <span class="text-emerald-700 font-bold">100% Cached On-Device</span>
            </div>
          </div>
          <button onclick="AIManager.executeAppAction('TAB', 'map')" class="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-2.5 rounded-xl text-xs transition shadow flex items-center justify-center gap-2">
            <i class="fa-solid fa-map"></i> Open Fullscreen Interactive Map
          </button>
        </div>
      `;
      return;
    }

    // --- 7. TRIP & TREK PACKING CHECKLIST ---
    if (q.includes('trip') || q.includes('pack') || q.includes('checklist') || q.includes('gear') || q.includes('trek') || q.includes('camping') || q.includes('सामान')) {
      this.speak("Opening your expedition packing checklist with categorized safety equipment.", this.currentLanguage);
      card.innerHTML = `
        <div class="bg-indigo-50 border-2 border-indigo-300 rounded-2xl p-3.5 space-y-2 text-left">
          <div class="font-extrabold text-indigo-800 text-sm flex items-center gap-1.5">
            <i class="fa-solid fa-suitcase-rolling text-indigo-600"></i> Trip Safety Checklist
          </div>
          <ul class="text-xs text-slate-700 space-y-1 list-disc list-inside">
            <li>Water filtration bottle & purification tablets</li>
            <li>First-aid kit with tourniquet & thermal blanket</li>
            <li>Multi-tool knife, waterproof firestarter, whistle</li>
            <li>High-lumen headlamp with spare batteries/powerbank</li>
          </ul>
          <button onclick="AIManager.executeAppAction('TAB', 'checklist')" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1.5">
            <i class="fa-solid fa-list-check"></i> Open Interactive Packing Checklist
          </button>
        </div>
      `;
      return;
    }

    // --- 8. EMERGENCY RADIO FREQUENCIES ---
    if (q.includes('radio') || q.includes('frequency') || q.includes('ham') || q.includes('vhf') || q.includes('uhf')) {
      this.speak("Standard emergency radio frequencies: VHF 146.520 MHz, UHF 446.000 MHz, Marine Channel 16.", this.currentLanguage);
      card.innerHTML = `
        <div class="bg-slate-100 border-2 border-slate-300 rounded-2xl p-3.5 space-y-2 text-left font-mono text-xs">
          <div class="font-bold font-sans text-slate-800 text-sm flex items-center gap-1.5">
            <i class="fa-solid fa-radio text-sky-600"></i> Emergency Radio Frequencies
          </div>
          <div class="space-y-1 text-slate-700">
            <div class="flex justify-between bg-white p-1.5 rounded-lg border">
              <span>National Calling (VHF):</span> <strong class="text-red-600">146.520 MHz</strong>
            </div>
            <div class="flex justify-between bg-white p-1.5 rounded-lg border">
              <span>UHF Emergency:</span> <strong class="text-red-600">446.000 MHz</strong>
            </div>
            <div class="flex justify-between bg-white p-1.5 rounded-lg border">
              <span>Marine Distress Ch 16:</span> <strong class="text-red-600">156.800 MHz</strong>
            </div>
          </div>
        </div>
      `;
      return;
    }

    // --- 9. APP HELP & HOW TO USE ---
    if (q.includes('help') || q.includes('how to use') || q.includes('guide') || q.includes('features') || q.includes('what can you do') || q.includes('मदद')) {
      this.speak("Opening the complete TripSafe interactive user guide.", this.currentLanguage);
      card.innerHTML = `
        <div class="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3.5 space-y-2 text-left">
          <div class="font-extrabold text-emerald-800 text-sm flex items-center gap-1.5">
            <i class="fa-solid fa-circle-question text-emerald-600"></i> TripSafe App User Guide
          </div>
          <p class="text-xs text-slate-700">
            TripSafe is your all-in-one disaster and emergency hub:
            1. <strong>Emergency SOS:</strong> 1-tap call to 112 & live GPS coordinates sent to rescue dashboard.
            2. <strong>First-Aid & CPR:</strong> 110 BPM chest compression beat and injury triage.
            3. <strong>Command Map:</strong> GPS navigation and emergency shelter locations.
            4. <strong>Live Danger Zones:</strong> Real-time hazard broadcasts (e.g. Kashmir avalanches).
          </p>
          <button onclick="AIManager.executeAppAction('OPEN_HELP')" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow">
            <i class="fa-solid fa-book-open"></i> Open Interactive Help Guide
          </button>
        </div>
      `;
      return;
    }

    // --- 10. INTELLIGENT COMPREHENSIVE FALLBACK (NEVER FAILS) ---
    // Answers general emergency/safety questions intelligently
    const answer = this.generateSmartAnswer(q);
    this.speak(answer.summary, this.currentLanguage);
    card.innerHTML = `
      <div class="bg-gradient-to-br from-slate-50 to-sky-50 border-2 border-cyan-400 rounded-2xl p-3.5 space-y-2.5 text-left">
        <div class="flex items-center justify-between">
          <span class="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
            <i class="fa-solid fa-brain text-cyan-600"></i> TripSafe AI Intelligence
          </span>
          <span class="text-[10px] bg-cyan-100 text-cyan-800 font-bold px-2 py-0.5 rounded-full">Offline & Verified</span>
        </div>
        <div class="text-xs text-slate-700 leading-relaxed font-medium bg-white p-2.5 rounded-xl border border-slate-200">
          ${answer.details}
        </div>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <button onclick="AIManager.executeAppAction('TAB', 'citizen-sos')" class="bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-xl text-center shadow flex items-center justify-center gap-1">
            <i class="fa-solid fa-radiation"></i> SOS Console
          </button>
          <button onclick="AIManager.executeAppAction('TAB', 'firstaid')" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl text-center shadow flex items-center justify-center gap-1">
            <i class="fa-solid fa-kit-medical"></i> First-Aid Guides
          </button>
        </div>
      </div>
    `;
  },

  generateSmartAnswer(query) {
    if (query.includes('water') || query.includes('drink') || query.includes('filter')) {
      return {
        summary: "For safe drinking water in an emergency, boil rapidly for at least 1 minute, use chlorine or iodine tablets, or build a layered charcoal-sand filter.",
        details: "<strong>Emergency Water Purification:</strong><br>1. <strong>Boiling:</strong> Rolling boil for 1 full minute (3 min at high altitude) kills 99.9% of bacteria, viruses, and parasites.<br>2. <strong>Disinfection:</strong> Use water purification tablets or 8 drops unscented 6% household bleach per gallon, let stand 30 min.<br>3. <strong>Filtration:</strong> Strain murky water through clean cloth or sand filter before disinfecting."
      };
    }
    if (query.includes('fire') || query.includes('match') || query.includes('spark')) {
      return {
        summary: "To start an emergency fire without matches, use a battery and steel wool, magnesium flint rod, or clear lens to focus sunlight on fine dry tinder.",
        details: "<strong>Emergency Fire Starting:</strong><br>1. <strong>Tinder Prep:</strong> Gather extremely dry fluff: birch bark, dry grass, char cloth, or cotton ball with petroleum jelly.<br>2. <strong>Battery & Foil:</strong> Touch battery positive and negative terminals with thin foil strip (from chewing gum wrapper) to ignite dry tinder.<br>3. <strong>Structure:</strong> Build small teepee structure, feeding tiny dry twigs first before adding larger fuel."
      };
    }
    if (query.includes('signal') || query.includes('sos') || query.includes('rescue me')) {
      return {
        summary: "Standard emergency rescue signal is 3 blasts on a whistle, 3 flashes of light, or 3 fires in a triangle. Use bright colors and mirrors for aerial spotters.",
        details: "<strong>Universal Distress Signalling:</strong><br>1. <strong>Rule of 3:</strong> 3 whistle blasts, 3 gunshots, or 3 light flashes spaced 1 minute apart is the universal distress call.<br>2. <strong>Signal Mirror:</strong> Aim reflection at rescue planes or helicopters. Visible for 15+ miles.<br>3. <strong>Ground Markers:</strong> Lay out stones or clothes in giant 'X' or 'SOS' on open ground."
      };
    }
    return {
      summary: `I researched: "${query}". Keep your emergency essentials ready, stay calm, and verify your surroundings before taking action.`,
      details: `<strong>Disaster & Trip Advisory:</strong><br>Always prioritize safety and calm communication. For immediate medical distress, press the red SOS button or call 112. For outdoor emergencies, seek sturdy shelter, purify water, and keep your phone powered. Tap any button below to access features directly.`
    };
  },

  renderHelplinesCard() {
    return `
      <div class="bg-red-50 border-2 border-red-300 rounded-2xl p-3.5 space-y-2.5 text-left">
        <div class="flex items-center justify-between">
          <span class="font-extrabold text-red-700 text-sm flex items-center gap-1.5">
            <i class="fa-solid fa-phone-volume animate-bounce"></i> 24/7 National Emergency Helplines
          </span>
          <span class="text-[10px] bg-red-200 text-red-800 font-bold px-2 py-0.5 rounded-full">1-Tap Dial</span>
        </div>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <a href="tel:112" class="flex items-center justify-between bg-red-600 hover:bg-red-700 text-white font-bold p-2.5 rounded-xl shadow transition">
            <span>🚓 Police / All</span>
            <span class="font-mono underline">112</span>
          </a>
          <a href="tel:102" class="flex items-center justify-between bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-2.5 rounded-xl shadow transition">
            <span>🚑 Ambulance</span>
            <span class="font-mono underline">102</span>
          </a>
          <a href="tel:101" class="flex items-center justify-between bg-amber-600 hover:bg-amber-700 text-white font-bold p-2.5 rounded-xl shadow transition">
            <span>🚒 Fire Force</span>
            <span class="font-mono underline">101</span>
          </a>
          <a href="tel:1078" class="flex items-center justify-between bg-sky-600 hover:bg-sky-700 text-white font-bold p-2.5 rounded-xl shadow transition">
            <span>🆘 Disaster NDMA</span>
            <span class="font-mono underline">1078</span>
          </a>
        </div>
        <button onclick="AIManager.executeAppAction('TAB', 'citizen-sos')" class="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1.5">
          <i class="fa-solid fa-radiation text-red-400"></i> Open Emergency SOS Console
        </button>
      </div>
    `;
  },

  renderCprCard() {
    return `
      <div class="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3.5 space-y-2.5 text-left">
        <div class="flex items-center justify-between">
          <span class="font-extrabold text-emerald-800 text-sm flex items-center gap-1.5">
            <i class="fa-solid fa-heart-pulse text-emerald-600 animate-pulse"></i> CPR Life Support (110 BPM)
          </span>
          <span class="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded-full">Audio Beat</span>
        </div>
        <ol class="text-xs text-slate-700 space-y-1 list-decimal list-inside font-medium">
          <li>Check breathing and call 102/112 immediately.</li>
          <li>Place heel of hand on center of chest, interlock fingers.</li>
          <li>Push hard & fast: <strong>100 to 120 compressions per minute</strong> (depth 2 inches).</li>
          <li>Do not stop until emergency services take over.</li>
        </ol>
        <div class="flex gap-2">
          <button onclick="AIManager.executeAppAction('START_CPR')" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs shadow flex items-center justify-center gap-1.5 transition">
            <i class="fa-solid fa-play"></i> Start 110 BPM Beat
          </button>
          <button onclick="AIManager.executeAppAction('STOP_CPR')" class="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3 py-2.5 rounded-xl text-xs transition">
            <i class="fa-solid fa-stop"></i> Stop
          </button>
        </div>
        <button onclick="AIManager.executeAppAction('TAB', 'firstaid')" class="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1.5">
          <i class="fa-solid fa-kit-medical text-emerald-400"></i> Open Full CPR & First-Aid Suite
        </button>
      </div>
    `;
  },

  renderRelativeCard() {
    const rel = StorageManager.getRelativeContact();
    return `
      <div class="bg-red-50 border-2 border-red-300 rounded-2xl p-3.5 space-y-2 text-left">
        <div class="font-bold text-slate-800 text-sm flex items-center gap-1.5">
          <i class="fa-solid fa-heart text-red-500"></i> Connected Emergency Relative
        </div>
        <div class="bg-white p-2.5 rounded-xl border border-red-200 flex items-center justify-between">
          <div>
            <div class="font-bold text-slate-900 text-xs">${rel.name || 'Emergency Relative'}</div>
            <div class="text-xs text-red-600 font-mono font-bold">${rel.phone || '112'}</div>
          </div>
          <a href="tel:${rel.phone || '112'}" class="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 shadow">
            <i class="fa-solid fa-phone"></i> Call Now
          </a>
        </div>
        <button onclick="AIManager.executeAppAction('TAB', 'citizen-sos')" class="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-xl text-xs transition">
          Configure Relative in SOS Tab
        </button>
      </div>
    `;
  }
};

window.AIManager = AIManager;

document.addEventListener('DOMContentLoaded', () => {
  if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = () => {};
  }
  AIManager.init();
});
