import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import { createPcmBlob, decodePcmToAudioBuffer, base64ToBytes } from '../utils/audio';

interface LiveConfig {
  systemInstruction: string;
  onTranscript: (text: string, isUser: boolean, isFinal: boolean) => void;
  onClose: () => void;
  onError: (error: Error) => void;
  onOpen: () => void;
  onInterrupted: () => void;
  onSilentReconnect: () => void;
  onToolCall?: (toolCall: any) => Promise<any>;
}

export class GeminiLiveService {
  private sessionPromise: Promise<any> | null = null;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private inputSource: MediaStreamAudioSourceNode | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private nextStartTime = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private currentInputTranscription = '';
  private currentOutputTranscription = '';
  private isConnected = false;
  private isHandshakeComplete = false;
  private mediaStream: MediaStream | null = null;
  private currentConfig: LiveConfig | null = null;
  private reconnectAttempts = 0;
  private MAX_RECONNECT_ATTEMPTS = 15;
  
  private conversationHistory: { role: string; text: string }[] = [];

  public async connect(config: LiveConfig) {
    this.currentConfig = config;
    this.reconnectAttempts = 0;
    this.conversationHistory = [];
    await this.internalConnect();
  }

  private async internalConnect() {
    if (!this.currentConfig) return;
    const config = this.currentConfig;

    let dynamicInstruction = config.systemInstruction;
    if (this.conversationHistory.length > 0) {
      const historySummary = this.conversationHistory
        .slice(-10)
        .map(h => `${h.role}: ${h.text}`)
        .join('\n');
      
      dynamicInstruction = `${config.systemInstruction}
      
      [RECON_LOCK: Call recovery active. Resume flow without re-introduction.
      RECENT HISTORY:
      ${historySummary}]`;
    }

    try {
      // Use process.env.API_KEY directly when initializing the @google/genai client instance
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
      
      if (!this.inputAudioContext) this.inputAudioContext = new AudioContextClass({ sampleRate: 16000 });
      if (!this.outputAudioContext) this.outputAudioContext = new AudioContextClass({ sampleRate: 24000 });

      if (!this.mediaStream) {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      this.isHandshakeComplete = false;
      this.sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            this.sessionPromise?.then(() => {
              this.isConnected = true;
              this.isHandshakeComplete = true; 
              this.reconnectAttempts = 0;
              this.setupMicrophone();
              config.onOpen();
            });
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Tool Calls
            if (message.toolCall && config.onToolCall) {
              for (const fc of message.toolCall.functionCalls) {
                const result = await config.onToolCall(fc);
                this.sessionPromise?.then(session => {
                  // Follow guidelines for sendToolResponse structure (object, not array)
                  session.sendToolResponse({
                    functionResponses: {
                      id: fc.id,
                      name: fc.name,
                      response: { result: result || "ok" }
                    }
                  });
                });
              }
            }

            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && this.outputAudioContext) {
              this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);
              const audioBuffer = await decodePcmToAudioBuffer(base64ToBytes(base64Audio), this.outputAudioContext, 24000, 1);
              const source = this.outputAudioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(this.outputAudioContext.destination);
              source.addEventListener('ended', () => this.sources.delete(source));
              source.start(this.nextStartTime);
              this.nextStartTime += audioBuffer.duration;
              this.sources.add(source);
            }

            if (message.serverContent?.interrupted) {
              this.stopAllAudioOutput();
              config.onInterrupted();
            }

            if (message.serverContent?.outputTranscription) {
              this.currentOutputTranscription += message.serverContent.outputTranscription.text;
              config.onTranscript(this.currentOutputTranscription, false, false);
            } else if (message.serverContent?.inputTranscription) {
              this.currentInputTranscription += message.serverContent.inputTranscription.text;
              config.onTranscript(this.currentInputTranscription, true, false);
            }

            if (message.serverContent?.turnComplete) {
              if (this.currentInputTranscription.trim()) this.conversationHistory.push({ role: 'User', text: this.currentInputTranscription.trim() });
              if (this.currentOutputTranscription.trim()) this.conversationHistory.push({ role: 'AI', text: this.currentOutputTranscription.trim() });
              config.onTranscript(this.currentInputTranscription, true, true);
              config.onTranscript(this.currentOutputTranscription, false, true);
              this.currentInputTranscription = '';
              this.currentOutputTranscription = '';
            }
          },
          onerror: (e: any) => this.handleSilentReconnect(),
          onclose: (e: CloseEvent) => {
            if (e.code === 1006 || e.code === 1011 || e.code === 1001) {
              this.handleSilentReconnect();
            } else if (e.code !== 1000) {
              config.onError(new Error(`Session ended (Code: ${e.code})`));
            } else {
              config.onClose();
            }
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          tools: [{
            functionDeclarations: [{
              name: 'closeSession',
              description: 'Call this function ONLY after providing the final summary feedback to the user to end the call automatically.',
              // Use Type.OBJECT instead of string literal 'OBJECT' to fix line 152 error
              parameters: { type: Type.OBJECT, properties: {} }
            }]
          }],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: dynamicInstruction,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
      });

    } catch (err: any) {
      this.handleSilentReconnect();
    }
  }

  private handleSilentReconnect() {
    if (!this.isConnected && this.reconnectAttempts > 0) return;
    this.isConnected = false;
    this.isHandshakeComplete = false;
    if (this.reconnectAttempts < this.MAX_RECONNECT_ATTEMPTS) {
      this.reconnectAttempts++;
      this.currentConfig?.onSilentReconnect();
      if (this.scriptProcessor) {
        this.scriptProcessor.disconnect();
        this.scriptProcessor = null;
      }
      setTimeout(() => this.internalConnect(), 500);
    } else {
      this.currentConfig?.onError(new Error("Connection unstable. Please check your network."));
    }
  }

  private stopAllAudioOutput() {
    this.sources.forEach(s => { try { s.stop(); } catch(e) {} });
    this.sources.clear();
    this.nextStartTime = 0;
  }

  private setupMicrophone() {
    if (!this.inputAudioContext || !this.mediaStream || this.scriptProcessor) return;
    this.inputSource = this.inputAudioContext.createMediaStreamSource(this.mediaStream);
    this.scriptProcessor = this.inputAudioContext.createScriptProcessor(16384, 1, 1);
    this.scriptProcessor.onaudioprocess = (e) => {
      if (!this.isConnected || !this.isHandshakeComplete || !this.sessionPromise) return;
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmBlob = createPcmBlob(inputData);
      // To prevent a race condition between the live session connection and data streaming, you must initiate sendRealtimeInput after live.connect call resolves.
      this.sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob })).catch(() => {});
    };
    this.inputSource.connect(this.scriptProcessor);
    this.scriptProcessor.connect(this.inputAudioContext.destination);
  }

  public async disconnect() {
    this.isConnected = false;
    this.isHandshakeComplete = false;
    this.currentConfig = null;
    this.conversationHistory = [];
    if (this.sessionPromise) {
      try { const s = await this.sessionPromise; s.close(); } catch (e) {}
      this.sessionPromise = null;
    }
    this.scriptProcessor?.disconnect();
    this.inputSource?.disconnect();
    this.scriptProcessor = null;
    this.inputSource = null;
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(t => t.stop());
      this.mediaStream = null;
    }
    this.stopAllAudioOutput();
    await this.inputAudioContext?.close().catch(() => {});
    await this.outputAudioContext?.close().catch(() => {});
    this.inputAudioContext = null;
    this.outputAudioContext = null;
  }
}