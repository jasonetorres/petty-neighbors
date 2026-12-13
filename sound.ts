let ctx: AudioContext | undefined,
  beat = 0;
export let muted = localStorage.sound === "off";
export let music = localStorage.music === "on";
export function toggle(bg: boolean) {
  if (bg) {
    music = !music;
    localStorage.music = music ? "on" : "off";
  } else {
    muted = !muted;
    localStorage.sound = muted ? "off" : "on";
  }
}
export function tone(
  freq = 550,
  length = 0.09,
  delay = 0,
  type: OscillatorType = "triangle",
  end = freq,
) {
  if (!ctx || muted || document.hidden) return;
  const t = ctx.currentTime + delay,
    o = ctx.createOscillator(),
    gain = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(end, t + length);
  gain.gain.setValueAtTime(0.045, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(gain).connect(ctx.destination);
  o.start(t);
  o.stop(t + length);
}
export function tune(i: number) {
  if (i === 4) {
    tone(125, 0.5, 0, "sawtooth", 35);
    tone(87, 0.25, 0.36, "square", 49);
    return;
  }
  const ns = i === 2 ? [392, 523, 659, 784, 659, 784, 1046] : [440, 554, 659];
  ns.forEach((n, j) => tone(n, 0.28, j * 0.12));
}
document.addEventListener("pointerdown", () => {
  if (!window.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  tone(750, 0.045);
});
setInterval(() => {
  if (music) {
    const notes = [
      392, 494, 587, 740, 659, 587, 494, 440, 330, 392, 494, 587, 523, 494, 440,
      330,
    ];
    tone(notes[beat % 16], 0.52);
    if (beat % 4 === 0) tone(notes[beat % 16] / 4, 1.1);
    beat++;
  }
}, 360);
