// Timelines for every scene. Times come from the narration cues: c(k, f) = start of cue k plus fraction f of its length.
const PI = Math.PI,
  DEG = PI / 180;
const hide = (b, ...a) => a.forEach((x) => (b[x + '.o'] = 0));
const SC = [1, 2, 3, 4].map((i) => 'sc' + i);
// State at the START of step n (what is already built).
export function stage(n) {
  const b = {};
  if (n <= 3) {
    hide(b, 'frame', 'zcar');
    b['mat.o'] = 1;
    b['stand.o'] = 1;
    b.coaxBench = 1;
  }
  if (n == 1) hide(b, 'rod', 'pig', 'stand');
  if (n <= 2) hide(b, 'xoring', 'ring');
  if (n <= 3) hide(b, 'coax');
  if (n <= 4) hide(b, 'cscrews');
  if (n <= 5) hide(b, 'noring', 'nozzle', ...SC, 'res', 'resw');
  if (n <= 6) hide(b, 'collector', 'drain');
  if (n <= 7) hide(b, 'pump', 'trap', 'trapw', 't1', 't2', 't3');
  if (n <= 8) {
    Object.assign(b, { level: 0, dome: 0, flow: 0, pool: 0, resLevel: 0.12, trapLevel: 0 });
    for (const t of ['t1', 't2', 't3', 'drain']) b[t + '.fill'] = 0;
  }
  return b;
}
const chip = (A, n, title) =>
  A.hud({ k: 'chip', t0: 0.15, small: n ? `STEP ${n} OF 10` : 'TRAINING', title });
export const DEFS = {};

DEFS.intro = (A) => {
  const c = A.c;
  A.set({ camAz: 16, camEl: 14, camD: 720, camY: -40, 'plate.o': 1, flat: 1 });
  A.hud({
    k: 'big',
    t0: 0.2,
    t1: c(0, 0.5),
    title: 'Acoustic dispense head',
    sub: 'How it works, and how to build it',
    doc: 'WI-2040-01 · REV C · TRAINING',
  });
  A.hud({ k: 'note', t0: 0.2, t1: c(0, 0.5), text: 'Representative assembly · example values' });
  A.cam(0, c(1), { Az: 44, D: 640 });
  A.tw(c(1) - 0.7, c(1) + 1.0, 'cut', 1);
  A.cam(c(1) - 0.5, c(1) + 2.0, { Az: 45, El: 7, D: 225, Y: 44 });
  A.tw(c(1, 0.42), c(1, 0.52), 'beam.o', 1);
  A.tw(c(1, 0.42), c(1, 0.42), 'pingAuto', 1);
  A.hud({ k: 'axis', t0: c(1) + 1.6, t1: c(3) - 0.3 });
  A.hud({ k: 'lbl', a: 'lens', t0: c(1, 0.05), t1: c(2) - 0.3, text: 'Transducer + lens', dx: -150, dy: 40 });
  A.hud({
    k: 'lbl',
    a: 'water',
    t0: c(1, 0.5),
    t1: c(2) - 0.3,
    text: 'Water carries the sound',
    dx: -150,
    dy: 70,
  });
  A.hud({ k: 'lbl', a: 'plate', t0: c(1, 0.75), t1: c(3) - 0.3, text: 'Source plate', dx: 90, dy: 30 });
  A.hud({
    k: 'list',
    t0: c(1, 0.55),
    t1: c(2) - 0.4,
    label: 'Sound path',
    rows: [
      ['Frequency', '10 MHz', c(1, 0.58)],
      ['Wavelength in water', '0.15 mm', c(1, 0.66)],
      ['Water path', '25 mm', c(1, 0.74)],
      ['Round trip', '≈ 34 µs', c(1, 0.82)],
    ],
  });
  A.mv(c(2) - 1.0, c(2) - 0.2, 'dest', { o: 1 });
  A.cam(c(2) - 0.8, c(2) + 0.8, { Y: 62, D: 235, El: 4 });
  A.hud({
    k: 'lbl',
    a: 'dest',
    t0: c(2) - 0.2,
    t1: c(3) - 0.3,
    text: 'Destination plate, upside down',
    dx: 90,
    dy: -30,
  });
  for (let i = 0; i < 3; i++) {
    const te = c(2, 0.28) + i * 1.35;
    A.tw(te, te, 'dropP', 0);
    A.tw(te, te, 'drop.o', 1);
    A.tw(te, te + 0.3, 'dropP', 1, true);
    A.tw(te + 0.31, te + 0.31, 'dropP', -1);
    A.tw(te + 0.3, te + 0.3, 'dd' + i + '.o', 1);
    if (i < 2) {
      A.tw(te + 0.5, te + 0.95, 'plate.x', -4.5 * (i + 1));
      A.tw(te + 0.5, te + 0.95, 'dest.x', -4.5 * (i + 1));
    }
  }
  A.hud({
    k: 'lbl',
    a: 'well',
    t0: c(2, 0.3),
    t1: c(3) - 0.3,
    text: 'One droplet per pulse',
    sub: 'a few nanolitres',
    dx: -170,
    dy: -20,
    tone: 'gold',
  });
  A.cam(c(3) - 0.4, A.D, { D: 330, Y: 42, El: 10, Az: 54 });
  A.hud({ k: 'kp', t0: c(3), text: 'Lens → water → plate → liquid surface: the sound path' });
};

