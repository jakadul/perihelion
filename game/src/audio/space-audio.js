/**
 * Procedural Web Audio synthesizer for PERIHELION.
 * Generates zero-asset photonic sail shimmers, chemical burns, radar sonar pings,
 * rover laser drill hums, cargo jettison thuds, and discovery/voyage chords offline.
 */

import { triggerSynthVoice } from './synth-voice.js';

export class SpaceAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try {
          this.ctx = new AC();
        } catch {
          return null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', gainVal = 0.08, endFreq = null) {
    triggerSynthVoice(this.ensureContext(), { freq, endFreq, duration, type, gainVal });
  }

  playScanPing() {
    this.playTone(620, 0.34, 'sine', 0.09, 1280);
    setTimeout(() => this.playTone(940, 0.22, 'triangle', 0.05, 1460), 85);
  }

  playSailShimmer() {
    this.playTone(320, 0.14, 'triangle', 0.04, 480);
  }

  playFuelBurn() {
    this.playTone(115, 0.16, 'sawtooth', 0.05, 76);
  }

  playSlingshotWhoosh() {
    this.playTone(220, 0.42, 'triangle', 0.09, 740);
    setTimeout(() => this.playTone(440, 0.3, 'sine', 0.06, 880), 110);
  }

  playDrillPulse() {
    this.playTone(185, 0.11, 'sawtooth', 0.045, 240);
  }

  playJettison() {
    this.playTone(260, 0.28, 'square', 0.06, 95);
  }

  playDiscoveryChord() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.38, 'triangle', 0.065), idx * 55);
    });
  }

  playVoyageFanfare() {
    [440, 554.37, 659.25, 880].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.55, 'sine', 0.07), idx * 80);
    });
  }
}
