export interface PlayItem {
  id: string;
  text: string;
  audioUrl?: string;
}

export interface TTSCallbacks {
  onStart?: (id: string, index: number) => void;
  onEnd?: (id: string, index: number) => void;
  onFinish?: () => void;
  onError?: (err: string) => void;
}

class SpeechService {
  private isStopped = true;
  private isPaused = false;
  private currentAudio: HTMLAudioElement | null = null;
  private currentIndex = 0;
  private queue: PlayItem[] = [];
  private rate = 0.95;
  private voiceURI = '';
  private repeatMode: 'none' | 'one' | 'all' = 'none';
  private repeatPauseEnabled = false;
  private gapTimer: ReturnType<typeof setTimeout> | null = null;
  private callbacks: TTSCallbacks = {};

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public getEnglishVoices(): SpeechSynthesisVoice[] {
    if (!this.isSupported()) return [];
    const voices = window.speechSynthesis.getVoices();
    return voices
      .filter((v) => v.lang.toLowerCase().startsWith('en'))
      .sort((a, b) => {
        const aScore = a.lang === 'en-US' || a.lang === 'en-GB' ? 0 : 1;
        const bScore = b.lang === 'en-US' || b.lang === 'en-GB' ? 0 : 1;
        return aScore - bScore;
      });
  }

  public setConfig(rate: number, voiceURI: string): void {
    this.rate = rate;
    this.voiceURI = voiceURI;
    if (this.currentAudio) {
      this.currentAudio.playbackRate = rate;
    }
  }

  public setRepeatMode(mode: 'none' | 'one' | 'all'): void {
    this.repeatMode = mode;
  }

  public setRepeatPause(enabled: boolean): void {
    this.repeatPauseEnabled = enabled;
  }

  private scheduleNext(textLength: number, advance: boolean): void {
    if (this.gapTimer) {
      clearTimeout(this.gapTimer);
      this.gapTimer = null;
    }
    if (advance) {
      this.currentIndex += 1;
    }
    if (this.repeatPauseEnabled) {
      // Give learner ~1.5x sentence time to speak aloud (1.8s - 6s)
      const delay = Math.min(6000, Math.max(1800, textLength * 65));
      this.gapTimer = setTimeout(() => {
        this.gapTimer = null;
        this.playCurrent();
      }, delay);
    } else {
      this.playCurrent();
    }
  }

  public playSingle(item: PlayItem, callbacks: TTSCallbacks = {}): void {
    this.playQueue([item], 0, callbacks);
  }

  public playQueue(
    items: PlayItem[],
    startIndex = 0,
    callbacks: TTSCallbacks = {}
  ): void {
    this.stop();
    if (!items.length) return;
    this.queue = items;
    this.currentIndex = Math.max(0, Math.min(startIndex, items.length - 1));
    this.callbacks = callbacks;
    this.isStopped = false;
    this.isPaused = false;
    this.playCurrent();
  }

  private playCurrent(): void {
    if (this.isStopped) return;
    if (this.currentIndex >= this.queue.length) {
      if (this.repeatMode === 'all') {
        this.currentIndex = 0;
      } else {
        this.isStopped = true;
        this.callbacks.onFinish?.();
        return;
      }
    }

    const item = this.queue[this.currentIndex];
    this.callbacks.onStart?.(item.id, this.currentIndex);

    // Prefer pre-generated MP3 audio if available
    if (item.audioUrl) {
      const audio = new Audio(item.audioUrl);
      audio.playbackRate = this.rate;
      this.currentAudio = audio;
      audio.onended = () => {
        if (this.isStopped) return;
        this.callbacks.onEnd?.(item.id, this.currentIndex);
        this.scheduleNext(item.text.length, this.repeatMode !== 'one');
      };
      audio.onerror = () => {
        // Fallback to browser TTS if MP3 fails to load
        this.currentAudio = null;
        this.speakWithTTS(item);
      };
      audio.play().catch(() => {
        this.currentAudio = null;
        this.speakWithTTS(item);
      });
      return;
    }

    this.speakWithTTS(item);
  }

  private speakWithTTS(item: PlayItem): void {
    if (!this.isSupported()) {
      this.callbacks.onError?.('เบราว์เซอร์นี้ไม่รองรับการอ่านออกเสียง (SpeechSynthesis)');
      this.isStopped = true;
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(item.text);
    utterance.lang = 'en-US';
    utterance.rate = this.rate;

    const voices = this.getEnglishVoices();
    if (this.voiceURI) {
      const match = voices.find((v) => v.voiceURI === this.voiceURI);
      if (match) utterance.voice = match;
    } else if (voices.length > 0) {
      utterance.voice = voices[0];
    }

    utterance.onend = () => {
      if (this.isStopped) return;
      this.callbacks.onEnd?.(item.id, this.currentIndex);
      this.scheduleNext(item.text.length, this.repeatMode !== 'one');
    };

    utterance.onerror = (e) => {
      if (this.isStopped || e.error === 'interrupted' || e.error === 'canceled') {
        return;
      }
      this.callbacks.onError?.(`เกิดข้อผิดพลาดในการออกเสียง: ${e.error}`);
      this.isStopped = true;
    };

    window.speechSynthesis.speak(utterance);
  }

  public pause(): void {
    if (this.isStopped) return;
    this.isPaused = true;
    if (this.currentAudio) {
      this.currentAudio.pause();
    } else if (this.isSupported()) {
      window.speechSynthesis.pause();
    }
  }

  public resume(): void {
    if (this.isStopped || !this.isPaused) return;
    this.isPaused = false;
    if (this.currentAudio) {
      this.currentAudio.play();
    } else if (this.isSupported()) {
      window.speechSynthesis.resume();
    }
  }

  public stop(): void {
    this.isStopped = true;
    this.isPaused = false;
    if (this.gapTimer) {
      clearTimeout(this.gapTimer);
      this.gapTimer = null;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  public getStatus(): { playing: boolean; paused: boolean } {
    return {
      playing: !this.isStopped && !this.isPaused,
      paused: this.isPaused,
    };
  }
}

export const speechService = new SpeechService();