DEFS.parts = (A) => {
  const c = A.c;
  A.set({
    camAz: 28,
    camEl: 10,
    camD: 680,
    camY: -40,
    level: 0,
    dome: 0,
    flow: 0,
    pool: 0,
    trapLevel: 0,
    resLevel: 0.5,
    't1.fill': 0,
    't2.fill': 0,
    't3.fill': 0,
    'drain.fill': 0,
  });
  chip(A, 0, 'Every part you will handle');
  A.tw(c(0) - 0.1, c(0) + 1.9, 'explode', 1);
  A.cam(c(0) - 0.1, c(0) + 1.9, { D: 900, Y: -8, Az: 38, El: 7 });
  const L = (a, k, f, it, text, dx, dy) =>
      A.hud({ k: 'lbl', a, it, t0: c(k, f), t1: A.D - 1.6, text, dx, dy }),
    H = (n, k, f) => {
      A.mv(c(k, f), c(k, f) + 0.35, n, { hl: 0.8 });
      A.mv(c(k, f) + 1.3, c(k, f) + 1.8, n, { hl: 0 });
    };
  L('lens', 1, 0.03, 1, 'Transducer + lens', -150, -4);
  H('xdcr', 1, 0.03);
  L('ring', 1, 0.14, 3, 'Retaining ring', -150, -40);
  L('xoring', 1, 0.22, 4, 'O-rings', 140, 34);
  L('rod', 1, 0.42, 2, 'Carrier rod', -190, 70);
  H('rod', 1, 0.42);
  L('cable', 1, 0.7, 5, 'Coax cable', 170, 46);
  H('coax', 1, 0.7);
  L('nozzle', 2, 0.05, 7, 'Nozzle', -150, -30);
  H('nozzle', 2, 0.05);
  L('base', 2, 0.2, 8, 'Base', -150, 6);
  L('sc2', 2, 0.3, 9, 'Screws, M3 ×4', 150, -24);
  L('collector', 2, 0.6, 11, 'Collector', 150, 0);
  H('collector', 2, 0.6);
  L('zstage', 3, 0.05, 6, 'Z-stage', 190, 14);
  H('zcar', 3, 0.05);
  L('clamp', 3, 0.2, 10, 'Clamp screws ×2', -200, 120);
  L('pump', 3, 0.45, 14, 'Pump', 120, 16);
  H('pump', 3, 0.45);
  L('trap', 3, 0.58, 13, 'Bubble trap', 130, -44);
  H('trap', 3, 0.58);
  L('res', 3, 0.72, 12, 'Reservoir + tubing', -120, -70);
  A.tw(A.D - 1.5, A.D - 0.15, 'explode', 0);
  A.cam(A.D - 1.5, A.D - 0.15, { D: 680, Y: -40 });
};

DEFS.risks = (A) => {
  const c = A.c;
  A.set({
    cut: 1,
    camAz: 45,
    camEl: 8,
    camD: 320,
    camY: 40,
    'plate.o': 1,
    flat: 1,
    dropX: -3.3,
    dropDx: -1.2,
  });
  chip(A, 0, 'Three things ruin a dispense head');
  // 1 lens
  A.mv(c(1) - 0.5, c(1) - 0.1, 'plate', { o: 0 });
  A.tw(c(1) - 0.5, c(1), 'flat', 0);
  A.mv(c(1) - 0.5, c(1), 'water', { o: 0.25 });
  A.cam(c(1) - 0.5, c(1) + 0.9, { El: 40, D: 92, Y: 39 });
  A.mv(c(1, 0.3), c(1, 0.42), 'scratch', { o: 1 });
  A.hud({
    k: 'lbl',
    a: 'lens',
    t0: c(1, 0.35),
    t1: c(2) - 0.5,
    text: 'Scratch or fingerprint',
    sub: 'scatters the sound',
    dx: 130,
    dy: -70,
    tone: 'bad',
  });
  A.tw(c(1, 0.6), c(1, 0.6), 'beamBad', 1);
  A.mv(c(1, 0.6), c(1, 0.7), 'beam', { o: 1 });
  // 2 air
  A.mv(c(2) - 0.5, c(2) - 0.2, 'scratch', { o: 0 });
  A.mv(c(2) - 0.5, c(2) - 0.3, 'beam', { o: 0 });
  A.tw(c(2) - 0.25, c(2) - 0.25, 'beamBad', 0);
  A.mv(c(2) - 0.5, c(2), 'water', { o: 1 });
  A.cam(c(2) - 0.5, c(2) + 0.7, { El: 5, D: 185, Y: 42 });
  A.tw(c(2) - 0.2, c(2, 0.2), 'bub', 0.7);
  A.mv(c(2, 0.3), c(2, 0.42), 'lensbub', { o: 1 });
  A.tw(c(2, 0.5), c(2, 0.5), 'beamBad', 1);
  A.tw(c(2, 0.5), c(2, 0.5), 'beamLen', 0.07);
  A.mv(c(2, 0.5), c(2, 0.6), 'beam', { o: 1 });
  A.hud({
    k: 'lbl',
    a: 'lens',
    t0: c(2, 0.4),
    t1: c(3) - 0.5,
    text: 'Bubble on the lens',
    sub: 'blocks the beam',
    dx: 140,
    dy: -40,
    tone: 'bad',
  });
  // 3 tilt
  A.mv(c(3) - 0.5, c(3) - 0.2, 'lensbub', { o: 0 });
  A.tw(c(3) - 0.5, c(3) - 0.1, 'bub', 0);
  A.mv(c(3) - 0.5, c(3) - 0.3, 'beam', { o: 0 });
  A.tw(c(3) - 0.25, c(3) - 0.25, 'beamLen', 1);
  A.tw(c(3) - 0.25, c(3) - 0.25, 'beamBad', 0);
  A.mv(c(3) - 0.4, c(3), 'plate', { o: 1 });
  A.tw(c(3) - 0.4, c(3), 'flat', 1);
  A.cam(c(3) - 0.5, c(3) + 0.7, { El: 4, D: 250, Y: 46, Az: 0 });
  A.tw(c(3) - 0.5, c(3) - 0.5, 'cut', 1);
  A.tw(c(3, 0.25), c(3, 0.5), 'tilt', 3);
  A.mv(c(3, 0.5), c(3, 0.6), 'beam', { o: 1 });
  A.tw(c(3, 0.5), c(3, 0.5), 'beamBad', 1);
  for (let i = 0; i < 2; i++) {
    const te = c(3, 0.68) + i * 0.9;
    A.tw(te, te, 'dropP', 0);
    A.tw(te, te, 'drop.o', 1);
    A.tw(te, te + 0.4, 'dropP', 0.3, true);
    A.tw(te + 0.41, te + 0.41, 'dropP', -1);
  }
  A.hud({
    k: 'lbl',
    a: 'well',
    t0: c(3, 0.55),
    t1: c(4) - 0.4,
    text: 'Crooked: drop misses the well',
    dx: 130,
    dy: -50,
    tone: 'bad',
  });
  // 4 summary
  A.mv(c(4) - 0.4, c(4) - 0.1, 'beam', { o: 0 });
  A.tw(c(4) - 0.4, c(4), 'tilt', 0);
  A.cam(c(4) - 0.4, c(4) + 0.8, { D: 330, Y: 40, El: 8, Az: 45 });
  A.tw(c(4) - 0.1, c(4) - 0.1, 'beamBad', 0);
  A.mv(c(4, 0.2), c(4, 0.35), 'beam', { o: 1 });
  A.hud({
    k: 'tri',
    t0: c(4) - 0.1,
    items: ['Damaged lens', 'Air in the water', 'Tilt'],
    at: [c(4), c(4, 0.15), c(4, 0.3)],
  });
};

