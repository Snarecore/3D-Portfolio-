export function createSoundscape(ctx: AudioContext) {
    const master = ctx.createGain(),
        filter = ctx.createBiquadFilter(),
        noise = ctx.createBufferSource();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    noise.loop = true;
    noise.connect(filter);
    filter.connect(master);
    master.connect(ctx.destination);
    filter.type = 'lowpass';
    master.gain.value = 0;
    noise.start();
    function note(hz: number, end: number, duration: number, level: number) {
        const osc = ctx.createOscillator(),
            gain = ctx.createGain(),
            at = ctx.currentTime;
        osc.frequency.value = hz;
        osc.frequency.exponentialRampToValueAtTime(end, at + duration);
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(level, at + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
        osc.connect(gain);
        gain.connect(master);
        osc.start();
        osc.stop(at + duration + 0.01);
    }
    let beat = 0,
        next = 0,
        chirp = 0,
        foot = 0,
        lastVolume = -1,
        lastFilter = 0;
    const melody = [
        261.63, 329.63, 392, 493.88, 440, 392, 329.63, 293.66, 220, 329.63, 392, 440, 523.25, 392,
        293.66, 329.63,
    ];
    return (level: number, speed: number, surface: string, music: boolean) => {
        const now = ctx.currentTime;
        if (lastVolume !== level) {
            master.gain.setTargetAtTime(level * 0.56, now, 0.1);
            lastVolume = level;
        }
        if (!level) return;
        if (now - lastFilter > 0.08) {
            filter.frequency.setTargetAtTime(
                350 + 120 * Math.sin(now * 1.45) + (surface === 'air' ? speed * 150 : 0),
                now,
                0.12,
            );
            lastFilter = now;
        }
        if (now >= next && music) {
            const hz = melody[beat++ % melody.length];
            note(hz, hz, 1.75, 0.13);
            if (beat % 4 === 1) note(hz / 2, hz / 2, 3.7, 0.095);
            next = now + 0.74;
        }
        if (now >= chirp) {
            note(2200, 3800, 0.16, 0.044);
            chirp = now + 4 + Math.random() * 7;
        }
        if (speed > 0.3 && now >= foot && surface !== 'air' && surface !== 'sea') {
            const pitch = surface === 'wood' ? 230 : surface === 'stone' ? 390 : 125;
            note(pitch, pitch * 0.4, 0.105, 0.23);
            foot = now + Math.max(0.18, 0.88 / speed);
        }
    };
}
