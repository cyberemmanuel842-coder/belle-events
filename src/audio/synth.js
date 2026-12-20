// Web Audio API genre loops: every sound is synthesised, so there are no media files.

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12)
const pat = (s) => s.split('').map((c) => (c === 'x' ? 1 : c === 'o' ? 0.55 : 0))

// Chords are MIDI note arrays, one per bar (4 bars loop).
const GENRES = {
  afrobeats: {
    bpm: 104, swing: 0.08,
    kick: pat('x......x..x.....'), snare: pat('...x..x....x..x.'), hat: pat('..x...x...x...x.'), shaker: pat('xoxoxoxoxoxoxoxo'),
    chords: [[57, 60, 64, 67], [50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59]],
    bass: [[0, 0], [3, 0], [6, 7], [10, 0], [14, 12]],
    pluck: pat('..x.x...x.x..x..'), pluckOct: 12,
  },
  amapiano: {
    bpm: 112, swing: 0.12,
    kick: pat('x...x...x...x...'), clap: pat('....x.......x...'), shaker: pat('xxxxxxxxxxxxxxxx'), hat: pat('..o...o...o...o.'),
    chords: [[53, 57, 60, 64, 67], [52, 55, 59, 62], [50, 53, 57, 60, 64], [48, 52, 55, 59]],
    log: [[2, 0], [5, 0], [10, 7], [12, 5], [14, -2]],
    pad: true,
  },
  bongo: {
    bpm: 98, swing: 0.06,
    kick: pat('x.....x.x.......'), snare: pat('....x.......x...'), hat: pat('x.x.x.x.x.x.x.x.'), shaker: pat('..x...x...x...x.'),
    chords: [[48, 52, 55, 60], [45, 48, 52, 57], [41, 45, 48, 53], [43, 47, 50, 55]],
    bass: [[0, 0], [6, 0], [8, 7], [12, 12]],
    arp: pat('x.xxx.xxx.xxx.x.'),
  },
  soul: {
    bpm: 78, swing: 0.16,
    kick: pat('x......x..x.....'), snare: pat('....x.......x...'), hat: pat('x.x.x.x.x.x.x.x.'),
    chords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 59, 62, 65]],
    bass: [[0, 0], [4, 7], [8, 12], [12, 10]],
    keys: true,
    lead: [[0, 72], [3, 74], [6, 76], [10, 74], [12, 72]],
  },
  rhumba: {
    bpm: 118, swing: 0,
    kick: pat('x...x...x...x...'), snare: pat('x..x..x...x.x...'), hat: pat('xoxoxoxoxoxoxoxo'),
    chords: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [65, 69, 72]],
    bass: [[0, 0], [3, 7], [6, 0], [8, 12], [11, 7], [14, 4]],
    sebene: true,
  },
  gospel: {
    bpm: 84, swing: 0.2,
    kick: pat('x.....x.x.......'), clap: pat('....x.......x...'), hat: pat('x.x.x.x.x.x.x.x.'),
    chords: [[48, 52, 55, 60, 64], [52, 56, 59, 62], [45, 48, 52, 57, 60], [41, 45, 48, 53, 57]],
    bass: [[0, 0], [6, 0], [8, 7], [14, -1]],
    organ: true,
  },
  classics: {
    bpm: 120, swing: 0,
    kick: pat('x...x...x...x...'), snare: pat('....x.......x...'), hat: pat('..x...x...x...x.'), openHat: true,
    chords: [[57, 60, 64], [62, 65, 69], [55, 59, 62, 67], [60, 64, 67]],
    bass: [[0, 0], [2, 12], [4, 0], [6, 12], [8, 0], [10, 12], [12, 0], [14, 12]],
    pad: true, strings: true,
  },
  corporate: {
    bpm: 72, swing: 0,
    kick: pat('x.......x.......'), hat: pat('....o.......o...'),
    chords: [[48, 55, 59, 64], [45, 52, 55, 60, 64], [41, 48, 52, 57], [43, 50, 55, 59, 64]],
    pad: true,
    arp: pat('x.x.x.x.x.x.x.x.'), soft: true,
  },
}

class Synth {
  constructor() {
    this.ctx = null
    this.genre = null
    this.timer = null
    this.listeners = new Set()
    this.volume = 0.7
  }