DEFS.s1 = (A) => {
  const c = A.c;
  A.set({
    ...stage(1),
    'mat.y': 141,
    'nest.o': 1,
    camAz: 24,
    camEl: 22,
    camD: 200,
    camY: 33,
    'loupe.x': 70,
    'loupe.y': 90,
    'loupe.z': 30,
    'probes.y': 20,
  });
  chip(A, 1, 'Inspect the transducer');
  A.cam(0, c(1), { D: 150, Az: 40 });
  A.hud({ k: 'kp', t0: c(1, 0.02), text: 'Wrist strap and gloves on' });
  A.mv(c(1, 0.14), c(1, 0.32), 'loupe', { o: 1, x: 0, y: 52, z: 0 });
  A.cam(c(1, 0.12), c(1, 0.36), { El: 50, D: 118, Y: 40 });
  A.mv(c(1, 0.34), c(1, 0.5), 'loupe', { x: 3, z: -2 });
  A.mv(c(1, 0.5), c(1, 0.68), 'loupe', { x: -2.5, z: 2.5 });
  A.hud({
    k: 'lbl',
    a: 'lens',
    t0: c(1, 0.34),
    t1: c(2) - 0.5,
    text: 'Lens face at 10×',
    sub: 'no scratches, chips or residue',
    dx: 150,
    dy: -70,
    tone: 'gold',
  });
  A.hud({ k: 'kp', t0: c(1, 0.8), text: 'Never touch the lens face', tone: 'bad' });
  A.mv(c(2) - 0.8, c(2) - 0.2, 'loupe', { o: 0, x: 70, y: 90 });
  A.cam(c(2) - 0.6, c(2) + 0.7, { El: 5, D: 150, Y: 46, Az: 14 });
  A.tw(c(2) - 0.6, c(2) + 0.2, 'xdcr.y', 24);
  A.mv(c(2) + 0.2, c(2) + 0.9, 'probes', { o: 1, y: 51.5 });
  A.hud({ k: 'lbl', a: 'pins', t0: c(2) + 0.9, text: 'Across the connector pins', dx: -130, dy: 50 });
  A.hud({
    k: 'read',
    t0: c(2) + 0.7,
    label: 'Capacitance at 1 kHz',
    unit: 'nF',
    lo: 1.1,
    hi: 1.4,
    dp: 2,
    from: 0,
    to: 1.24,
    ta: c(2) + 1.0,
    tb: c(2) + 2.6,
    lim: '1.25 ± 0.15 nF',
  });
};

DEFS.s2 = (A) => {
  const c = A.c;
  A.set({
    ...stage(2),
    camAz: 30,
    camEl: 14,
    camD: 230,
    camY: 30,
    'xdcr.in': 0,
    'xoring.o': 1,
    'xoring.in': 0,
    'ring.in': 0,
    'wrench.y': 24.6,
    'wrench.ry': 0.7,
  });
  chip(A, 2, 'Seat the transducer in the carrier');
  A.cam(0, c(1), { D: 200 });
  A.mv(c(1), c(1, 0.45), 'xoring', { in: 1 });
  A.mv(c(1, 0.45), c(1, 0.65), 'xoring', { hl: 1 });
  A.mv(c(2) - 0.3, c(2), 'xoring', { hl: 0 });
  A.hud({
    k: 'lbl',
    a: 'xoring',
    t0: c(1, 0.4),
    t1: c(2),
    text: 'DI water only',
    sub: 'never grease',
    dx: -130,
    dy: -40,
    tone: 'gold',
  });
  A.mv(c(2), c(2, 0.6), 'xdcr', { in: 1 });
  A.cam(c(2, 0.25), c(2, 0.9), { El: 4, D: 118, Y: 30 });
  A.hud({ k: 'kp', t0: c(2, 0.05), text: 'Press on the outer shoulder only' });
  A.hud({
    k: 'lbl',
    a: 'shoulder',
    t0: c(2, 0.65),
    t1: c(3) - 0.2,
    text: 'Flat all the way around',
    sub: '0.05 mm feeler must not enter',
    dx: 120,
    dy: 50,
  });
  A.cam(c(3) - 0.4, c(3) + 0.5, { El: 16, D: 190, Y: 30, Az: 22 });
  A.mv(c(3) - 0.3, c(3) - 0.1, 'ring', { o: 1 });
  A.mv(c(3) - 0.1, c(3, 0.4), 'ring', { in: 1 });
  A.tw(c(3) - 0.1, c(3, 0.45), 'ring.ry', PI * 4);
  A.mv(c(3, 0.42), c(3, 0.55), 'wrench', { o: 1 });
  A.tw(c(3, 0.55), c(3, 0.98), 'wrench.ry', -0.5);
  A.tw(c(3, 0.55), c(3, 0.98), 'ring.ry', PI * 4 - 1.2);
  A.hud({
    k: 'read',
    t0: c(3, 0.45),
    label: 'Retaining ring torque',
    unit: 'N·m',
    lo: 0.55,
    hi: 0.65,
    dp: 2,
    from: 0,
    to: 0.6,
    ta: c(3, 0.55),
    tb: c(3, 0.98),
    lim: '0.60 ± 0.05 N·m',
  });
};

