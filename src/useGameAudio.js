import { useEffect, useRef, useState } from "react";

export default function useGameAudio() {
  const [enabled, setEnabled] = useState(false);
  const audio = useRef(null);
  useEffect(
    () => () => {
      audio.current?.context.close();
    },
    [],
  );
  async function toggle() {
    if (enabled) {
      await audio.current?.context.suspend();
      setEnabled(false);
      return;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!audio.current) {
      const context = new Audio();
      const master = context.createGain();
      master.gain.value = 0.07;
      master.connect(context.destination);
      const buffer = context.createBuffer(
        1,
        context.sampleRate * 4,
        context.sampleRate,
      );
      const data = buffer.getChannelData(0);
      let previous = 0;
      for (let i = 0; i < data.length; i++) {
        previous = (previous + (Math.random() * 2 - 1) * 0.025) / 1.025;
        data[i] = previous * 2;
      }
      const noise = context.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 650;
      noise.connect(filter);
      filter.connect(master);
      noise.start();
      audio.current = { context, master };
    }
    await audio.current.context.resume();
    setEnabled(true);
  }
  function cue(kind = "decision") {
    if (!enabled || !audio.current) return;
    const { context, master } = audio.current;
    const notes =
      kind === "week" ? [261.63, 329.63, 392, 523.25] : [392, 523.25];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + index * 0.09;
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.7, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.7);
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start(start);
      oscillator.stop(start + 0.75);
    });
  }
  return { enabled, toggle, cue };
}
