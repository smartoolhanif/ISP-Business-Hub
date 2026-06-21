let muted = false;

export function setChatMuted(val: boolean) {
  muted = val;
}

export function isChatMuted() {
  return muted;
}

function playTone(freq1: number, freq2: number, duration: number, volume = 0.3) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq1, ctx.currentTime);
    if (freq2 !== freq1) osc.frequency.setValueAtTime(freq2, ctx.currentTime + duration * 0.4);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close(), (duration + 0.1) * 1000);
  } catch (_) {}
}

export function playChatOpenSound() {
  playTone(523, 784, 0.4, 0.25);
}

export function playIncomingMessageSound() {
  if (muted) return;
  playTone(880, 1047, 0.35, 0.25);
}

export function playNewSessionSound() {
  if (muted) return;
  playTone(523, 880, 0.5, 0.3);
}