DEFS.s3 = (A) => {
  const c = A.c;
  A.set({
    ...stage(3),
    camAz: 32,
    camEl: 9,
    camD: 360,
    camY: -30,
    'coax.o': 1,
    coaxIn: 0,
    coaxGrow: 0,
    pig: 0,
    'wrench.s': 0.42,
    'wrench.y': -89.6,
    'wrench.ry': 0.9,
    'probes.rz': PI,
    'probes.x': 117,
    'probes.y': -80,
    'probes.z': 12,
  });
  chip(A, 3, 'Route and connect the coax');
  A.mv(c(1) - 0.4, c(1, 0.12), 'rod', { o: 0.2 });
  A.tw(c(1, 0.1), c(1, 0.85), 'pig', 1, true);
  A.mv(c(1, 0.95), A.end(1) + 0.7, 'rod', { o: 1 });
  A.hud({ k: 'kp', t0: c(1, 0.2), text: 'No kinks. Bends wider than 15 mm radius' });
  A.cam(c(2) - 0.7, c(2) + 0.4, { Y: -88, D: 165, El: 3, Az: 24, X: 5 });
  A.tw(c(2) - 0.3, c(2) - 0.3, 'coaxGrow', 0.1);
  A.tw(c(2) - 0.3, c(2, 0.25), 'coaxIn', 1);
  A.tw(c(2, 0.25), c(2, 0.7), 'coax.ry', PI * 3);
  A.mv(c(2, 0.3), c(2, 0.4), 'wrench', { o: 1 });
  A.tw(c(2, 0.42), c(2, 0.78), 'wrench.ry', -0.2);
  A.hud({ k: 'kp', t0: c(2, 0.4), t1: c(4) - 0.3, text: 'SMA wrench only. Never pliers', tone: 'warn' });
  A.hud({
    k: 'list',
    t0: c(2, 0.3),
    t1: c(3) - 0.2,
    label: 'SMA break-over wrench',
    rows: [
      ['Preset', '0.56 N·m', c(2, 0.34)],
      ['Broke over', 'Yes, one pull', c(2, 0.78)],
    ],
    foot: ['Attribute check', c(2, 0.8)],
  });
  A.mv(c(3) - 0.5, c(3) - 0.2, 'wrench', { o: 0 });
  A.cam(c(3) - 0.5, c(3) + 0.7, { Y: -76, D: 330, El: 9, Az: 30, X: 34 });
  A.tw(c(3) - 0.3, c(3, 0.85), 'coaxGrow', 1, true);
  A.hud({ k: 'lbl', a: 'clip', t0: c(3, 0.2), t1: c(4) - 0.3, text: 'Strain relief clip', dx: 110, dy: -60 });
  A.hud({
    k: 'lbl',
    a: 'loop',
    t0: c(3, 0.6),
    t1: c(4) - 0.3,
    text: 'Leave a loop for Z travel',
    dx: -120,
    dy: 40,
    tone: 'gold',
  });
  A.cam(c(4) - 0.5, c(4) + 0.6, { X: 104, Y: -108, Z: 12, D: 175, El: 15, Az: 14 });
  A.mv(c(4, 0.1), c(4, 0.3), 'probes', { o: 1, y: -112.6 });
  A.hud({ k: 'lbl', a: 'cabend', t0: c(4, 0.3), text: 'Free end of the cable', dx: -110, dy: -70 });
  A.hud({
    k: 'read',
    t0: c(4, 0.25),
    label: 'Capacitance at the cable end',
    unit: 'nF',
    lo: 1.18,
    hi: 1.52,
    dp: 2,
    from: 0,
    to: 1.36,
    ta: c(4, 0.35),
    tb: c(4, 0.85),
    lim: '1.35 ± 0.17 nF',
    eng: 'element 1.25 nF + 1 m cable 0.10 nF',
    engAt: c(4, 0.5),
  });
};

DEFS.s4 = (A) => {
  const c = A.c;
  A.set({
    ...stage(4),
    rodY: -50,
    'rod.z': 140,
    'coax.o': 0,
    'cscrews.in': 0,
    camAz: 40,
    camEl: 6,
    camD: 660,
    camY: -70,
    'driver.rx': PI / 2,
    'driver.x': -7,
    'driver.y': -120,
    'driver.z': 60,
    'gauge.in': 0,
  });
  chip(A, 4, 'Mount on the Z-stage and center');
  A.tw(c(0, 0.15), c(0, 0.75), 'rod.z', 0);
  A.mv(c(0, 0.78), A.end(0) + 0.2, 'coax', { o: 1 });
  A.cam(c(0, 0.6), c(1), { D: 420, Y: -105, Az: 30, El: 8 });
  A.tw(c(1) - 0.25, c(1) - 0.25, 'cscrews.o', 1);
  A.mv(c(1) - 0.2, c(1, 0.15), 'cscrews', { in: 1 });
  A.mv(c(1, 0.15), c(1, 0.3), 'driver', { o: 1, z: 13.8 });
  A.tw(c(1, 0.3), c(1, 0.55), 'driver.ry', -2);
  A.mv(c(1, 0.58), c(1, 0.7), 'driver', { x: 7 });
  A.tw(c(1, 0.7), c(1, 0.95), 'driver.ry', -4);
  A.hud({
    k: 'list',
    t0: c(1, 0.1),
    t1: c(2) + 0.2,
    label: 'Clamp screws, 0.80 ± 0.05 N·m',
    rows: [
      ['Screw 1', '0.80 N·m', c(1, 0.55)],
      ['Screw 2', '0.81 N·m', c(1, 0.95)],
    ],
    foot: ['Both in limits', c(1, 0.97)],
  });
  A.mv(c(2) - 0.35, c(2) - 0.05, 'driver', { o: 0, z: 60 });
  A.cam(c(2) - 0.3, c(2) + 1.0, { Az: 36, El: 22, D: 330, Y: 0 });
  A.hud({
    k: 'kp',
    t0: c(2) - 0.2,
    t1: c(3) - 0.2,
    text: 'Pinch point: fingers clear of the stage',
    tone: 'warn',
  });
  A.hud({ k: 'kp', t0: c(2, 0.3), t1: c(3) - 0.2, text: 'Jog at slow speed' });
  A.tw(c(2, 0.1), A.end(2) + 1.0, 'rodY', 0);
  A.hud({
    k: 'lbl',
    a: 'bore',
    t0: c(2, 0.55),
    t1: c(3) - 0.2,
    text: 'Never touches the bore',
    dx: -130,
    dy: 50,
    tone: 'gold',
  });
  A.tw(c(3) - 0.2, c(3) - 0.2, 'gauge.o', 1);
  A.mv(c(3) - 0.15, c(3, 0.13), 'gauge', { in: 1 });
  A.cam(c(3) - 0.2, c(3) + 0.9, { El: 36, D: 245, Y: 22, Az: 28 });
  A.hud({
    k: 'lbl',
    a: 'register',
    t0: c(3, 0.1),
    t1: c(3, 0.5),
    text: 'Nozzle register',
    sub: 'the datum: the nozzle locates here',
    dx: -120,
    dy: 70,
    tone: 'gold',
  });
  const t0 = c(3, 0.3),
    slot = (A.D - 0.9 - t0) / 4,
    vals = ['0.000', '+0.020', '+0.035', '+0.015'],
    rows = [];
  [0, 1, 2, 3].forEach((i) => {
    const t = t0 + i * slot;
    if (i) A.tw(t, t + slot * 0.55, 'gauge.ry', (-i * PI) / 2);
    rows.push([i * 90 + '°', vals[i] + ' mm', t + (i ? slot * 0.65 : 0.25)]);
  });
  A.hud({
    k: 'list',
    t0: c(3, 0.22),
    label: 'Centering gauge G1',
    fcf: ['Ø 0.10', 'A'],
    fcfNote: 'A = nozzle register',
    rows,
    foot: ['Range 0.035 mm (≤ 0.10)', t0 + 3.8 * slot],
    eng: '0.035 mm sweep = 0.018 mm off axis',
    engAt: t0 + 3.9 * slot,
  });
};

