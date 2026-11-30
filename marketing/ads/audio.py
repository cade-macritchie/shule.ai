"""Synthesize a soft pad + hand-bell strikes. audio.py out.wav dur strike1,strike2,... [pops]"""
import sys, numpy as np, wave
SR = 48000
out, dur = sys.argv[1], float(sys.argv[2])
strikes = [float(x) for x in sys.argv[3].split(",")] if len(sys.argv) > 3 and sys.argv[3] else []
pops = [float(x) for x in sys.argv[4].split(",")] if len(sys.argv) > 4 else []
n = int(SR * dur); t = np.arange(n) / SR
mix = np.zeros((n, 2))
# pad: two chords (I – vi add9) with slow swells, slight detune for width
def chord(freqs, a, b):
    env = np.clip((t - a) / 1.2, 0, 1) * np.clip((b - t) / 1.2, 0, 1)
    l = sum(np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 2 * f * t) for f in freqs)
    r = sum(np.sin(2 * np.pi * f * 1.003 * t + 1) + .3 * np.sin(2 * np.pi * 2 * f * 1.003 * t) for f in freqs)
    return np.stack([l, r], 1) * env[:, None]
C = [130.81, 196.00, 261.63, 329.63, 392.0]
Am = [110.0, 164.81, 220.0, 261.63, 329.63, 493.88]
F = [87.31, 174.61, 261.63, 349.23, 440.0]
third = dur / 3
mix += .018 * (chord(C, -1, third + 1) + chord(Am, third - .2, 2 * third + 1) + chord(F, 2 * third - .2, dur + 2))
mix *= np.clip((dur - t) / 1.0, 0, 1)[:, None]
# hand bell: inharmonic partials, fast attack, long decay
for s in strikes:
    k = t - s; on = k >= 0; k = np.where(on, k, 0)
    b = np.zeros(n)
    for ratio, amp, dec in [(1, 1, 1.6), (2.0, .55, 2.4), (2.42, .35, 3.0), (3.0, .3, 3.6), (4.53, .2, 5), (5.93, .12, 7)]:
        b += amp * np.sin(2 * np.pi * 784 * ratio * k) * np.exp(-k * dec)
    b *= on * np.minimum(1, k / .002) * (1 + .25 * np.sin(2 * np.pi * 5.5 * k))  # shimmer
    mix += .16 * np.stack([b, b * .9], 1)
for p in pops:  # soft UI pop
    k = t - p; on = (k >= 0) & (k < .12)
    b = np.sin(2 * np.pi * (600 + 900 * np.exp(-k * 40)) * k) * np.exp(-k * 45) * on
    mix += .07 * np.stack([b, b], 1)
mix = np.tanh(mix * 1.2) / np.tanh(1.2) * .9
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
