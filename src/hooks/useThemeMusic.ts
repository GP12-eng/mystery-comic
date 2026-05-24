"use client";

import { useEffect, useRef, useCallback } from "react";
import { PuzzleTheme } from "@/lib/puzzles";

export function useThemeMusic(theme: PuzzleTheme | null, playing: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<AudioNode[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    nodesRef.current.forEach((n) => {
      try { (n as AudioScheduledSourceNode).stop?.(); } catch {}
      try { (n as GainNode).gain.value = 0; } catch {}
    });
    nodesRef.current = [];
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
  }, []);

  useEffect(() => {
    if (!playing || !theme) { stop(); return; }

    const ctx = new AudioContext();
    ctxRef.current = ctx;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.06;
    masterGain.connect(ctx.destination);
    nodesRef.current.push(masterGain);

    const now = ctx.currentTime;

    if (theme === "horror") {
      // Low drone
      const drone = ctx.createOscillator();
      drone.type = "sine"; drone.frequency.value = 55;
      const dGain = ctx.createGain(); dGain.gain.value = 0.5;
      drone.connect(dGain).connect(masterGain);
      drone.start(now);
      nodesRef.current.push(drone, dGain);

      // Heartbeat
      intervalRef.current = setInterval(() => {
        const osc = ctx.createOscillator();
        osc.type = "sine"; osc.frequency.value = 40;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.4, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        osc.connect(g).connect(masterGain);
        osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.7);
      }, 3000);
    } else if (theme === "comedy") {
      // Playful pizzicato plucks
      const notes = [523, 659, 784, 880, 784, 659];
      let i = 0;
      intervalRef.current = setInterval(() => {
        const osc = ctx.createOscillator();
        osc.type = "triangle"; osc.frequency.value = notes[i % notes.length];
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.3, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.connect(g).connect(masterGain);
        osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.35);
        i++;
      }, 1500);
    } else if (theme === "mystery") {
      // Subtle piano-like notes with long decay
      const notes = [261, 293, 329, 349, 392, 349, 329, 293];
      let i = 0;
      intervalRef.current = setInterval(() => {
        const osc = ctx.createOscillator();
        osc.type = "sine"; osc.frequency.value = notes[i % notes.length];
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.25, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.0);
        osc.connect(g).connect(masterGain);
        osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 3.2);
        i++;
      }, 4000);
    } else if (theme === "scifi") {
      // Sweeping synth pad
      const osc = ctx.createOscillator();
      osc.type = "sawtooth"; osc.frequency.value = 110;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass"; filter.frequency.value = 300; filter.Q.value = 5;
      const lfo = ctx.createOscillator();
      lfo.type = "sine"; lfo.frequency.value = 0.1;
      const lfoGain = ctx.createGain(); lfoGain.gain.value = 200;
      lfo.connect(lfoGain).connect(filter.frequency);
      lfo.start(now);
      const g = ctx.createGain(); g.gain.value = 0.3;
      osc.connect(filter).connect(g).connect(masterGain);
      osc.start(now);
      nodesRef.current.push(osc, filter, lfo, lfoGain, g);
    } else if (theme === "historical") {
      // Harp-like arpeggios
      const notes = [196, 246, 261, 329, 349, 440, 523, 440, 349, 329, 261, 246];
      let i = 0;
      intervalRef.current = setInterval(() => {
        const osc = ctx.createOscillator();
        osc.type = "sine"; osc.frequency.value = notes[i % notes.length];
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.2, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
        osc.connect(g).connect(masterGain);
        osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 1.7);
        i++;
      }, 1200);
    }

    return () => { stop(); ctx.close(); };
  }, [theme, playing, stop]);

  return { stop };
}