DEFS.s5 = (A) => {
  const c = A.c;
  A.set({
    ...stage(5),
    camAz: 34,
    camEl: 24,
    camD: 430,
    camY: 22,
    'nozzle.o': 1,
    'nozzle.in': 0,
    'noring.o': 1,
    'noring.in': 0,
    'driver.y': 90,
    'driver.x': 60,
  });
  SC.forEach((s) => A.set({ [s + '.in']: 0 }));
  chip(A, 5, 'Assemble the nozzle to the base');
  A.cam(0, c(1), { D: 380 });
  A.mv(c(1), c(1, 0.6), 'noring', { in: 1 });
  A.mv(c(1, 0.6), c(1, 0.85), 'noring', { hl: 1 });
  A.mv(c(2) - 0.3, c(2), 'noring', { hl: 0 });
  A.hud({
    k: 'lbl',
    a: 'noring',
    t0: c(1, 0.5),
    t1: c(2) - 0.1,
    text: 'O-ring fully in the groove',
    sub: 'wet with DI water, no twist',
    dx: -120,
    dy: 60,
    tone: 'gold',
  });
  A.cam(c(2) - 0.3, c(2) + 0.5, { El: 10, D: 390, Y: 34 });
  A.mv(c(2), c(2, 0.8), 'nozzle', { in: 1 });
  A.hud({
    k: 'lbl',
    a: 'lens',
    t0: c(2, 0.15),
    t1: c(2, 0.75),
    text: 'Straight down. Never touch the lens',
    dx: 130,
    dy: 10,
    tone: 'gold',
  });
  SC.forEach((s, i) => {
    A.tw(c(3) - 0.5 + i * 0.1, c(3) - 0.5 + i * 0.1, s + '.o', 1);
    A.mv(c(3) - 0.45 + i * 0.1, c(3) - 0.05 + i * 0.1, s, { in: 1 });
  });
  A.cam(c(3) - 0.5, c(3) + 0.4, { El: 46, D: 330, Y: 12, Az: 24 });
  const order = [1, 3, 2, 4, 1, 3, 2, 4],
    ts = c(3, 0.16),
    slot = (A.end(3) + 1.3 - ts) / 8,
    hit = {};
  order.forEach((n, j) => {
    const ph = (45 + 90 * (n - 1)) * DEG,
      t = ts + j * slot;
    A.mv(t, t + slot * 0.4, 'driver', { o: 1, x: 21 * Math.sin(ph), z: 21 * Math.cos(ph), y: 8.5 });
    A.tw(t + slot * 0.45, t + slot * 0.93, 'driver.ry', -(j + 1) * 1.8);
    A.tw(t + slot * 0.45, t + slot * 0.93, 'sc' + n + '.ry', -(j < 4 ? 2.2 : 3.0));
    (hit[n] = hit[n] || []).push(t + slot * 0.93);
  });
  [1, 2, 3, 4].forEach((n) =>
    A.hud({ k: 'badge', a: 'sc' + n, n, t0: c(3) - 0.1, t1: c(4) + 0.2, on: hit[n][0], dy: -30 }),
  );
  A.hud({ k: 'kp', t0: c(3, 0.1), text: 'Cross pattern: 1, 3, 2, 4' });
  A.hud({
    k: 'tq',
    t0: c(3, 0.08),
    label: 'Base screws, 0.80 ± 0.05 N·m',
    v1: '0.40',
    rows: [
      ['1', hit[1][0], hit[1][1], '0.80'],
      ['2', hit[2][0], hit[2][1], '0.81'],
      ['3', hit[3][0], hit[3][1], '0.79'],
      ['4', hit[4][0], hit[4][1], '0.80'],
    ],
    lim: 'N·m, digital driver',
    done: hit[4][1] + 0.1,
    eng: '≈ 1.3 kN clamp per screw (K = 0.2)',
    engAt: hit[4][1] + 0.3,
  });
  A.mv(c(4) - 0.35, c(4), 'driver', { o: 0, y: 90 });
  A.cam(c(4) - 0.3, c(4) + 0.5, { El: 6, D: 300, Y: 26, Az: 0 });
  A.tw(c(4, 0.15), c(4, 0.5), 'nozzle.rz', 0.055);
  A.tw(c(4, 0.75), A.end(4) + 0.4, 'nozzle.rz', 0);
  A.hud({
    k: 'lbl',
    a: 'ntip',
    t0: c(4, 0.3),
    t1: A.end(4) + 0.25,
    text: 'Circle pattern: nozzle tilts',
    dx: -120,
    dy: -30,
    tone: 'bad',
  });
};

DEFS.s6 = (A) => {
  const c = A.c;
  A.set({
    ...stage(6),
    camAz: 24,
    camEl: 20,
    camD: 460,
    camY: 14,
    camX: -8,
    'collector.o': 1,
    'collector.in': 0,
    'drain.o': 1,
    'drain.grow': 0,
  });
  chip(A, 6, 'Fit the collector and drain');
  A.mv(c(0, 0.3), c(0, 0.72), 'collector', { in: 1 });
  A.mv(c(0, 0.72), c(0, 0.88), 'collector', { hl: 0.7 });
  A.mv(A.end(0), A.end(0) + 0.6, 'collector', { hl: 0 });
  A.hud({
    k: 'lbl',
    a: 'cfloor',
    t0: c(0, 0.7),
    t1: c(1) + 0.2,
    text: 'Flat on the base',
    sub: 'no rocking at opposite corners',
    dx: -110,
    dy: 70,
  });
  A.cam(c(1) - 0.6, c(1) + 0.8, { D: 600, Y: -50, X: -50, Az: 6, El: 11 });
  A.tw(c(1), c(1, 0.38), 'drain.grow', 1, true);
  A.hud({ k: 'kp', t0: c(1, 0.05), text: 'Drain: one continuous slope' });
  A.hud({
    k: 'lbl',
    a: 'drain',
    t0: c(1, 0.3),
    t1: c(1, 0.62),
    text: 'Downhill all the way',
    dx: 130,
    dy: -10,
    tone: 'gold',
  });
  A.mv(c(1, 0.58), c(1, 0.68), 'drainbad', { o: 0.95 });
  A.mv(c(1, 0.58), c(1, 0.68), 'drain', { o: 0.15 });
  A.hud({
    k: 'lbl',
    a: 'drainbad',
    t0: c(1, 0.62),
    t1: A.D - 0.9,
    text: 'Upward loop',
    sub: 'holds water, floods the collector',
    dx: 130,
    dy: -40,
    tone: 'bad',
  });
  A.mv(A.D - 1.0, A.D - 0.5, 'drainbad', { o: 0 });
  A.mv(A.D - 1.0, A.D - 0.5, 'drain', { o: 1 });
};