  ensure() {
    if (this.ctx) return
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) throw new Error('Web Audio not supported')
    const ctx = new AC()
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = this.volume * 0.6
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 4
    this.analyser = ctx.createAnalyser()
    this.analyser.fftSize = 128
    this.master.connect(comp).connect(this.analyser).connect(ctx.destination)
    // reverb-ish send
    this.verb = ctx.createConvolver()
    this.verb.buffer = this.impulse(1.8)
    this.verbGain = ctx.createGain()
    this.verbGain.gain.value = 0.22
    this.verb.connect(this.verbGain).connect(this.master)
    const len = ctx.sampleRate
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = this.noise.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  }

  impulse(sec) {
    const ctx = this.ctx
    const len = ctx.sampleRate * sec
    const b = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
    }
    return b
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn) }
  emit() { this.listeners.forEach((f) => f(this.genre)) }

  setVolume(v) {
    this.volume = v
    if (this.master) this.master.gain.setTargetAtTime(v * 0.6, this.ctx.currentTime, 0.05)
  }

  play(id) {
    this.ensure()
    if (this.ctx.state === 'suspended') this.ctx.resume()
    this.stopLoop()
    this.genre = id
    this.g = GENRES[id]
    this.step = 0
    this.bar = 0
    this.next = this.ctx.currentTime + 0.06
    this.timer = setInterval(() => this.schedule(), 25)
    this.emit()
  }

  stopLoop() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }

  stop() {
    this.stopLoop()
    this.genre = null
    this.emit()
  }

  schedule() {
    const ctx = this.ctx
    const g = this.g
    const stepDur = 60 / g.bpm / 4
    while (this.next < ctx.currentTime + 0.12) {
      const s = this.step
      const t = this.next + (s % 2 ? g.swing * stepDur : 0)
      this.playStep(g, s, t, stepDur)
      this.next += stepDur
      this.step = (this.step + 1) % 16
      if (this.step === 0) this.bar = (this.bar + 1) % 4
    }
  }

  playStep(g, s, t, sd) {
    const chord = g.chords[this.bar]
    const root = chord[0]
    if (g.kick?.[s]) this.kick(t, g.kick[s] * (g.soft ? 0.6 : 1))
    if (g.snare?.[s]) this.snare(t, g.snare[s])
    if (g.clap?.[s]) this.clap(t)
    if (g.hat?.[s]) this.hat(t, g.hat[s], g.openHat && s % 4 === 2)
    if (g.shaker?.[s]) this.shaker(t, g.shaker[s])
    g.bass?.forEach(([st, iv]) => st === s && this.bass(t, root - 12 + iv, sd * 1.8))
    g.log?.forEach(([st, iv]) => st === s && this.logDrum(t, root - 12 + iv))
    if (s === 0 && g.pad) this.pad(t, chord, sd * 16, g.strings)
    if (s === 0 && g.keys) this.keys(t, chord, sd * 7)
    if (s === 8 && g.keys) this.keys(t, chord, sd * 6, 0.5)
    if (g.organ && (s === 0 || s === 6 || s === 10)) this.organ(t, chord, sd * (s === 0 ? 5 : 3))
    if (g.pluck?.[s]) this.pluck(t, chord.map((n) => n + g.pluckOct), 0.12)
    if (g.arp?.[s]) this.pluckNote(t, chord[(s / 2 + this.bar) % chord.length | 0] + (g.soft ? 12 : 12), g.soft ? 0.08 : 0.12)
    if (g.sebene) this.pluckNote(t, chord[[0, 1, 2, 1][s % 4]] + 12 + (s % 8 > 3 ? 12 : 0), 0.11)
    g.lead?.forEach(([st, m]) => st === s && this.bar % 2 === 1 && this.lead(t, m - (this.bar === 3 ? 2 : 0), sd * 3))
  }

  env(g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(peak, t + a)
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
  }

  out(node, verb = 0) {
    node.connect(this.master)
    if (verb) {
      const v = this.ctx.createGain()
      v.gain.value = verb
      node.connect(v).connect(this.verb)
    }
  }

  kick(t, v = 1) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain()
    o.frequency.setValueAtTime(140, t)
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12)
    this.env(g, t, 0.003, 0.9 * v, 0.32)
    o.connect(g); this.out(g)
    o.start(t); o.stop(t + 0.4)
  }

  noiseHit(t, type, freq, q, peak, dur, verb = 0) {
    const n = this.ctx.createBufferSource(); n.buffer = this.noise
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q
    const g = this.ctx.createGain()
    this.env(g, t, 0.002, peak, dur)
    n.connect(f).connect(g); this.out(g, verb)
    n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.05)
  }

  snare(t, v = 1) {
    this.noiseHit(t, 'bandpass', 1900, 0.8, 0.45 * v, 0.16, 0.3)
    const o = this.ctx.createOscillator(), g = this.ctx.createGain()
    o.type = 'triangle'; o.frequency.setValueAtTime(220, t)
    this.env(g, t, 0.002, 0.25 * v, 0.08)
    o.connect(g); this.out(g); o.start(t); o.stop(t + 0.12)
  }

  clap(t) {
    ;[0, 0.012, 0.024].forEach((d) => this.noiseHit(t + d, 'bandpass', 1300, 1.2, 0.35, 0.1, 0.4))
  }

  hat(t, v, open) { this.noiseHit(t, 'highpass', 8000, 0.7, 0.16 * v, open ? 0.22 : 0.04) }
  shaker(t, v) { this.noiseHit(t, 'highpass', 6000, 1.5, 0.07 * v, 0.05) }

  bass(t, m, dur) {
    const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain()
    o.type = 'sawtooth'; o.frequency.value = mtof(m)
    f.type = 'lowpass'; f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(180, t + dur)
    this.env(g, t, 0.008, 0.38, dur)
    o.connect(f).connect(g); this.out(g)
    o.start(t); o.stop(t + dur + 0.05)
  }

  logDrum(t, m) {
    const o = this.ctx.createOscillator(), sh = this.ctx.createWaveShaper(), g = this.ctx.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(mtof(m + 12) * 1.5, t)
    o.frequency.exponentialRampToValueAtTime(mtof(m), t + 0.06)
    const curve = new Float32Array(256)
    for (let i = 0; i < 256; i++) { const x = (i / 128) - 1; curve[i] = Math.tanh(x * 3.2) }
    sh.curve = curve
    this.env(g, t, 0.004, 0.55, 0.42)
    o.connect(sh).connect(g); this.out(g, 0.15)
    o.start(t); o.stop(t + 0.5)
  }

  pad(t, notes, dur, strings) {
    const f = this.ctx.createBiquadFilter(), g = this.ctx.createGain()
    f.type = 'lowpass'; f.frequency.value = strings ? 2600 : 1300
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.5)
    g.gain.setValueAtTime(0.09, t + dur - 0.3)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4)
    f.connect(g); this.out(g, 0.6)
    notes.forEach((m) => [-6, 6].forEach((det) => {
      const o = this.ctx.createOscillator()
      o.type = strings ? 'sawtooth' : 'triangle'
      o.frequency.value = mtof(m + 12); o.detune.value = det
      o.connect(f); o.start(t); o.stop(t + dur + 0.5)
    }))
  }

  keys(t, notes, dur, vel = 1) {
    notes.forEach((m, i) => {
      const o = this.ctx.createOscillator(), o2 = this.ctx.createOscillator(), g = this.ctx.createGain()
      o.type = 'sine'; o.frequency.value = mtof(m + 12)
      o2.type = 'sine'; o2.frequency.value = mtof(m + 24) * 1.002
      const g2 = this.ctx.createGain(); g2.gain.value = 0.25
      this.env(g, t + i * 0.012, 0.005, 0.12 * vel, dur)
      o.connect(g); o2.connect(g2).connect(g); this.out(g, 0.4)
      o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1)
    })
  }

  organ(t, notes, dur) {
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.02)
    g.gain.setValueAtTime(0.06, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15)
    this.out(g, 0.5)
    notes.forEach((m) => [1, 2, 3].forEach((h) => {
      const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = mtof(m + 12) * h
      const hg = this.ctx.createGain(); hg.gain.value = 1 / (h * 1.6)
      o.connect(hg).connect(g); o.start(t); o.stop(t + dur + 0.2)
    }))
  }

  pluckNote(t, m, peak = 0.12) {
    const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain()
    o.type = 'triangle'; o.frequency.value = mtof(m)
    f.type = 'lowpass'; f.frequency.setValueAtTime(4200, t); f.frequency.exponentialRampToValueAtTime(600, t + 0.25)
    this.env(g, t, 0.003, peak, 0.28)
    o.connect(f).connect(g); this.out(g, 0.35)
    o.start(t); o.stop(t + 0.35)
  }

  pluck(t, notes, peak) { notes.forEach((m, i) => this.pluckNote(t + i * 0.008, m, peak / 1.5)) }

  lead(t, m, dur) {
    const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain()
    const lfo = this.ctx.createOscillator(), lg = this.ctx.createGain()
    o.type = 'sawtooth'; o.frequency.value = mtof(m)
    lfo.frequency.value = 5.2; lg.gain.value = 6
    lfo.connect(lg).connect(o.detune)
    f.type = 'lowpass'; f.frequency.value = 1800; f.Q.value = 2
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.06)
    g.gain.setValueAtTime(0.07, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.2)
    o.connect(f).connect(g); this.out(g, 0.5)
    o.start(t); lfo.start(t); o.stop(t + dur + 0.25); lfo.stop(t + dur + 0.25)
  }
}

export const synth = new Synth()
export const GENRE_INFO = {
  afrobeats: { bpm: 104, mood: 'Laid-back groove and highlife guitar stabs', when: 'Cocktail hour into the dance set' },
  amapiano: { bpm: 112, mood: 'Log-drum bass, shakers and jazzy pads', when: 'Peak dance floor' },
  bongo: { bpm: 98, mood: 'Bongo Flava with bright guitar arpeggios', when: 'Sing-along and family dancing' },
  soul: { bpm: 78, mood: 'Electric piano, walking bass and a sax-style lead', when: 'Dinner and first dances' },
  rhumba: { bpm: 118, mood: 'Congolese rhumba and sebene guitar runs', when: 'For the aunties and the uncles' },
  gospel: { bpm: 84, mood: 'Organ chords and handclaps', when: 'Entrances, prayers and celebrations' },
  classics: { bpm: 120, mood: 'Disco-era four-on-the-floor with strings', when: 'Throwback sets that fill the floor' },
  corporate: { bpm: 72, mood: 'Soft pads and gentle arpeggios', when: 'Registration, networking and award walk-ons' },
}
