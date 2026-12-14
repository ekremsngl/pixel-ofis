"use strict";

const Music = (() => {
  // Each row is [bass chord, melody]. Durations are eighth-note units; "-" rests.
  // The traditional and classical themes have new bass lines and drum patterns.
  const christmas = [
    {id:"jingle", bpm:112, meter:8, passes:3, bars:[
      ["C","E4 E4 E4:2 E4 E4 E4:2"], ["C","E4 G4 C4:1.5 D4:.5 E4:4"],
      ["F","F4 F4 F4:1.5 F4:.5 F4 E4 E4:2"], ["G","E4 D4 D4 E4 D4:2 G4:2"],
      ["C","E4 E4 E4:2 E4 E4 E4:2"], ["C","E4 G4 C4:1.5 D4:.5 E4:4"],
      ["F","F4 F4 F4:1.5 F4:.5 F4 E4 E4:2"], ["G","G4 G4 F4 D4 C4:4"]
    ]},
    {id:"silent", bpm:64, meter:6, passes:2, soft:true, bars:[
      ["C","G4:1.5 A4:.5 G4 E4:3"], ["C","G4:1.5 A4:.5 G4 E4:3"],
      ["G","D5:2 D5:2 B4:2"], ["C","C5:2 C5:2 G4:2"],
      ["F","A4:2 A4 C5:1.5 B4:.5 A4"], ["C","G4:1.5 A4:.5 G4 E4:3"],
      ["F","A4:2 A4 C5:1.5 B4:.5 A4"], ["C","G4:1.5 A4:.5 G4 E4:3"],
      ["G","D5:2 D5 F5:1.5 D5:.5 B4"], ["C","C5:3 E5:3"],
      ["G","C5 G4 E4 G4:1.5 F4:.5 D4"], ["C","C4:5 -"]
    ]},
    {id:"deck", bpm:116, meter:8, passes:2, bars:[
      ["C","G4:1.5 F4:.5 E4 D4 C4 D4 E4 C4"], ["G","D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4 B3 C4:2"],
      ["C","G4:1.5 F4:.5 E4 D4 C4 D4 E4 C4"], ["G","D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4 B3 C4:2"],
      ["G","D4:1.5 E4:.5 F4 D4 E4:1.5 F4:.5 G4 D4"],
      ["Am","E4:.5 F4:.5 G4 A4:.5 B4:.5 C5 D5 E5 F5:2"],
      ["C","G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5"], ["G","A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5 E4 D4 C4:2"],
      ["C","G4:1.5 F4:.5 E4 D4 C4 D4 E4 C4"], ["G","D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4 B3 C4:2"]
    ]},
    {id:"wish", bpm:108, meter:6, passes:3, bars:[
      ["C","-:4 G4:2"], ["C","C5 C5 D5 C5 B4 A4"], ["F","A4:2 A4:2 D5:2"],
      ["Dm","D5 E5 D5 C5 B4 G4"], ["G","G4:2 G4:2 E5:2"],
      ["Em","E5 F5 E5 D5 C5 A4"], ["Am","G4:2 G4 G4 A4 D5"],
      ["G","B4:3 C5:2 G4"], ["C","C5:2 C5:2 C5:2"], ["G","B4:2 B4:2 C5 B4"],
      ["Am","A4:2 G4:2 D5:2"], ["F","E5:2 D5:2 C5:2"], ["G","G5:2 G4 G4 A4 D5"],
      ["C","B4:3 C5:2 -"]
    ]},
    {id:"tree", bpm:92, meter:6, passes:2, bars:[
      ["G","-:4 G4:2"], ["C","C5:1.5 C5:.5 C5:2 D5:2"], ["C","E5:1.5 E5:.5 E5:2 E5:2"],
      ["G","D5 E5 F5:2 B4:2"], ["C","D5 C5 C5:2 G4:2"],
      ["C","C5:1.5 C5:.5 C5:2 D5:2"], ["C","E5:1.5 E5:.5 E5:2 E5:2"],
      ["G","D5 E5 F5:2 B4:2"], ["C","D5 C5 C5:2 G5:2"],
      ["C","G5 E5 A5:3 G5"], ["G","G5:1.5 F5:.5 F5:2 F5:2"],
      ["G","F5 D5 G5:3 F5"], ["C","F5:1.5 E5:.5 E5:2 G4:2"],
      ["C","C5:1.5 C5:.5 C5:2 D5:2"], ["F","E5:1.5 E5:.5 E5:2 E5:2"],
      ["G","D5 E5 F5:2 B4:2"], ["C","D5 C5 C5:3 -"]
    ]},
    {id:"joy-world", bpm:106, meter:8, passes:2, bars:[
      ["C","C5:3 B4 A4:2 G4:2"], ["F","F4:3 E4 D4:2 C4:2"], ["C","G4:3 A4 A4:2 B4:2"],
      ["G","B4:2 C5:4 -:2"], ["C","C5 C5 B4 A4 G4:2 G4:2"], ["F","F4 E4 C5 C5 B4 A4 G4:2"],
      ["C","G4:2 G4 G4 G4 G4 A4 B4"], ["G","C5:2 B4 A4 G4 G4 F4 E4"],
      ["F","E4 E4 E4 E4 F4 G4 F4:1.5 E4:.5"], ["G","D4 D4 D4 D4 E4 F4 E4:1.5 D4:.5"],
      ["C","C4:2 C5:4 -:2"]
    ]},
    {id:"gentlemen", bpm:104, meter:8, passes:2, bars:[
      ["Am","-:6 A4:2"], ["Am","A4:2 E5:2 E5:2 D5:2"],
      ["Am","C5:2 B4:2 A4:2 G4:2"], ["E","A4:2 B4:2 C5:2 D5:2"], ["Am","E5:6 A4:2"],
      ["Am","A4:2 E5:2 E5:2 D5:2"], ["Am","C5:2 B4:2 A4:2 G4:2"],
      ["E","A4:2 B4:2 C5:2 D5:2"], ["Am","E5:6 E5:2"], ["C","F5:2 D5:2 E5:2 F5:2"],
      ["G","G5:2 A5:2 E5:2 D5:2"], ["Am","C5:2 A4:2 B4:2 C5:2"], ["G","D5:4 C5:2 B4:2"],
      ["Am","A4:2 C5:2 B4:2 A4:2"], ["E","E5:4 D5:2 C5:2"], ["Am","B4:2 A4:5 -"]
    ]}
  ];
  const office = [
    {id:"ode", bpm:104, meter:8, passes:2, bars:[
      ["C","E4:2 E4:2 F4:2 G4:2"], ["C","G4:2 F4:2 E4:2 D4:2"],
      ["C","C4:2 C4:2 D4:2 E4:2"], ["G","E4:3 D4 D4:4"],
      ["C","E4:2 E4:2 F4:2 G4:2"], ["C","G4:2 F4:2 E4:2 D4:2"],
      ["C","C4:2 C4:2 D4:2 E4:2"], ["G","D4:3 C4 C4:4"],
      ["G","D4:2 D4:2 E4:2 C4:2"], ["C","D4:2 E4 F4 E4:2 C4:2"],
      ["F","D4:2 E4 F4 E4:2 D4:2"], ["G","C4:2 D4:2 G3:4"],
      ["C","E4:2 E4:2 F4:2 G4:2"], ["C","G4:2 F4:2 E4:2 D4:2"],
      ["C","C4:2 C4:2 D4:2 E4:2"], ["C","D4:3 C4 C4:4"]
    ]},
    {id:"elise", bpm:69, meter:3, passes:2, soft:true, bars:[
      ["Am","-:2 E5:.5 D#5:.5"], ["Am","E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5"],
      ["Am","A4 -:2"], ["Am","C4:.5 E4:.5 A4:.5 B4 -:.5"],
      ["E","E4:.5 G#4:.5 B4:.5 C5 -:.5"], ["Am","E4:.5 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5"],
      ["E","B4:.5 D5:.5 C5:.5 A4 -:.5"], ["Am","C4:.5 E4:.5 A4:.5 B4 -:.5"],
      ["E","E4:.5 C5:.5 B4:.5 A4 -:.5"], ["Am","-:2 E5:.5 D#5:.5"],
      ["Am","E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5"], ["Am","A4 -:2"],
      ["Am","C4:.5 E4:.5 A4:.5 B4 -:.5"], ["E","E4:.5 G#4:.5 B4:.5 C5 -:.5"],
      ["Am","E4:.5 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5"], ["E","B4:.5 D5:.5 C5:.5 A4 -:.5"],
      ["Am","C4:.5 E4:.5 A4:.5 B4 -:.5"], ["E","E4:.5 C5:.5 B4:.5 A4 -:.5"]
    ]},
    {id:"canon", bpm:86, meter:4, passes:2, soft:true, bars:[
      ["D","F#5:4"], ["A","E5:4"], ["Bm","D5:4"], ["F#m","C#5:4"],
      ["G","B4:4"], ["D","A4:4"], ["G","B4:4"], ["A","C#5:4"],
      ["D","D5:2 C#5 B4"], ["A","A4:2 G4 F#4"], ["Bm","G4:2 F#4 E4"], ["F#m","D4:2 E4 F#4"],
      ["G","G4:2 A4 B4"], ["D","F#4:2 A4 G4"], ["G","F#4:2 E4 D4"], ["A","E4:4"],
      ["D","D4 F#4 A4 D5"], ["A","C#5 A4 E4 A4"], ["Bm","F#4 B4 D5 F#5"], ["F#m","E5 C#5 A4 F#4"],
      ["G","G4 B4 D5 G5"], ["D","F#5 D5 A4 F#4"], ["G","G4 B4 D5 B4"], ["A","C#5 E5 A4:2"]
    ]},
    {id:"mountain", bpm:108, meter:8, passes:2, bars:[
      ["Bm","B3 C#4 D4 E4 F#4 D4 F#4:2"], ["F#","F4 C#4 F4:2 E4 C4 E4:2"],
      ["Bm","B3 C#4 D4 E4 F#4 D4 F#4 B4"], ["F#","A4 F#4 D4 F#4 A4:4"],
      ["Bm","B3 C#4 D4 E4 F#4 D4 F#4:2"], ["F#","F4 C#4 F4:2 E4 C4 E4:2"],
      ["Bm","B3 C#4 D4 E4 F#4 D4 F#4 B4"], ["F#","A4 F#4 D4 F#4 B4:4"],
      ["F#","F#4 G#4 A4 B4 C#5 A4 C#5:2"], ["C#","C5 G#4 C5:2 B4 G4 B4:2"],
      ["F#","F#4 G#4 A4 B4 C#5 A4 C#5 F#5"], ["Bm","E5 C#5 A4 C#5 B4:3 -"]
    ]},
    {id:"entertainer", bpm:94, meter:8, passes:2, bars:[
      ["G7","-:5 D4 D#4 E4"], ["C","C5:2 E4 C5:2 E4 C5:2"],
      ["C","C5:2 B4 A4 B4 C5:2 E4"], ["G7","G4:2 E4 G4:2 - D4 D#4"],
      ["C","E4 C5:2 E4 C5:2 E4 C5"], ["F","- C5:2 Bb4 A4 G4 A4 C5"],
      ["C","E4:2 G4 E4 C4:2 -:2"], ["G7","-:5 D4 D#4 E4"],
      ["C","C5:2 E4 C5:2 E4 C5:2"], ["C","C5:2 B4 A4 B4 C5:2 E4"],
      ["C","G4:2 E4 G4:2 - E4 F4"], ["F","F#4 G4 C5:2 A4 C5:2 -"],
      ["G7","B4 G4 D5:2 B4 D5:2 -"], ["C","C5:2 G4 E4 C4:3 -"]
    ]},
    {id:"lofi", bpm:78, meter:8, passes:2, soft:true, bars:[
      ["F","- E5:2 C5 A4:2 C5:2"], ["Am","B4:3 E4 G4:2 A4:2"],
      ["Dm","- F5:2 E5 C5:2 A4:2"], ["G","B4:3 A4 G4:3 -"],
      ["Em","B4 E5:2 G5 B5:2 G5:2"], ["Am","A5:3 E5 C5:2 B4:2"],
      ["Dm","A4:2 C5 E5 F5:2 D5:2"], ["G","B4:2 D5 G4 A4:3 -"]
    ]}
  ];

  const tracks = new Map([...office, ...christmas].map(track => [track.id, track]));
  const pitches = {C:0, "C#":1, D:2, "D#":3, E:4, F:5, "F#":6, G:7, "G#":8, A:9, Bb:10, B:11};
  const frequency = midi => 440 * 2 ** ((midi - 69) / 12);
  function parseNote(token) {
    const [note, duration = "1"] = token.split(":");
    if (note === "-") return [null, Number(duration)];
    const [, pitch, octave] = /^([A-G][#b]?)(\d)$/.exec(note);
    return [(Number(octave) + 1) * 12 + pitches[pitch], Number(duration)];
  }

  const arrangements = new Map();
  function arrange(track) {
    if (arrangements.has(track.id)) return arrangements.get(track.id);
    const unit = 30 / track.bpm;
    const events = [];
    const add = (voice, beat, length, midi, level) =>
      events.push({voice, time:beat * unit, length:length * unit, midi, level});
    track.bars.forEach(([chord, phrase], bar) => {
      const [, root, quality] = /^([A-G][#b]?)(m|7)?$/.exec(chord);
      const {meter, soft, id} = track;
      const bass = 36 + pitches[root] - (pitches[root] > 8 ? 12 : 0);
      const tones = [0, quality === "m" ? 3 : 4, 7];
      if (quality === "7") tones.push(10);
      else if (id === "lofi") tones.push(quality === "m" || root === "G" ? 10 : 11);
      // Keep the inner voices close when the bass jumps.
      const chordNotes = tones.map(n => 51 + (pitches[root] + n + 9) % 12).sort((a,b) => a-b);
      const swing = id === "lofi" ? .105 : id === "entertainer" ? .074 : soft ? 0 : .024;
      for (let pass = 0; pass < track.passes; pass++) {
        const start = (pass * track.bars.length + bar) * meter;
        const intro = !pass && bar < 2;
        const ending = pass === track.passes - 1 && bar === track.bars.length - 1;
        const bridge = pass && bar === Math.floor(track.bars.length / 2);
        const drive = id === "mountain" ? .62 + .38 * (pass + bar / track.bars.length) / track.passes : 1;
        const level = (soft ? .87 : 1) * drive;
        let cursor = 0;
        for (const [midi, length] of phrase.split(" ").map(parseNote)) {
          const offset = cursor % 2 === 1 ? swing : 0;
          const accent = cursor === 0 ? 1 : .89 + .045 * Math.sin(bar * 7 + cursor * 3);
          if (midi !== null) add(pass % 2 ? "leadPulse" : "leadTriangle", start + cursor + offset,
            (length - offset) * (soft ? .98 : .92), midi, level * accent);
          cursor += length;
        }
        chordNotes.forEach((note, i) => add("pad", start + .035 * i, meter - .035 * i,
          note, level * (intro ? .65 : .94)));
        const split = meter >= 6 && !ending && !bridge && !intro;
        add("bass", start, split ? meter * .45 : meter * .94, bass, level);
        if (split) add("bass", start + meter / 2, meter * .43, bass + (pass && bar % 2 ? 12 : 7), level * .72);
        if (intro || bridge || ending) continue;
        if (pass || id === "canon" || bar % 4 === 3) {
          for (let i = 1; i < meter; i += 2) {
            const note = chordNotes[(bar + pass + (i-1)/2) % chordNotes.length];
            add("arp", start + i + swing, .78, note + 12, level * (i === 1 ? .84 : .57));
          }
        }
        if (soft && id !== "lofi" && (!pass || bar % 2)) continue;
        const beat = level * (soft && id !== "lofi" ? .4 : .9);
        add("kick", start, .17 / unit, 0, beat);
        if (meter >= 6) {
          add("snare", start + meter/2 + .035, .125 / unit, 0, beat);
          if (pass && meter === 8 && bar % 2) add("kick", start + 5 + swing, .15 / unit, 0, beat * .62);
          for (let i = 1; i < meter; i += 2)
            add("hat", start + i + swing, .06 / unit, 0, beat * (i % 4 === 1 ? .7 : .46));
        }
      }
    });
    const score = {duration:track.bars.length * track.passes * track.meter * unit,
      events:events.sort((a, b) => a.time - b.time)};
    arrangements.set(track.id, score);
    return score;
  }

  // A shared turntable for the whole deck. Pausing the AudioContext pauses the record too.
  function makeVinyl(ctx, destination) {
    const level = ctx.createGain(), drift = ctx.createGain();
    level.gain.value = drift.gain.value = 0;
    const warmth = ctx.createBiquadFilter();
    warmth.type = "lowpass";
    warmth.frequency.value = 4300;
    warmth.Q.value = .42;
    level.connect(warmth).connect(destination);
    const rate = ctx.sampleRate;
    const random = () => Math.random()*2-1;
    function loop(seconds, fill) {
      const src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, Math.ceil(seconds*rate), rate);
      fill(src.buffer.getChannelData(0));
      src.loop = true;
      src.connect(level);
      src.start();
    }
    // Different loop periods prevent the same crackle pattern on every revolution.
    loop(4.37, data => {
      let soft = 0;
      for (let i=0; i<data.length; i++) {
        soft = soft*.93 + random()*.07;
        data[i] = soft*.016 + random()*.0034;
      }
    });
    function fleck(data, start, amplitude, seconds) {
      const size = Math.ceil(rate*seconds);
      for (let i=0; i<size && start+i<data.length; i++)
        data[start+i] += amplitude * (random()*.8 + .45*Math.cos(i*7900/rate)) * Math.exp(-5*i/size);
    }
    for (const period of [7.71, 12.83]) loop(period, data => {
      for (let t=.06; t<period; t+=.035+Math.random()*.39) {
        const amp = .012 + .083*Math.random()**3;
        fleck(data, Math.floor(t*rate), amp, .002+Math.random()*.007);
      }
    });
    // Pitch depth is in cents, shared across all pitched instruments.
    for (const [hz, cents] of [[.556,4.2],[5.1,.8]]) {
      const osc = ctx.createOscillator(), depth = ctx.createGain();
      osc.frequency.value = hz;
      depth.gain.value = cents;
      osc.connect(depth).connect(drift);
      osc.start();
    }
    const contact = ctx.createBuffer(1, Math.ceil(rate*.115), rate);
    const data = contact.getChannelData(0);
    fleck(data, 0, .16, .018);
    fleck(data, Math.floor(rate*.037), .07, .009);
    for (let i=0; i<data.length; i++)
      data[i] += .095*Math.sin(2*Math.PI*108*i/rate)*Math.exp(-55*i/rate);
    return {
      drift,
      set(amount) {
        for (const node of [level, drift]) node.gain.setTargetAtTime(amount, ctx.currentTime, .012);
      },
      drop() {
        const src = ctx.createBufferSource();
        src.buffer = contact;
        src.connect(level);
        src.onended = () => src.disconnect();
        src.start(ctx.currentTime+.018);
      }
    };
  }

  function createPlayer(volume, initialTrack, following, onAdvance, onEnd) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    const context = new Audio();
    const master = context.createGain();
    master.gain.value = volume;
    const tone = context.createBiquadFilter();
    tone.type = "highshelf";
    tone.frequency.value = 3400;
    tone.gain.value = -3;
    const glue = context.createDynamicsCompressor();
    glue.threshold.value = -17;
    glue.ratio.value = 2.5;
    glue.knee.value = 12;
    glue.attack.value = .008;
    glue.release.value = .18;
    tone.connect(glue).connect(master).connect(context.destination);

    const vinyl = makeVinyl(context, tone);
    // Blended triangle and pulse harmonics keep the chip attack without a piercing top end.
    function chip(blend) {
      const partials = new Float32Array(14);
      for (let n=1; n<partials.length; n++) {
        const triangle = Math.sin(n*Math.PI/2)/(n*n);
        partials[n] = triangle*(1-blend) + blend*Math.sin(n*.94)/n*Math.exp(-.13*(n-1));
      }
      return context.createPeriodicWave(new Float32Array(partials.length), partials);
    }
    const waves = {leadTriangle:chip(.28), leadPulse:chip(.59), arp:chip(.72), bass:chip(.13)};
    const peaks = {leadPulse:.129, leadTriangle:.137, bass:.115, pad:.033, arp:.046, kick:.133, snare:.083, hat:.033};
    const noise = context.createBuffer(1, Math.ceil(context.sampleRate * .15), context.sampleRate);
    const samples = noise.getChannelData(0);
    let seed = 87291;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      samples[i] = seed / 2147483648 - 1;
    }

    const room = context.createConvolver();
    const impulse = context.createBuffer(2, Math.ceil(context.sampleRate * .82), context.sampleRate);
    for (let ch=0; ch<2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i=0; i<data.length; i++) data[i] = (Math.random()*2-1)*(1-i/data.length)**4;
    }
    room.buffer = impulse;
    const wet = context.createGain();
    wet.gain.value = .17;
    room.connect(wet).connect(tone);

    function makeSection(id) {
      const output = context.createGain(), music = context.createGain();
      output.connect(tone);
      music.connect(output);
      music.connect(room);
      const echo = context.createDelay();
      echo.delayTime.value = 45 / tracks.get(id).bpm;
      const tap = context.createGain();
      tap.gain.value = .095;
      music.connect(echo).connect(tap).connect(output);
      function disconnect() {
        music.disconnect();
        echo.disconnect();
        tap.disconnect();
        output.disconnect();
      }
      return {id, output, music, disconnect, voices:new Set(), score:arrange(tracks.get(id)), index:0, start:null};
    }
    function drop(section) {
      if (!section) return;
      const now = context.currentTime;
      const fade = context.state === "running" ? .012 : 0;
      section.output.gain.setTargetAtTime(0, now, .003);
      for (const source of section.voices) source.stop(now + fade);
      if (!section.voices.size) section.disconnect();
      section.dropped = true;
    }

    function playNote(section, event, at) {
      const {voice, length, midi, level} = event;
      const noisy = voice === "snare" || voice === "hat";
      const source = noisy ? context.createBufferSource() : context.createOscillator();
      const envelope = context.createGain();
      const lead = voice.startsWith("lead");
      const pan = context.createStereoPanner();
      pan.pan.value = voice === "pad" ? (midi % 2 ? -.36 : .32) : voice === "arp" ? .29 : voice === "hat" ? -.21 : 0;
      let filter;
      if (noisy) {
        source.buffer = noise;
        filter = context.createBiquadFilter();
        filter.type = voice === "hat" ? "highpass" : "bandpass";
        filter.frequency.value = voice === "hat" ? 5600 : 1650;
        source.connect(filter).connect(envelope);
      } else {
        if (waves[voice]) source.setPeriodicWave(waves[voice]);
        else source.type = "sine";
        if (voice === "kick") {
          source.frequency.setValueAtTime(132, at);
          source.frequency.exponentialRampToValueAtTime(51, at + .062);
        } else {
          vinyl.drift.connect(source.detune);
          source.frequency.value = frequency(midi);
          if (voice === "pad") source.detune.value = pan.pan.value * 9;
          if (lead && length > .38) {
            for (let t=.18; t<length; t+=.025)
              source.detune.linearRampToValueAtTime(6*Math.sin((t-.18)*31), at+t);
          }
        }
        source.connect(envelope);
      }
      const peak = peaks[voice] * level;
      const attack = Math.min(length * .24, voice === "pad" ? .13 : noisy || voice === "kick" ? .002 : .009);
      const gain = envelope.gain;
      gain.setValueAtTime(0, at);
      gain.linearRampToValueAtTime(peak, at + attack);
      if (lead || voice === "pad" || voice === "bass") {
        gain.exponentialRampToValueAtTime(peak * .69, at + Math.min(length * .5, attack + .105));
        gain.linearRampToValueAtTime(peak * .49, at + length * .77);
      }
      gain.exponentialRampToValueAtTime(.0001, at + length);
      envelope.connect(pan).connect(lead || voice === "arp" || voice === "pad" ? section.music : section.output);
      section.voices.add(source);
      source.onended = () => {
        if (!noisy && voice !== "kick") vinyl.drift.disconnect(source.detune);
        source.disconnect();
        filter?.disconnect();
        pan.disconnect();
        envelope.disconnect();
        section.voices.delete(source);
        if (section.dropped && !section.voices.size) section.disconnect();
      };
      source.start(at);
      source.stop(at + length);
    }

    let current = makeSection(initialTrack), upcoming = null;
    let timer, request = 0;
    function schedule(section, now, horizon) {
      const {events} = section.score;
      while (section.index < events.length) {
        const event = events[section.index];
        const at = section.start + event.time;
        if (at >= horizon) break;
        section.index++;
        if (at >= now - .03) playNote(section, event, Math.max(now, at));
      }
    }
    function tick() {
      const now = context.currentTime, horizon = now + .12;
      current.start ??= now + .04;
      let end = current.start + current.score.duration;
      if (end <= horizon && !upcoming) {
        const next = following(current.id);
        if (next) {
          upcoming = makeSection(next);
          upcoming.start = Math.max(end, now + .025);
        }
      }
      if (upcoming && end <= now) {
        drop(current);
        current = upcoming;
        upcoming = null;
        end = current.start + current.score.duration;
        onAdvance(current.id);
      }
      if (end <= now) {
        reset(current.id);
        onEnd();
        return;
      }
      schedule(current, now, horizon);
      if (upcoming) schedule(upcoming, now, horizon);
    }
    function reset(id) {
      drop(current);
      drop(upcoming);
      current = makeSection(id);
      upcoming = null;
    }
    return {
      setVinyl:vinyl.set,
      get playing() { return timer !== undefined && context.state === "running"; },
      setVolume(value) { master.gain.setTargetAtTime(value, context.currentTime, .02); },
      reset,
      refreshOrder() {
        if (upcoming && following(current.id) !== upcoming.id) {
          drop(upcoming);
          upcoming = null;
        }
      },
      async resume(needle) {
        const attempt = ++request;
        await context.resume();
        if (attempt !== request || timer !== undefined) return;
        if (needle) vinyl.drop();
        timer = setInterval(tick, 30);
        tick();
      },
      suspend() {
        request++;
        clearInterval(timer);
        timer = undefined;
        context.suspend().catch(() => {});
      }
    };
  }

  function mount(deck) {
    const element = id => document.getElementById(id);
    const panel = element("music-panel"), toggle = element("music-toggle"), list = element("music-tracks");
    const play = element("music-play"), previous = element("music-prev"), next = element("music-next");
    const shuffle = element("music-shuffle"), repeat = element("music-repeat");
    const title = element("music-title"), status = element("music-status");
    const volume = element("music-volume"), level = element("music-level"), environment = element("environment");
    const params = new URLSearchParams(location.search);
    const storage = params.get("mock") === "1" ? "pixel-ofis.mock.music" : "pixel-ofis.music";
    let saved;
    try { saved = JSON.parse(localStorage.getItem(storage)); } catch { /* Session only. */ }
    if (Number.isInteger(saved?.volume)) volume.value = String(saved.volume);

    // Keep the existing panel grid and transport controls intact.
    const levels = document.createElement("div");
    const volumeRow = volume.parentElement;
    volumeRow.before(levels);
    const row = document.createElement("div");
    row.className = "music-volume";
    row.style.marginTop = "6px";
    const effect = document.createElement("button");
    effect.type = "button";
    effect.id = "music-vinyl";
    effect.style.cssText = "font-size:11px;padding:3px 5px;border:1px solid #b9adbf;cursor:pointer";
    const intensity = document.createElement("input");
    intensity.type = "range";
    intensity.id = "music-intensity";
    intensity.value = Number.isInteger(saved?.intensity) ? saved.intensity : 32;
    const percent = document.createElement("output");
    percent.htmlFor.add(intensity.id);
    let vinylOn = saved?.vinyl !== false;
    const amount = () => vinylOn ? Number(intensity.value)/100 : 0;
    row.append(effect, intensity, percent);
    levels.append(volumeRow, row);
    function updateEffect() {
      effect.setAttribute("aria-pressed", String(vinylOn));
      effect.textContent = I18n.text(vinylOn ? "vinylOn" : "vinylOff");
      effect.style.backgroundColor = vinylOn ? "#dcece1" : "#f5eef4";
      intensity.disabled = !vinylOn;
      percent.value = vinylOn ? intensity.value + "%" : "—";
      player?.setVinyl(amount());
    }
    effect.addEventListener("click", () => {
      vinylOn = !vinylOn;
      updateEffect();
      save();
    });
    intensity.addEventListener("input", () => { updateEffect(); save(); });

    const groups = [
      {id:"office", title:"classics", tracks:office},
      {id:"christmas", title:"holiday", tracks:christmas}
    ];
    const playlist = document.createElement("select");
    playlist.id = "music-playlist";
    playlist.style.cssText = "min-width:0;max-width:60%;padding:3px 4px;border:1px solid #c7b8ce;background:#f8f2f4;color:#53435e;font:700 12px Consolas,monospace;cursor:pointer";
    playlist.add(new Option("", "all"));
    for (const group of groups) playlist.add(new Option("", group.id));
    element("music-close").before(playlist);
    playlist.value = groups.some(g => g.id === saved?.playlist) ? saved.playlist : "all";
    const sortedGroups = () => playlist.value !== "all" ? groups.filter(g => g.id === playlist.value)
      : environment.value === "yilbasi" ? [...groups].reverse() : groups;
    const sortedIds = () => sortedGroups().flatMap(group => group.tracks.map(track => track.id));
    let selected = sortedIds().includes(saved?.track) ? saved.track : sortedIds()[0];
    let wasPlaying = saved?.playing === true, wantsPlay = false, error = false;
    let order = sortedIds(), repeating = saved?.repeat !== false;
    let player, request = 0;
    const buttons = new Map();

    function save() {
      try {
        localStorage.setItem(storage, JSON.stringify({
          vinyl:vinylOn, intensity:Number(intensity.value),
          playlist:playlist.value, track:selected, volume:Number(volume.value), playing:wasPlaying, repeat:repeating
        }));
      } catch { /* Session only. */ }
    }
    function neighbor(id, direction) {
      const index = order.indexOf(id) + direction;
      return repeating ? order[(index + order.length) % order.length] : order[index];
    }
    const shuffled = () => shuffle.getAttribute("aria-pressed") === "true";

    function translateControls() {
      effect.setAttribute("aria-label", I18n.text("vinyl"));
      intensity.setAttribute("aria-label", I18n.text("vinylIntensity"));
      playlist.setAttribute("aria-label", I18n.text("playlist"));
      playlist.options[0].text = I18n.text("allTracks");
      groups.forEach((group, i) => { playlist.options[i+1].text = I18n.text(group.title); });
    }

    function populate() {
      buttons.clear();
      list.replaceChildren();
      for (const group of sortedGroups()) {
        const heading = document.createElement("h3"), rows = document.createElement("ul");
        heading.textContent = I18n.text(group.title);
        for (const track of group.tracks) {
          const row = document.createElement("li"), button = document.createElement("button");
          button.type = "button";
          button.textContent = I18n.text("track."+track.id);
          button.addEventListener("click", () => select(track.id));
          buttons.set(track.id, button);
          row.append(button);
          rows.append(row);
        }
        if (playlist.value === "all") list.append(heading);
        list.append(rows);
      }
    }

    function render() {
      const audible = wantsPlay && player?.playing && !document.hidden;
      const label = I18n.text(wantsPlay ? "pause" : "play");
      const message = I18n.text(error ? "audioError" : audible ? "playing" :
        wantsPlay ? (document.hidden ? "tabHidden" : "preparing") :
        wasPlaying ? "readyResume" : "readyPlay");
      panel.classList.toggle("music-active", wantsPlay);
      deck.classList.toggle("record-playing", Boolean(audible));
      toggle.classList.toggle("music-on", Boolean(audible));
      play.setAttribute("aria-label", label);
      play.title = label;
      title.textContent = I18n.text("track."+selected);
      if (status.textContent !== message) status.textContent = message;
      previous.disabled = !neighbor(selected, -1);
      next.disabled = !neighbor(selected, 1);
      repeat.setAttribute("aria-pressed", String(repeating));
      for (const [id, button] of buttons) {
        if (id === selected) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      }
      level.value = volume.value + "%";
    }

    function select(id) {
      if (!id || id === selected) return;
      selected = id;
      player?.reset(id);
      save();
      render();
    }
    function advance(id) {
      selected = id;
      save();
      render();
    }
    function setPlaying(value) {
      wantsPlay = wasPlaying = value;
      error = false;
      save();
      syncAudio(value);
    }
    async function syncAudio(needle = false) {
      const attempt = ++request;
      if (!wantsPlay || document.hidden) {
        player?.suspend();
        render();
        return;
      }
      try {
        // The initial call comes directly from the play button's trusted gesture.
        player ??= createPlayer(Number(volume.value) / 100, selected, id => neighbor(id, 1), advance, () => setPlaying(false));
        player.setVinyl(amount());
        const start = player.resume(needle === true && amount() > 0);
        render();
        await start;
      } catch {
        if (attempt !== request) return;
        error = true;
        wantsPlay = wasPlaying = false;
        player?.suspend();
        save();
      }
      if (attempt === request) render();
    }

    function setOpen(open, focus = false) {
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      if (!focus) return;
      if (open) play.focus();
      else toggle.focus();
    }
    const togglePanel = () => setOpen(panel.hidden, true);
    toggle.addEventListener("click", togglePanel);
    deck.addEventListener("click", togglePanel);
    element("music-close").addEventListener("click", () => setOpen(false, true));
    document.addEventListener("click", event => {
      if (!panel.hidden && !panel.contains(event.target) && !toggle.contains(event.target) && !deck.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape" || panel.hidden || event.defaultPrevented || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      setOpen(false, true);
    });
    document.addEventListener("visibilitychange", syncAudio);
    play.addEventListener("click", () => setPlaying(!wantsPlay));
    previous.addEventListener("click", () => select(neighbor(selected, -1)));
    next.addEventListener("click", () => select(neighbor(selected, 1)));
    repeat.addEventListener("click", () => {
      repeating = !repeating;
      player?.refreshOrder();
      save();
      render();
    });
    shuffle.addEventListener("click", () => {
      const active = !shuffled();
      shuffle.setAttribute("aria-pressed", String(active));
      rebuildOrder();
      render();
    });
    function rebuildOrder() {
      order = sortedIds();
      if (shuffled()) {
        const rest = order.filter(id => id !== selected);
        for (let i = rest.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [rest[i], rest[j]] = [rest[j], rest[i]];
        }
        order = [selected, ...rest];
      }
      player?.refreshOrder();
    }
    playlist.addEventListener("change", () => {
      const ids = sortedIds();
      if (!ids.includes(selected)) {
        selected = ids[0];
        player?.reset(selected);
      }
      rebuildOrder();
      populate();
      render();
      list.scrollTop = 0;
      buttons.get(selected).scrollIntoView({block:"nearest"});
      save();
    });
    volume.addEventListener("input", () => {
      player?.setVolume(Number(volume.value) / 100);
      level.value = volume.value + "%";
      save();
    });
    environment.addEventListener("change", () => {
      if (!shuffled()) order = sortedIds();
      player?.refreshOrder();
      populate();
      render();
    });
    translateControls();
    I18n.onChange(() => {
      const scroll = list.scrollTop;
      translateControls();
      updateEffect();
      populate();
      render();
      list.scrollTop = scroll;
    });
    updateEffect();
    populate();
    render();
    if (params.get("music") === "open") setOpen(true);
  }
  return {mount};
})();