DEFS.s7 = (A) => {
  const c = A.c;
  A.set({
    ...stage(7),
    camAz: 50,
    camEl: 13,
    camD: 740,
    camY: -75,
    camX: 20,
    'pump.o': 1,
    'pump.in': 0,
    'trap.o': 1,
    'trap.in': 0,
    'trapw.o': 1,
  });
  ['t1', 't2', 't3'].forEach((t) => A.set({ [t + '.o']: 1, [t + '.grow']: 0 }));
  chip(A, 7, 'Plumb the pump, bubble trap and inlet');
  A.mv(c(0, 0.2), c(0, 0.5), 'pump', { in: 1 });
  A.mv(c(0, 0.35), c(0, 0.62), 'trap', { in: 1 });
  A.tw(c(0, 0.62), c(0, 0.9), 't1.grow', 1, true);
  A.tw(c(0, 0.88), A.end(0) + 0.6, 't2.grow', 1, true);
  A.tw(A.end(0) + 0.5, A.end(0) + 1.4, 't3.grow', 1, true);
  A.hud({ k: 'lbl', a: 'pump', t0: c(0, 0.5), t1: c(1) - 0.3, text: 'Pump', dx: 90, dy: -60 });
  A.hud({ k: 'lbl', a: 'trap', t0: c(0, 0.62), t1: c(1) - 0.3, text: 'Bubble trap', dx: 110, dy: -50 });
  A.hud({ k: 'lbl', a: 'inlet', t0: A.end(0) + 1.2, t1: c(1) + 0.2, text: 'Inlet', dx: 100, dy: -50 });
  A.cam(c(1) - 0.4, c(1) + 0.7, { X: 75, Y: -40, Z: -30, D: 270, Az: 32, El: 7 });
  A.mv(c(1, 0.25), c(1, 0.45), 'plumb', { o: 1 });
  A.hud({
    k: 'lbl',
    a: 'trap',
    t0: c(1, 0.3),
    t1: c(2) - 0.5,
    text: 'Vertical',
    dx: 120,
    dy: 30,
    tone: 'gold',
  });
  A.hud({ k: 'lbl', a: 'vent', t0: c(1, 0.6), t1: c(2) - 0.5, text: 'Vent up', dx: -100, dy: -40 });
  A.mv(c(2) - 0.5, c(2) - 0.2, 'plumb', { o: 0 });
  A.cam(c(2) - 0.5, c(2) + 0.5, { X: 66, Y: -12, Z: 0, D: 215, Az: 12, El: 10 });
  A.tw(c(2) - 0.5, c(2) - 0.05, 't3push', 0);
  A.tw(c(2, 0.08), c(2, 0.24), 't3push', 1);
  A.hud({
    k: 'lbl',
    a: 'inlet',
    t0: c(2, 0.22),
    t1: c(2, 0.48),
    text: 'Fully onto the barb',
    dx: 110,
    dy: -50,
  });
  A.cam(c(2, 0.44), c(2, 0.66), { X: 40, Y: -68, Z: 5, D: 700, Az: 52, El: 14 });
  A.hud({ k: 'kp', t0: c(2, 0.3), text: 'Then tug every joint' });
  ['j1', 'j2', 'j3', 'j4'].forEach((j, i) =>
    A.hud({ k: 'badge', a: j, n: '✓', t0: c(2, 0.62), on: c(2, 0.68) + i * 0.35 }),
  );
  A.hud({ k: 'kp', t0: c(2, 0.7), text: 'A loose tube pulls air in', tone: 'warn' });
};

DEFS.s8 = (A) => {
  const c = A.c;
  A.set({ ...stage(8), cut: 1, camAz: 50, camEl: 12, camD: 700, camY: -62, camX: 10, 'plug.in': 0 });
  chip(A, 8, 'Fill, prime and leak test');
  A.hud({ k: 'kp', t0: c(0, 0.05), text: 'DI water to the fill line' });
  A.hud({ k: 'kp', t0: c(0, 0.38), text: 'Prime at low flow' });
  A.tw(c(0, 0.05), c(0, 0.28), 'resLevel', 0.88);
  A.tw(c(0, 0.3), c(0, 0.3), 'flow', 0.5);
  A.tw(c(0, 0.3), c(0, 0.44), 't1.fill', 1, true);
  A.tw(c(0, 0.44), c(0, 0.54), 't2.fill', 1, true);
  A.tw(c(0, 0.5), c(0, 0.64), 'trapLevel', 1);
  A.tw(c(0, 0.62), c(0, 0.7), 't3.fill', 1, true);
  A.tw(c(0, 0.4), c(0, 0.9), 'resLevel', 0.72);
  A.cam(c(0, 0.52), c(0, 0.8), { D: 320, Y: 28, X: 0, Az: 45, El: 8 });
  A.tw(c(0, 0.68), A.end(0) + 0.5, 'level', 56, true);
  A.tw(A.end(0) + 0.5, A.end(0) + 1.3, 'dome', 2);
  A.tw(A.end(0) + 1.0, A.end(0) + 1.0, 'pool', 1);
  A.tw(A.end(0) + 1.0, A.end(0) + 1.5, 'drain.fill', 1, true);
  A.hud({
    k: 'lbl',
    a: 'dome',
    t0: A.end(0) + 0.9,
    t1: c(1) + 0.2,
    text: 'Water domes at the top',
    dx: 120,
    dy: -40,
    tone: 'gold',
  });
  A.tw(c(1) - 0.1, c(1) - 0.1, 'plug.o', 1);
  A.mv(c(1), c(1, 0.22), 'plug', { in: 1 });
  A.tw(c(1, 0.12), c(1, 0.22), 'dome', 0);
  A.tw(c(1, 0.15), c(1, 0.15), 'flow', 0);
  A.tw(c(1, 0.2), c(1, 0.2), 'pool', 0);
  A.cam(c(1) - 0.3, c(1) + 0.8, { D: 380, Y: 36 });
  A.hud({ k: 'kp', t0: c(1) - 0.1, text: 'Safety glasses on', tone: 'warn' });
  A.hud({ k: 'axis', t0: c(0, 0.6) });
  const N9 = { lo: -1e9, hi: 1e9, nobar: 1, nov: 1 };
  A.hud({
    k: 'read',
    t0: c(1, 0.2),
    t1: c(1, 0.55),
    label: 'Test pressure',
    unit: 'kPa',
    dp: 1,
    from: 0,
    to: 30,
    ta: c(1, 0.26),
    tb: c(1, 0.48),
    lim: 'target 30 kPa',
    ...N9,
  });
  A.hud({
    k: 'read',
    t0: c(1, 0.57),
    t1: c(1, 0.82),
    label: 'Pressure, settling',
    unit: 'kPa',
    dp: 1,
    from: 30,
    to: 29.8,
    ta: c(1, 0.6),
    tb: c(1, 0.8),
    lim: 'valve closed',
    ...N9,
  });
  A.hud({
    k: 'read',
    t0: c(1, 0.57),
    t1: c(1, 0.82),
    label: 'Settle timer',
    unit: 's',
    dp: 0,
    from: 0,
    to: 30,
    ta: c(1, 0.6),
    tb: c(1, 0.8),
    lim: 'tubing stops stretching',
    lin: 1,
    ...N9,
  });
  A.hud({
    k: 'read',
    t0: c(1, 0.84),
    label: 'Pressure, timed',
    unit: 'kPa',
    dp: 1,
    from: 29.8,
    to: 29.4,
    ta: c(1, 0.86),
    tb: c(2, 0.7),
    lim: 'start 29.8 kPa',
    ...N9,
  });
  A.hud({
    k: 'read',
    t0: c(1, 0.84),
    label: 'Test timer',
    unit: 's',
    dp: 0,
    from: 0,
    to: 60,
    ta: c(1, 0.86),
    tb: c(2, 0.7),
    lim: 'read only at 60 s',
    lin: 1,
    ...N9,
  });
  A.hud({
    k: 'read',
    t0: c(2, 0.7),
    label: 'Pressure drop in 60 s',
    unit: 'kPa',
    lo: 0,
    hi: 1.0,
    dp: 1,
    from: 0.4,
    to: 0.4,
    ta: c(2, 0.7),
    tb: c(2, 0.75),
    lim: '≤ 1.0 kPa',
  });
  A.hud({
    k: 'lbl',
    a: 'seam',
    t0: c(2, 0.3),
    text: 'No water at any joint',
    sub: 'check with a dry swab',
    dx: 170,
    dy: 50,
  });
};

DEFS.s9 = (A) => {
  const c = A.c;
  A.set({ ...stage(9), cut: 1, camAz: 46, camEl: 10, camD: 360, camY: 28 });
  chip(A, 9, 'Flow and bubble check');
  A.cam(0, c(1), { D: 320 });
  A.hud({
    k: 'read',
    t0: c(1, 0.02),
    label: 'Coupling flow',
    unit: 'mL/min',
    lo: 140,
    hi: 180,
    dp: 0,
    from: 0,
    to: 160,
    ta: c(1, 0.05),
    tb: c(1, 0.4),
    lim: '160 ± 20 mL/min',
    eng: 'Re ≈ 340 at the Ø10 orifice: laminar',
    engAt: c(1, 0.42),
  });
  A.cam(c(1, 0.45), c(1, 0.68), { D: 120, Y: 55, El: 3 });
  A.hud({ k: 'dim', a: 'dometop', b: 'domebot', off: 90, t0: c(1, 0.62), t1: c(2) - 0.4, text: '2.0 mm' });
  A.hud({ k: 'axis', t0: 0.3 });
  A.hud({
    k: 'read',
    t0: c(1, 0.6),
    label: 'Dome height',
    unit: 'mm',
    lo: 1.5,
    hi: 2.5,
    dp: 1,
    from: 0,
    to: 2.0,
    ta: c(1, 0.64),
    tb: c(1, 0.95),
    lim: '2.0 ± 0.5 mm',
  });
  A.cam(c(2) - 0.5, c(2) + 0.6, { D: 230, Y: 34, El: 2, Az: 45 });
  A.tw(c(2) - 0.4, c(2), 'bub', 0.7);
  A.tw(c(2, 0.42), c(2, 0.66), 'bub', 0);
  A.hud({
    k: 'lbl',
    a: 'water',
    t0: c(2, 0.05),
    t1: c(2, 0.45),
    text: 'Bubbles = air in the line',
    sub: 'keep priming until clear',
    dx: -140,
    dy: -20,
    tone: 'bad',
  });
  A.hud({
    k: 'read',
    t0: c(2, 0.02),
    label: 'Watch timer',
    unit: 's',
    lo: -1e9,
    hi: 1e9,
    dp: 0,
    from: 0,
    to: 60,
    ta: c(2, 0.05),
    tb: A.end(2) + 0.8,
    lim: 'side view, light behind',
    nobar: 1,
    nov: 1,
    lin: 1,
  });
  A.hud({ k: 'kp', t0: c(2, 0.7), text: 'No bubbles rising' });
  A.hud({ k: 'kp', t0: c(2, 0.88), text: 'Nothing sitting on the lens' });
};

DEFS.s10 = (A) => {
  const c = A.c;
  A.set({
    ...stage(10),
    cut: 1,
    camAz: 34,
    camEl: 7,
    camD: 580,
    camY: -78,
    'plate.in': 0,
    'ind.x': 7,
    'ind.y': -62.4,
    'ind.z': 7,
  });
  chip(A, 10, 'Z home repeatability and acoustic test');
  A.hud({ k: 'kp', t0: c(1) - 0.2, t1: c(2), text: 'Hands clear of the Z-stage', tone: 'warn' });
  A.hud({ k: 'axis', t0: c(2) + 0.9 });
  A.mv(c(1) - 0.6, c(1) - 0.2, 'ind', { o: 1 });
  const t0 = c(1, 0.08),
    slot = (A.end(1) + 2.0 - t0) / 5,
    vals = ['+2', '−1', '+3', '0', '+1'],
    rows = [];
  for (let i = 0; i < 5; i++) {
    const t = t0 + i * slot;
    A.tw(t, t + slot * 0.42, 'rodY', -9);
    A.tw(t + slot * 0.45, t + slot * 0.88, 'rodY', 0);
    rows.push(['Home ' + (i + 1), vals[i] + ' µm', t + slot * 0.92]);
  }
  A.hud({
    k: 'list',
    t0: t0,
    t1: c(2) + 0.2,
    label: 'Z home position',
    rows,
    foot: ['Range 4 µm (≤ 10)', t0 + 5 * slot],
  });
  A.mv(c(2) - 0.3, c(2), 'ind', { o: 0 });
  A.cam(c(2) - 0.3, c(2) + 0.9, { D: 320, Y: 46, El: 7, Az: 45 });
  A.tw(c(2) - 0.05, c(2) - 0.05, 'plate.o', 1);
  A.mv(c(2), c(2, 0.5), 'plate', { in: 1 });
  A.tw(c(2, 0.42), c(2, 0.6), 'flat', 1);
  A.hud({
    k: 'lbl',
    a: 'plate',
    t0: c(2, 0.45),
    t1: c(3) + 1,
    text: 'Reference plate REF-384',
    sub: 'well A1 over the nozzle',
    dx: 70,
    dy: -50,
  });
  A.mv(c(2, 0.72), c(2, 0.82), 'beam', { o: 1 });
  for (let i = 0; i < 3; i++) {
    const tp = c(2, 0.85) + i * 0.7;
    A.tw(tp, tp, 'ping', 0);
    A.tw(tp, tp + 0.5, 'ping', 1, true);
    A.tw(tp + 0.52, tp + 0.52, 'ping', -1);
  }
  A.hud({ k: 'echo', t0: c(2, 0.8), ta: c(2, 0.85), tb: c(2, 0.85) + 2.1 });
  A.hud({
    k: 'read',
    t0: c(3, 0.02),
    label: 'Echo amplitude',
    unit: 'mV',
    lo: 450,
    hi: 900,
    dp: 0,
    from: 0,
    to: 640,
    ta: c(3, 0.05),
    tb: c(3, 0.3),
    lim: '450 to 900 mV',
  });
  A.hud({
    k: 'read',
    t0: c(3, 0.3),
    label: 'Fluid height error',
    unit: 'mm',
    sign: 1,
    lo: -0.05,
    hi: 0.05,
    dp: 2,
    from: 0,
    to: 0.01,
    ta: c(3, 0.32),
    tb: c(3, 0.5),
    lim: '±0.05 mm',
    eng: '0.05 mm = 68 ns of echo time',
    engAt: c(3, 0.52),
  });
  A.hud({ k: 'kp', t0: c(3, 0.9), text: 'Sub-assembly passes. Sign the build record.' });
};

DEFS.record = (A) => {
  const c = A.c;
  A.set({ camAz: 18, camEl: 12, camD: 660, camY: -40, camX: 110 });
  A.tw(0, A.D, 'camAz', 52, true);
  chip(A, 0, 'The build record');
  A.hud({
    k: 'rec',
    t0: c(0, 0.04),
    t1: c(1) - 0.2,
    ta: c(0, 0.08),
    dt: 0.38,
    rows: [
      ['Capacitance', '1.24 nF'],
      ['Ring torque', '0.60 N·m'],
      ['Cable-end capacitance', '1.36 nF'],
      ['Clamp screws ×2', '0.80, 0.81 N·m'],
      ['Centering range', '0.035 mm'],
      ['Base screws ×4', '0.79 to 0.81 N·m'],
      ['Pressure drop', '0.4 kPa'],
      ['Flow', '160 mL/min'],
      ['Dome height', '2.0 mm'],
      ['Z home range', '4 µm'],
      ['Echo amplitude', '640 mV'],
      ['Height error', '+0.01 mm'],
    ],
  });
  A.hud({ k: 'stop', t0: c(1, 0.1) });
};

// Still images: look for / reject pairs and posters.
const B1 = { ...stage(1), 'mat.y': 141, 'nest.o': 1, camAz: 35, camEl: 50, camD: 62, camY: 37 };
const B2 = { ...stage(2), 'xoring.o': 1, camAz: 30, camEl: 3, camD: 70, camY: 29 };
const B3 = { ...stage(3), 'coax.o': 1, camAz: 20, camEl: 4, camD: 190, camY: -86, camX: 10 };
const B4 = { ...stage(5), camAz: 30, camEl: 74, camD: 105, camY: 30 };
const B5 = { ...stage(6), camAz: 0, camEl: 5, camD: 250, camY: 26 };
const B6 = { ...stage(7), camAz: 6, camEl: 11, camD: 600, camY: -50, camX: -50 };
const B7 = { ...stage(8), camX: 62, camY: -6, camZ: 0, camD: 135, camAz: 34, camEl: 14 };
const B8 = { ...stage(9), 'collector.o': 0.12, pool: 0, camAz: 0, camEl: 12, camD: 150, camY: 6 };
const B9 = { ...stage(10), cut: 1, camAz: 45, camEl: 4, camD: 160, camY: 40 };
export const STILLS = {
  s1_ok: { s: B1 },
  s1_bad: { s: { ...B1, 'scratch.o': 1 } },
  s2_ok: { s: B2 },
  s2_bad: { s: { ...B2, gap: 1.0 } },
  s3_ok: { s: B3 },
  s3_bad: { s: { ...B3, coaxKink: 1 } },
  s4_ok: { s: B4 },
  s4_bad: { s: { ...B4, 'rod.x': 1.6 } },
  s4_gauge: { s: { ...stage(5), 'gauge.o': 1, 'gauge.ry': -0.7, camAz: 28, camEl: 34, camD: 245, camY: 22 } },
  s5_ok: { s: B5 },
  s5_bad: { s: { ...B5, 'nozzle.rz': 0.06 } },
  s6_ok: { s: B6 },
  s6_bad: { s: { ...B6, 'drain.o': 0, 'drainbad.o': 1 } },
  s7_ok: { s: B7 },
  s7_bad: { s: { ...B7, t3push: 0.1 } },
  s8_ok: { s: B8 },
  s8_bad: { s: { ...B8, 'weep.o': 1 } },
  s9_ok: { s: B9 },
  s9_bad: { s: { ...B9, 'lensbub.o': 1, bub: 0.6 } },
  s10_ok: {
    s: {
      ...stage(10),
      cut: 1,
      'plate.o': 1,
      flat: 1,
      'beam.o': 1,
      ping: 0.55,
      camD: 280,
      camY: 48,
      camEl: 7,
      camAz: 45,
    },
  },
  hero: { s: { camAz: 36, camEl: 13, camD: 660, camY: -42 } },
  hero_cut: {
    s: { cut: 1, 'plate.o': 1, flat: 1, 'beam.o': 1, ping: 0.5, camAz: 45, camEl: 8, camD: 330, camY: 36 },
  },
  exploded: {
    s: {
      explode: 1,
      level: 0,
      dome: 0,
      flow: 0,
      pool: 0,
      trapLevel: 0,
      't1.fill': 0,
      't2.fill': 0,
      't3.fill': 0,
      'drain.fill': 0,
      camAz: 38,
      camEl: 7,
      camD: 900,
      camY: -8,
    },
  },
};
