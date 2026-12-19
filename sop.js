import CUES from './pipeline/cues.json';
const FILM_URL = 'https://bbelllabs.com/visual-work-instruction/training.mp4';
const DOC = {
  no: 'WI-2040-01',
  rev: 'C',
  pn: '100-2040',
  title: 'Acoustic Dispense Head Sub-Assembly: Build Work Instruction',
  eff: 'Dec 9, 2026',
};
const ORDER = [
  'intro',
  'parts',
  'risks',
  's1',
  's2',
  's3',
  's4',
  's5',
  's6',
  's7',
  's8',
  's9',
  's10',
  'record',
];
const CHAPTERS = [
  ['intro', 'How it works'],
  ['parts', 'The parts'],
  ['risks', 'Three risks'],
  ['s1', 'Step 1'],
  ['s2', 'Step 2'],
  ['s3', 'Step 3'],
  ['s4', 'Step 4'],
  ['s5', 'Step 5'],
  ['s6', 'Step 6'],
  ['s7', 'Step 7'],
  ['s8', 'Step 8'],
  ['s9', 'Step 9'],
  ['s10', 'Step 10'],
  ['record', 'The record'],
];
const POS =
  '<svg viewBox="0 0 20 20" width="15" height="15" aria-label="position"><circle cx="10" cy="10" r="5.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 1.5V18.5M1.5 10H18.5" stroke="currentColor" stroke-width="1.6"/></svg>';
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const PARTS = [
  { id: 'p1', it: 1, pn: '100-2041', name: 'Transducer with focusing lens', q: 1, tr: 'Serial' },
  { id: 'p2', it: 2, pn: '100-2042', name: 'Carrier rod with SMA jack', q: 1, tr: 'Lot' },
  { id: 'p3', it: 3, pn: '100-2051', name: 'Retaining ring', q: 1, tr: 'Lot' },
  {
    id: 'p4',
    it: 4,
    pn: '100-2045',
    name: 'O-ring kit (transducer, carrier seal, nozzle base)',
    q: 1,
    tr: 'Lot',
  },
  { id: 'p5', it: 5, pn: '100-2046', name: 'Coax cable assembly, SMA', q: 1, tr: 'Lot' },
  { id: 'p6', it: 6, pn: '100-2047', name: 'Z-stage with home sensor', q: 1, tr: 'Serial' },
  { id: 'p7', it: 7, pn: '100-2043', name: 'Nozzle, PEEK', q: 1, tr: 'Lot' },
  { id: 'p8', it: 8, pn: '100-2052', name: 'Base plate with nozzle register', q: 1, tr: 'Lot' },
  {
    id: 'p9',
    it: 9,
    pn: '900-0310',
    name: 'Screw, M3 × 10, socket head cap, captive washer',
    q: 4,
    tr: 'Lot',
  },
  { id: 'p10', it: 10, pn: '900-0308', name: 'Screw, M3 × 8, socket head cap', q: 2, tr: 'Lot' },
  { id: 'p11', it: 11, pn: '100-2044', name: 'Collector basin', q: 1, tr: 'Lot' },
  { id: 'p12', it: 12, pn: '100-2048', name: 'Tubing kit and reservoir', q: 1, tr: 'Lot' },
  { id: 'p13', it: 13, pn: '100-2049', name: 'Bubble trap', q: 1, tr: 'Lot' },
  { id: 'p14', it: 14, pn: '100-2050', name: 'Coupling-fluid pump', q: 1, tr: 'Serial' },
];
const TOOLS = [
  { id: 't1', name: 'Digital torque driver, 0.20 to 1.50 N·m', res: '0.01 N·m' },
  { id: 't2', name: 'SMA break-over wrench, preset 0.56 N·m', res: 'preset' },
  { id: 't3', name: 'LCR meter, 1 kHz', res: '0.001 nF' },
  { id: 't4', name: 'Centering gauge G1 with dial indicator', res: '0.001 mm' },
  { id: 't5', name: 'Test plug with pressure gauge, 0 to 100 kPa', res: '0.1 kPa' },
  { id: 't6', name: 'Graduated cylinder, 250 mL, and timer', res: '1 mL' },
  { id: 't7', name: 'Dial indicator on stand', res: '0.001 mm' },
  { id: 't8', name: 'Dome height gauge', res: '0.1 mm' },
  { id: 't9', name: 'Feeler gauge, 0.05 mm', res: 'go / no-go' },
  { id: 't10', name: 'Acoustic test station with reference plate REF-384', res: '1 mV, 0.01 mm' },
];
const POU =
  'ESD wrist strap and tester · nitrile gloves · safety glasses · 10× loupe · lint-free swabs · DI water · hand pump';
const SAFETY = [
  ['ESD', 'Wrist strap on and tested before touching the transducer or the coax. Steps 1 to 5.'],
  ['Gloves', 'Nitrile gloves for every step. Skin oil on the lens or in the water path is a defect.'],
  ['Eyes', 'Safety glasses for steps 8 to 10: pressurized water and a running pump.'],
  [
    'Pinch point',
    'The Z-stage moves under power in steps 4 and 10. Keep fingers clear of the carriage and jog at slow speed.',
  ],
  ['Pressure', 'Release pressure at the valve before removing the test plug.'],
  [
    'Electrical',
    'Station output stays off until the plate is loaded. Never connect or disconnect the coax with the output on.',
  ],
  ['Water', 'Wipe up any spill at once. Water must not reach the Z-stage or the connector.'],
];
const STEPS = [
  {
    id: 's1',
    t: 'Inspect the transducer',
    std: 4,
    why: 'The lens focuses the sound onto the liquid surface. A flaw here changes every drop the instrument ever makes.',
    safe: ['ESD: wrist strap on and tested.'],
    lf: ['Clean lens with an even reflection', 'Scratch, chip or residue on the lens'],
    kp: [
      [
        'Ground yourself',
        'Put on the wrist strap and gloves. Check the strap on the tester.',
        'Static and skin oil damage the piezo element and its electrodes.',
      ],
      [
        'Inspect the lens face',
        'Use the 10× loupe. Tilt the part under the light and look for scratches, chips and residue.',
        'Any defect scatters sound energy, which changes drop size and direction.',
      ],
      [
        'Measure capacitance',
        'LCR meter at 1 kHz across the connector pins.',
        'A cracked element or a failed bond reads out of range before you build it in.',
      ],
    ],
    ctq: 'Never touch the lens face and never wipe it dry.',
    mist: 'Wiping the lens with a dry wipe. Use DI water and a lint-free swab, one direction, one pass.',
    fmea: [
      'Scratched or contaminated lens',
      'Drop volume error, satellite drops',
      8,
      3,
      4,
      '10× inspection here; acoustic test in step 10',
    ],
    ck: [
      {
        id: 'C01',
        type: 'bool',
        ctq: 1,
        l: 'Lens face is clean with no scratches or chips at 10×',
        gauge: '10× loupe',
        how: 'Tilt under the bench light. Compare against the two pictures beside the clip.',
      },
      {
        id: 'C02',
        basis:
          'C = ε₀·εr·A/t. A Ø4.6 mm × 0.20 mm PZT disc (εr ≈ 1,700 at 1 kHz; 0.20 mm thick resonates at 10 MHz) works out to 1.25 nF. ±12% covers the lot spread in εr. A cracked element or an open bond reads low. A short does not read as a capacitor at all.',
        type: 'num',
        l: 'Transducer capacitance at 1 kHz',
        u: 'nF',
        nom: 1.25,
        tol: 0.15,
        dp: 2,
        tool: 't3',
        how: 'LCR meter, 1 kHz, 1 V. Wait for the reading to settle, then record.',
      },
    ],
  },
  {
    id: 's2',
    t: 'Seat the transducer in the carrier',
    std: 4,
    why: 'A tilted transducer aims the sound off the center of the well.',
    safe: ['ESD: wrist strap on.'],
    lf: ['Shoulder closed all the way around', 'Gap at the shoulder: the part is tilted'],
    kp: [
      ['Wet the O-ring', 'DI water only.', 'Grease gets into the water path and coats the lens.'],
      [
        'Seat it square',
        'Press on the outer shoulder until it touches all the way around.',
        'Tilt steers the beam away from the well center.',
      ],
      [
        'Torque the retaining ring',
        '0.60 N·m with the digital driver and ring adapter, one smooth pull.',
        'Too loose leaks. Too tight stresses the piezo.',
      ],
    ],
    ctq: 'No grease or oil anywhere on this assembly.',
    mist: 'Pressing on the lens to seat the part. Press on the outer shoulder only.',
    fmea: [
      'Transducer seated at an angle',
      'Off-center drops, missed wells',
      7,
      3,
      5,
      'Shoulder gap check here; centering in step 4',
    ],
    ck: [
      {
        id: 'C03',
        basis:
          'A 0.05 mm gap across the 15 mm shoulder is 0.19° of tilt. Over the 25 mm water path that moves the focus 0.08 mm sideways.',
        type: 'bool',
        l: 'No gap at the shoulder, checked at three points',
        tool: 't9',
        how: 'Slide the 0.05 mm feeler around the shoulder. It must not enter anywhere.',
      },
      {
        id: 'C04',
        basis:
          'The shoulder is a hard stop, so O-ring squeeze is set by the groove depth, not by torque. Torque only has to keep the shoulder closed. The upper limit keeps housing strain off the piezo bond.',
        type: 'num',
        l: 'Retaining ring torque',
        u: 'N·m',
        nom: 0.6,
        tol: 0.05,
        dp: 2,
        tool: 't1',
        how: 'Record the peak value the driver shows.',
      },
    ],
  },
  {
    id: 's3',
    t: 'Route and connect the coax',
    std: 4,
    why: 'This cable carries the drive pulse down and the echo back. It also flexes with every Z move.',
    safe: ['ESD: wrist strap on.'],
    lf: ['Smooth loop with wide bends', 'Tight bend below the connector'],
    kp: [
      [
        'Feed the coax down the carrier',
        'No kinks. Keep every bend wider than 15 mm radius.',
        'A kink changes impedance and adds reflections to the echo signal.',
      ],
      [
        'Tighten the SMA connector',
        'SMA break-over wrench, preset 0.56 N·m. One smooth pull until it breaks over.',
        'Hand-tight loosens with motion. Over-torque breaks the center pin.',
      ],
      [
        'Clip the strain relief',
        'Leave a service loop long enough for full Z travel.',
        'A tight cable fatigues and fails in the field.',
      ],
      [
        'Measure at the free end',
        'Capacitance at the free end of the cable, 1 kHz.',
        'One reading proves the pigtail, the connector and the cable together.',
      ],
    ],
    ctq: 'The SMA nut is tightened with the SMA wrench only.',
    mist: 'Using pliers on the SMA nut.',
    fmea: [
      'Loose or damaged RF connection',
      'Weak or noisy echo, wrong fluid height',
      7,
      3,
      3,
      'Break-over wrench and cable-end capacitance here; echo amplitude in step 10',
    ],
    ck: [
      {
        id: 'C05',
        basis:
          '0.56 N·m (5 in·lb) is the usual preset for brass SMA connectors. Stainless SMA takes about 1 N·m, and that value would damage this jack.',
        type: 'bool',
        l: 'SMA wrench broke over, one pull',
        tool: 't2',
        how: 'A break-over wrench gives no reading, so this is a yes or no check. The preset is verified at calibration.',
      },
      {
        id: 'C06',
        basis:
          'Element 1.25 nF plus 1 m of RG-174 coax at about 100 pF/m is 1.35 nF. The tolerance is the worst-case sum: ±0.15 nF for the element and ±0.02 nF for cable length.',
        type: 'num',
        l: 'Capacitance at the free end of the cable',
        u: 'nF',
        nom: 1.35,
        tol: 0.17,
        dp: 2,
        tool: 't3',
        how: 'Transducer plus about 0.10 nF of cable. An open or a short reads far outside the limits.',
      },
    ],
  },
  {
    id: 's4',
    t: 'Mount on the Z-stage and center',
    std: 6,
    why: 'The Z-stage sets focus height. The transducer is centered to the register the nozzle will sit on, so centered here means centered in the nozzle.',
    safe: ['Pinch point: keep fingers clear of the Z-stage while it moves.', 'ESD: wrist strap on.'],
    lf: ['Even gap all the way around the transducer', 'Transducer off center in the bore'],
    kp: [
      [
        'Mount the carrier in the Z-stage clamp',
        'Two M3 × 8 screws, 0.80 N·m each.',
        'This joint sets the transducer height for focus.',
      ],
      [
        'Raise the transducer through the base',
        'Jog at slow speed. Watch that it never touches the bore.',
        'A touch can chip the lens edge or cut the carrier seal.',
      ],
      [
        'Measure centering at four points',
        'Seat centering gauge G1 on the nozzle register. Zero at 0°, then read at 90°, 180° and 270°.',
        'The register is the datum. The nozzle locates on the same surface.',
      ],
    ],
    ctq: 'Centering range is 0.10 mm or less, and the transducer is within 0.05 mm of the register axis.',
    mist: 'Measuring before the clamp screws are at final torque.',
    fmea: [
      'Transducer off the nozzle center line',
      'Bubbles on one side, clipped beam',
      7,
      4,
      3,
      'Four-point centering to the register here; bubble check in step 9',
    ],
    ck: [
      {
        id: 'C07',
        basis:
          'T = K·d·F. With K ≈ 0.2, 0.80 N·m on an M3 thread gives about 1.3 kN of clamp load per screw.',
        type: 'multi',
        mode: 'each',
        n: 2,
        l: 'Clamp screw torque, both screws',
        u: 'N·m',
        nom: 0.8,
        tol: 0.05,
        dp: 2,
        tool: 't1',
        names: ['Screw 1', 'Screw 2'],
        how: 'Record the peak value for each screw.',
      },
      {
        id: 'C08',
        ecc: 0.05,
        fcf: ['Ø 0.10', 'A'],
        basis:
          'A range (total indicator reading) of 0.10 mm means the transducer axis is within 0.05 mm of the register axis. On a drawing that is position Ø0.10 to datum A. Part tolerances alone stack to ±0.15 mm worst case (±0.08 mm root-sum-square), so centering is adjusted and verified here, not left to the parts. 0.05 mm is one third of the 0.15 mm wavelength. Four points can miss up to 29% of the true sweep when the high point falls between them, so the page also works out the distance off axis from all four readings, ½·√((0° − 180°)² + (90° − 270°)²), and holds it to 0.05 mm.',
        type: 'multi',
        mode: 'range',
        ctq: 1,
        n: 4,
        l: 'Centering to the nozzle register, four readings',
        u: 'mm',
        max: 0.1,
        dp: 3,
        tool: 't4',
        names: ['0°', '90°', '180°', '270°'],
        how: 'Measure after both clamp screws are at final torque. The page works out the range (highest minus lowest) and the distance off axis.',
      },
    ],
  },
  {
    id: 's5',
    t: 'Assemble the nozzle to the base',
    std: 4,
    why: 'The nozzle carries water up to the plate. It must be square, sealed and seated on its register.',
    safe: ['ESD: wrist strap on until the nozzle covers the transducer.'],
    lf: ['Nozzle square to the base', 'Nozzle tilted: screws were tightened in a circle'],
    kp: [
      [
        'Inspect the nozzle bore',
        'Look for burrs and debris. Rinse with DI water.',
        'Burrs hold air bubbles in the water path.',
      ],
      [
        'Fit the base O-ring',
        'Seat it fully in the groove, wet with DI water, no twist.',
        'A pinched O-ring leaks under pressure.',
      ],
      [
        'Lower the nozzle over the transducer',
        'Straight down onto the register. Never touch the lens.',
        'The register centers the nozzle on the transducer.',
      ],
      [
        'Torque four screws in a cross pattern',
        'Order 1, 3, 2, 4. First pass 0.40 N·m. Second pass 0.80 N·m.',
        'Even clamping keeps the nozzle square and the seal tight.',
      ],
    ],
    ctq: 'Cross pattern, two passes.',
    mist: 'Tightening the screws in a circle, which tilts the nozzle.',
    fmea: [
      'Nozzle not square or seal pinched',
      'Leak, uneven water dome',
      6,
      3,
      4,
      'Torque pattern here; leak test in step 8',
    ],
    ck: [
      {
        id: 'C09',
        type: 'bool',
        l: 'O-ring fully in the groove, not twisted or pinched',
        gauge: 'Visual',
        how: 'Look all the way around before the nozzle goes on.',
      },
      {
        id: 'C10',
        basis:
          'Four screws at about 1.3 kN each give 5.3 kN of clamp. At the 30 kPa test pressure the force lifting the nozzle is only 17 N (Ø27 mm seal), so the joint is sized for squareness and seal squeeze, not pressure. The captive washers hold bearing stress on the PEEK flange near 45 MPa, under half its compressive yield.',
        type: 'multi',
        mode: 'each',
        n: 4,
        l: 'Base screw torque, second pass, all four screws',
        u: 'N·m',
        nom: 0.8,
        tol: 0.05,
        dp: 2,
        tool: 't1',
        names: ['Screw 1', 'Screw 2', 'Screw 3', 'Screw 4'],
        how: 'Tighten in the order 1, 3, 2, 4. Record the peak value for each screw on the second pass.',
      },
    ],
  },
  {
    id: 's6',
    t: 'Fit the collector and drain',
    std: 3,
    why: 'Water that spills over the nozzle must fall back to the reservoir by gravity.',
    safe: [],
    lf: ['Drain falls all the way to the reservoir', 'Upward loop in the drain'],
    kp: [
      [
        'Seat the collector over the nozzle',
        'Press down until it sits flat on the base.',
        'A raised collector lets water reach the electronics below.',
      ],
      [
        'Route the drain downhill',
        'Continuous slope to the reservoir. No upward loops.',
        'A loop holds water and floods the collector.',
      ],
    ],
    ctq: 'Drain runs downhill the whole way.',
    mist: 'Tying the drain to the coax, which lifts it into a loop.',
    fmea: [
      'Drain line with a high point',
      'Collector overflow onto electronics',
      8,
      2,
      3,
      'Slope check here; 60 second run in step 9',
    ],
    ck: [
      {
        id: 'C11',
        type: 'bool',
        l: 'Collector sits flat on the base',
        gauge: 'Hand check',
        how: 'No rocking when pressed at opposite corners.',
      },
      {
        id: 'C12',
        type: 'bool',
        l: 'Drain slopes downhill with no loops',
        gauge: 'Visual and hand trace',
        how: 'Trace the tube by hand from collector to reservoir.',
      },
    ],
  },
  {
    id: 's7',
    t: 'Plumb the pump, bubble trap and inlet',
    std: 4,
    why: 'Air blocks sound. The trap removes bubbles before the water reaches the nozzle.',
    safe: [],
    lf: ['Tube pushed fully onto the barb', 'Tube half on: it pulls air in'],
    kp: [
      [
        'Connect pump to trap to nozzle inlet',
        'Trap vertical, vent at the top.',
        'A tilted trap passes bubbles straight through.',
      ],
      [
        'Push each tube fully onto its barb',
        'Then tug each joint firmly.',
        'A half-seated tube pulls air in without leaking water out.',
      ],
      [
        'Keep the line rising or level after the trap',
        'No high points between the trap and the nozzle.',
        'A high point collects air that later breaks loose.',
      ],
    ],
    ctq: 'Bubble trap is vertical.',
    mist: 'Mounting the trap after the tubes are cut, which leaves a high point.',
    fmea: [
      'Air drawn in at a tube joint',
      'Bubbles in the sound path, failed transfers',
      8,
      3,
      4,
      'Tug test here; bubble check in step 9',
    ],
    ck: [
      {
        id: 'C13',
        type: 'bool',
        l: 'All four tube joints pass the tug test',
        gauge: 'Hand check',
        how: 'Pull each joint by hand along the tube axis.',
      },
      {
        id: 'C14',
        type: 'bool',
        l: 'Bubble trap is vertical with the vent up',
        gauge: 'Level mark on the bracket',
        how: 'Check against the level mark on the bracket.',
      },
    ],
  },
  {
    id: 's8',
    t: 'Fill, prime and leak test',
    std: 6,
    why: 'A leak that only weeps today becomes a field failure.',
    safe: ['Safety glasses on.', 'Release pressure at the valve before removing the test plug.'],
    lf: ['Dry joint', 'Water beads at the joint'],
    kp: [
      ['Fill the reservoir with DI water', 'To the fill line.', 'Tap water leaves deposits on the lens.'],
      [
        'Prime at low flow',
        'Run until water domes at the top of the nozzle. Then stop the pump.',
        'Fast priming traps air in the trap and fittings.',
      ],
      [
        'Pressurize and settle',
        'Fit the test plug. Pump to 30 kPa and close the valve. Wait 30 seconds.',
        'Tubing stretches at first. Without the settle time, that stretch reads as a leak.',
      ],
      [
        'Time 60 seconds',
        'Record the pressure at the start and at 60 seconds.',
        'Pressure decay finds leaks too small to see.',
      ],
    ],
    ctq: 'Pressure drop is 1.0 kPa or less in 60 seconds, measured after the settle time.',
    mist: 'Starting the 60 seconds as soon as the valve is closed.',
    fmea: [
      'Leak at a seal or fitting',
      'Water on electronics, air entering the line',
      8,
      3,
      2,
      'Pressure decay test here',
    ],
    ck: [
      {
        id: 'C15',
        basis:
          'Leak rate ≈ V·ΔP / (P_atm·t). With about 5 mL of air in the test plug and gauge, 1.0 kPa in 60 s is about 0.05 mL/min of air. Working pressure at the nozzle is under 1 kPa, so 30 kPa is a proof test at more than 30 times working pressure.',
        type: 'num',
        ctq: 1,
        le: 1,
        l: 'Pressure drop in 60 seconds',
        u: 'kPa',
        lo: 0,
        hi: 1.0,
        dp: 1,
        tool: 't5',
        how: 'Pressure after the 30 second settle, minus pressure 60 seconds later.',
      },
      {
        id: 'C16',
        type: 'bool',
        l: 'No water visible at any joint',
        gauge: 'Dry swab',
        how: 'Check each joint with a dry swab.',
      },
    ],
  },
  {
    id: 's9',
    t: 'Flow and bubble check',
    std: 4,
    why: 'The water dome is the sound path into the plate. It must be steady and clear.',
    safe: ['Safety glasses on.'],
    lf: ['Clear water column and a clear lens', 'Bubbles rising, and a bubble on the lens'],
    kp: [
      [
        'Measure flow',
        'Collect the return for 30 seconds, twice. Enter mL per minute.',
        'Too little flow breaks the dome. Too much splashes the plate.',
      ],
      [
        'Measure dome height',
        'Use the height gauge above the nozzle rim.',
        'The dome must reach the plate without flooding it.',
      ],
      [
        'Watch for 60 seconds',
        'Look for bubbles rising and for bubbles sitting on the lens.',
        'One bubble on the lens blocks the beam.',
      ],
    ],
    ctq: 'Zero bubbles on the lens.',
    mist: 'Checking for bubbles from above only. Look from the side with the light behind.',
    fmea: [
      'Bubble on the lens or in the dome',
      'No drop or wrong drop volume',
      8,
      4,
      3,
      '60 second visual here; echo test in step 10',
    ],
    ck: [
      {
        id: 'C17',
        basis:
          'At 160 mL/min the water leaves the Ø10 mm orifice at 34 mm/s. The Reynolds number is about 340, well inside laminar flow, so the dome stays smooth.',
        type: 'num',
        l: 'Coupling flow',
        u: 'mL/min',
        nom: 160,
        tol: 20,
        dp: 0,
        tool: 't6',
        how: 'Average of two 30 second collections, times two.',
      },
      {
        id: 'C18',
        basis:
          'On the test fixture the plate bottom sits 1.2 mm above the nozzle rim. The free dome has to be taller than that gap to couple (0.3 mm of margin at the low limit) and low enough to stay inside the collector.',
        type: 'num',
        l: 'Dome height above the nozzle rim',
        u: 'mm',
        nom: 2.0,
        tol: 0.5,
        dp: 1,
        tool: 't8',
        how: 'Read at the center of the dome.',
      },
      {
        id: 'C19',
        type: 'bool',
        ctq: 1,
        l: 'No bubbles for 60 seconds',
        gauge: 'Visual, backlit',
        how: 'Side view with the backlight on.',
      },
    ],
  },
  {
    id: 's10',
    t: 'Z home repeatability and acoustic test',
    std: 6,
    why: 'This proves the finished assembly can find a liquid surface and focus on it.',
    safe: [
      'Pinch point: hands clear while the Z-stage homes.',
      'Station output off until the plate is loaded.',
      'Safety glasses on.',
    ],
    lf: ['Reference plate seated, water touching the plate, sound focused on the liquid surface'],
    kp: [
      [
        'Home the Z-stage five times',
        'Record the indicator reading after each home.',
        'Focus height depends on the stage returning to the same place.',
      ],
      [
        'Load reference plate REF-384',
        'Seat it on the fixture, well A1 over the nozzle.',
        'The plate has a known fill height to compare against.',
      ],
      [
        'Run Survey on the test station',
        'Record the echo amplitude and the measured fluid height.',
        'A strong echo at the right height proves lens, coax, water path and alignment together.',
      ],
    ],
    ctq: 'Echo amplitude and fluid height are both in limits.',
    mist: 'Running Survey before the dome has settled after loading the plate.',
    fmea: [
      'Assembly cannot focus or read the surface',
      'Instrument fails final test, rework at system level',
      7,
      3,
      2,
      'Functional test here, before the sub-assembly leaves the cell',
    ],
    ck: [
      {
        id: 'C20',
        basis:
          'Focus height is set from Z home. A 10 µm range uses one tenth of the ±0.05 mm fluid-height tolerance, the usual 10:1 allowance for one contributor.',
        type: 'multi',
        mode: 'range',
        n: 5,
        l: 'Z home position, five readings',
        u: 'µm',
        max: 10,
        dp: 0,
        tool: 't7',
        names: ['1', '2', '3', '4', '5'],
        how: 'Indicator on the carrier clamp. The page works out the range.',
      },
      {
        id: 'C21',
        basis:
          'The limits are about ±3 dB around the 640 mV reference unit: 640 × 0.707 ≈ 452 mV and 640 × 1.414 ≈ 905 mV, rounded to 450 and 900. A 3 dB loss means half the echo power is missing.',
        type: 'num',
        l: 'Echo amplitude at well A1',
        u: 'mV',
        lo: 450,
        hi: 900,
        dp: 0,
        tool: 't10',
        how: 'Read from the Survey screen after three pings.',
      },
      {
        id: 'C22',
        basis:
          'Height comes from echo time: h = c·t / 2, with c = 1,480 m/s in water at 20 °C, so 0.05 mm is 68 ns. Sound speed rises about 3 m/s per °C (0.2%). On the 25 mm water path, 1 °C looks like 0.05 mm, so the station measures water temperature and corrects for it.',
        type: 'num',
        ctq: 1,
        l: 'Fluid height error against the reference',
        u: 'mm',
        nom: 0,
        tol: 0.05,
        dp: 2,
        tool: 't10',
        how: 'Measured height minus the value printed on REF-384.',
      },
    ],
  },
];
STEPS.forEach((s) =>
  s.ck.forEach((c) => {
    if (c.nom != null && c.tol != null) {
      c.lo = +(c.nom - c.tol).toFixed(6);
      c.hi = +(c.nom + c.tol).toFixed(6);
    }
  }),
);
const ALLCK = STEPS.flatMap((s) => s.ck),
  STD = STEPS.reduce((a, s) => a + s.std, 0);
const REVS = [
  ['A', 'Dec 8, 2026', 'Initial release for review.'],
  [
    'B',
    'Dec 9, 2026',
    'Centering moved ahead of the nozzle and measured from the nozzle register with gauge G1, so the check uses the same datum the nozzle locates on. SMA torque changed to a yes or no check, because a break-over wrench gives no reading. Cable check changed to capacitance at the free end. Leak test gained a 30 second settle before the timed 60 seconds. Torque limits written as nominal and tolerance; every screw is recorded. Added safety, parts list with item numbers, tool calibration dates, control plan, nonconformance record with lead release, and an audit trail.',
  ],
  [
    'C',
    'Dec 9, 2026',
    'Added the engineering basis for every measured limit, on each check and in section 9: capacitance from element geometry, clamp load from torque, leak rate from pressure decay, Reynolds number at the orifice, echo limits in decibels, and the temperature sensitivity of the height reading. Centering stated as position Ø0.10 to datum A, with the tolerance stack-up that makes the check necessary. Base screws specified with captive washers. Training film and step clips re-rendered in full HD.',
  ],
];
const KEY = 'dh-sop-v2';
function fresh() {
  return {
    op: '',
    wo: '',
    sn: '',
    train: false,
    esd: false,
    cur: -1,
    max: 0,
    kit: {},
    tools: {},
    due: {},
    vals: {},
    times: {},
    ncs: [],
    help: [],
    audit: [],
    ideas: {},
    sign: '',
    signed: null,
    scrap: null,
    pref: { loop: true, sound: true, cc: true, rate: 1 },
  };
}
let S;
try {
  S = JSON.parse(localStorage.getItem(KEY));
} catch (e) {}
if (!S || typeof S !== 'object' || !S.vals || !S.pref || !S.ncs) S = fresh();
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
}
const isNum = (x) => x !== '' && x != null && !isNaN(+x);
function rangeOf(a) {
  const n = a.map(Number);
  return Math.max(...n) - Math.min(...n);
}
function eccOf(a) {
  const n = a.map(Number);
  return Math.hypot(n[0] - n[2], n[1] - n[3]) / 2;
}
function ev(c) {
  const r = S.vals[c.id];
  if (!r) return null;
  if (c.type === 'bool') return r.v === true ? true : r.v === false ? false : null;
  if (c.type === 'num') {
    if (!isNum(r.v)) return null;
    return +r.v >= c.lo - 1e-9 && +r.v <= c.hi + 1e-9;
  }
  const a = r.v || [];
  if (a.length < c.n || a.slice(0, c.n).some((x) => !isNum(x))) return null;
  return c.mode === 'each'
    ? a.every((x) => +x >= c.lo - 1e-9 && +x <= c.hi + 1e-9)
    : rangeOf(a) <= c.max + 1e-9 && (!c.ecc || eccOf(a) <= c.ecc + 1e-9);
}
const stepDone = (s) => s.ck.every((c) => ev(c) === true),
  stepBad = (s) => s.ck.some((c) => ev(c) === false);
const fmt = (v, dp) => Number(v).toFixed(dp);
function limTxt(c) {
  if (c.type === 'bool') return 'Must be Yes';
  if (c.type === 'multi' && c.mode === 'range')
    return (
      `Range ≤ ${fmt(c.max, c.max < 1 ? 2 : 0)} ${c.u}` +
      (c.ecc ? `, off axis ≤ ${fmt(c.ecc, 2)} ${c.u}` : '')
    );
  const core = c.le
    ? `≤ ${fmt(c.hi, c.dp)} ${c.u}`
    : c.nom != null
      ? c.nom === 0
        ? `±${fmt(c.tol, c.dp)} ${c.u}`
        : `${fmt(c.nom, c.dp)} ± ${fmt(c.tol, c.dp)} ${c.u}`
      : `${fmt(c.lo, c.dp)} to ${fmt(c.hi, c.dp)} ${c.u}`;
  return c.type === 'multi' ? 'Each ' + core : core;
}
function gaugeOf(c) {
  const t = c.tool ? TOOLS.find((x) => x.id === c.tool) : null;
  return t ? t.name : c.gauge || 'Visual';
}
function mmss(sec) {
  sec = Math.max(0, Math.round(sec));
  return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
}
function elapsed(id) {
  const t = S.times[id];
  if (!t || !t.a) return 0;
  return ((t.b || Date.now()) - t.a) / 1000;
}
const total = () => STEPS.reduce((a, s) => a + elapsed(s.id), 0);
function tstr(t) {
  if (!t) return '';
  const d = new Date(t);
  return (
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
    ' ' +
    d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  );
}
const today = () => {
  const d = new Date();
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
};
const calOK = (id) => !!S.tools[id] && !!S.due[id] && S.due[id] >= today();
const calLate = (id) => !!S.due[id] && S.due[id] < today();
// Action priority, following the AIAG-VDA process FMEA table.
function AP(s, o, d) {
  const D = d >= 7 ? 0 : d >= 5 ? 1 : d >= 2 ? 2 : 3,
    O = o >= 8 ? 0 : o >= 6 ? 1 : o >= 4 ? 2 : o >= 2 ? 3 : 4;
  const T =
    s >= 9
      ? [
          ['H', 'H', 'H', 'H'],
          ['H', 'H', 'H', 'H'],
          ['H', 'H', 'H', 'M'],
          ['H', 'M', 'L', 'L'],
          ['L', 'L', 'L', 'L'],
        ]
      : s >= 7
        ? [
            ['H', 'H', 'H', 'H'],
            ['H', 'H', 'H', 'M'],
            ['H', 'M', 'M', 'M'],
            ['M', 'M', 'L', 'L'],
            ['L', 'L', 'L', 'L'],
          ]
        : s >= 4
          ? [
              ['H', 'H', 'M', 'M'],
              ['M', 'M', 'M', 'L'],
              ['M', 'L', 'L', 'L'],
              ['L', 'L', 'L', 'L'],
              ['L', 'L', 'L', 'L'],
            ]
          : s >= 2
            ? [
                ['M', 'M', 'L', 'L'],
                ['L', 'L', 'L', 'L'],
                ['L', 'L', 'L', 'L'],
                ['L', 'L', 'L', 'L'],
                ['L', 'L', 'L', 'L'],
              ]
            : null;
  return T ? T[O][D] : 'L';
}
const APW = { H: 'High', M: 'Medium', L: 'Low' };

/* ---------- video ---------- */
const vid = document.getElementById('vid'),
  capEl = document.getElementById('cap'),
  bigplay = document.getElementById('bigplay'),
  tbar = document.getElementById('tbar');
let media = '',
  capList = [];
function capsFor(id) {
  if (id !== 'training') return (CUES[id] || { cues: [] }).cues;
  let off = 0,
    out = [];
  for (const k of ORDER) {
    const c = CUES[k];
    if (!c) continue;
    c.cues.forEach((q) => out.push({ t0: q.t0 + off, t1: q.t1 + off, text: q.text }));
    off += c.dur;
  }
  return out;
}
function chapterStart(id) {
  let off = 0;
  for (const k of ORDER) {
    if (k === id) return off;
    off += (CUES[k] || { dur: 0 }).dur;
  }
  return 0;
}
function setMedia(id) {
  if (media === id) return;
  media = id;
  capList = capsFor(id);
  vid.poster = id === 'training' ? 'stills/poster.jpg' : 'stills/poster_' + id + '.jpg';
  vid.loop = id !== 'training' && S.pref.loop;
  vid.muted = !S.pref.sound;
  vid.playbackRate = S.pref.rate;
  vid.controls = false;
  capEl.textContent = '';
  tbar.style.width = '0';
  bigplay.hidden = id !== 'training';
  bigplay.classList.toggle('film', id === 'training');
  bigplay.querySelector('span').textContent =
    id === 'training' ? '▶ Play training film · 4:56' : '▶ Play with sound';
  if (id === 'training') {
    // Attaching the remote URL can trigger a request even with preload="none".
    vid.removeAttribute('src');
    vid.load();
    return;
  }
  vid.src = 'clips/' + id + '.mp4';
  vid.play().catch((error) => {
    if (error.name !== 'NotAllowedError' || media !== id) return;
    vid.muted = true;
    bigplay.hidden = false;
    vid.play().catch(() => {});
  });
}
async function playFilm(time = 0) {
  bigplay.hidden = true;
  if (!vid.hasAttribute('src') || vid.error) vid.src = FILM_URL;
  vid.controls = true;
  vid.currentTime = time;
  try {
    await vid.play();
  } catch (error) {
    if (media !== 'training' || error.name === 'AbortError') return;
    bigplay.hidden = false;
    bigplay.querySelector('span').textContent = 'Retry film online · Step clips work offline';
  }
}
vid.addEventListener('timeupdate', () => {
  const t = vid.currentTime,
    c = capList.find((q) => t >= q.t0 - 0.15 && t <= q.t1 + 0.45);
  capEl.textContent = c ? c.text : '';
  if (vid.duration) tbar.style.width = ((100 * t) / vid.duration).toFixed(1) + '%';
});
vid.addEventListener('play', () => {
  if (!vid.muted || !S.pref.sound) bigplay.hidden = true;
  vcRender();
});
vid.addEventListener('pause', vcRender);
bigplay.addEventListener('click', () => {
  if (media === 'training') return playFilm();
  S.pref.sound = true;
  vid.muted = false;
  vid.currentTime = 0;
  vid.play();
  bigplay.hidden = true;
  vcRender();
});
vid.addEventListener('click', () => {
  if (media !== 'training') {
    vid.paused ? vid.play() : vid.pause();
  }
});
function vcRender() {
  const el = document.getElementById('vc');
  if (media === 'training') {
    el.innerHTML = `<button data-vc="cc" aria-pressed="${S.pref.cc}">Captions ${S.pref.cc ? 'on' : 'off'}</button>`;
    capEl.classList.toggle('off', !S.pref.cc);
    return;
  }
  el.innerHTML = `<button data-vc="play">${vid.paused ? '▶ Play' : '❚❚ Pause'}</button><button data-vc="restart">↺ Restart</button><button data-vc="loop" aria-pressed="${S.pref.loop}">Repeat ${S.pref.loop ? 'on' : 'off'}</button><button data-vc="sound" aria-pressed="${S.pref.sound}">Voice ${S.pref.sound ? 'on' : 'off'}</button><button data-vc="rate">Speed ${S.pref.rate}×</button><button data-vc="cc" aria-pressed="${S.pref.cc}">Captions ${S.pref.cc ? 'on' : 'off'}</button>`;
  capEl.classList.toggle('off', !S.pref.cc);
}
function lfRender(s) {
  const el = document.getElementById('lf');
  if (!s) {
    el.innerHTML = `<h3>CHAPTERS</h3><div class="chap">${CHAPTERS.map((c) => `<button data-chap="${c[0]}">${esc(c[1])} <span class="mono small">${mmss(chapterStart(c[0]))}</span></button>`).join('')}</div><p class="small" style="margin-top:12px">The same model and the same narration make this film and the ten step clips, so a change to a step is made once.</p><h3>PARTS, BY ITEM NUMBER</h3><div class="lf one"><figure><img src="stills/exploded.jpg" alt="Exploded view of the sub-assembly" loading="lazy" width="1280" height="720"><figcaption>Item numbers in the film and in the kit list are the same.</figcaption></figure></div>`;
    return;
  }
  el.innerHTML = `<h3>${s.lf.length > 1 ? 'WHAT TO LOOK FOR, AND WHAT TO REJECT' : 'WHAT GOOD LOOKS LIKE'}</h3><div class="lf ${s.lf.length > 1 ? '' : 'one'}"><figure class="ok"><img src="stills/${s.id}_ok.jpg" alt="${esc(s.lf[0])}" loading="lazy" width="960" height="540"><figcaption><b>✓ LOOK FOR</b>${esc(s.lf[0])}</figcaption></figure>${s.lf[1] ? `<figure class="no"><img src="stills/${s.id}_bad.jpg" alt="${esc(s.lf[1])}" loading="lazy" width="960" height="540"><figcaption><b>✕ REJECT</b>${esc(s.lf[1])}</figcaption></figure>` : ''}</div>`;
}

/* ---------- control chart ---------- */
function rng(seed) {
  let x = 7;
  for (const ch of seed) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
}
function hist(c) {
  const r = rng(c.id),
    mid = c.le ? c.hi * 0.4 : (c.lo + c.hi) / 2,
    sd = (c.hi - c.lo) / (c.ctq ? 12.5 : 10),
    a = [];
  for (let i = 0; i < 20; i++) a.push(mid + (r() + r() + r() - 1.5) * sd * 2);
  return a;
}
function spc(c) {
  const a = hist(c),
    mean = a.reduce((x, y) => x + y, 0) / a.length;
  let mr = 0;
  for (let i = 1; i < a.length; i++) mr += Math.abs(a[i] - a[i - 1]);
  mr /= a.length - 1;
  const sig = mr / 1.128;
  return {
    a,
    mean,
    sig,
    ucl: mean + 3 * sig,
    lcl: c.le ? Math.max(0, mean - 3 * sig) : mean - 3 * sig,
    cpk: c.le ? (c.hi - mean) / (3 * sig) : Math.min(c.hi - mean, mean - c.lo) / (3 * sig),
  };
}
function spark(c) {
  if (c.type !== 'num') return '';
  const q = spc(c),
    r = S.vals[c.id],
    cur = r && isNum(r.v) ? +r.v : null;
  const pad = (c.hi - c.lo) * 0.3,
    y0 = (c.le ? 0 : c.lo) - (c.le ? 0 : pad),
    y1 = c.hi + pad,
    W = 300,
    H = 84,
    Y = (v) => 6 + (H - 12) * (1 - (Math.min(y1, Math.max(y0, v)) - y0) / (y1 - y0)),
    X = (i) => 34 + (i * (W - 70)) / 20;
  const pts = q.a.map((v, i) => X(i) + ',' + Y(v).toFixed(1)).join(' '),
    ok = cur == null ? null : cur >= c.lo && cur <= c.hi,
    ooc = ok && (cur > q.ucl || cur < q.lcl);
  const ln = (v, col, dash, lab) =>
    `<line x1="30" x2="${W - 4}" y1="${Y(v)}" y2="${Y(v)}" stroke="${col}" ${dash ? `stroke-dasharray="${dash}"` : ''}/><text x="0" y="${Y(v) + 3}" font-size="8" fill="${col}" font-family="JetBrains Mono,monospace">${lab}</text>`;
  return `<div class="small" style="margin-top:8px">Individuals chart, last 20 builds (sample data) and this build · Cpk <b class="mono">${q.cpk.toFixed(2)}</b>${q.cpk < 1.33 ? ' <span class="cpklow">below the 1.33 target: capability action open with engineering</span>' : ''}</div>
 <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:360px;height:auto" role="img" aria-label="Control chart for ${esc(c.l)}">
 ${ln(c.hi, 'var(--red)', '', 'USL')}${c.le ? '' : ln(c.lo, 'var(--red)', '', 'LSL')}${ln(q.ucl, 'var(--gold)', '4 3', 'UCL')}${ln(q.lcl, 'var(--gold)', '4 3', 'LCL')}${ln(q.mean, 'var(--line)', '', 'x̄')}
 <polyline points="${pts}" fill="none" stroke="var(--muted)" stroke-width="1.2"/>${q.a.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v).toFixed(1)}" r="1.6" fill="var(--muted)"/>`).join('')}
 ${cur == null ? '' : `<circle cx="${X(20) + 6}" cy="${Y(cur)}" r="5" fill="${!ok ? 'var(--red)' : ooc ? 'var(--gold)' : 'var(--teal)'}"/>`}</svg>
 ${ooc ? `<div class="ooc"><b>In limits, but outside the control limits.</b> The part passes. The process has shifted, so tell the lead before the next build.</div>` : ''}`;
}
function rangeLine(c) {
  const a = (S.vals[c.id] || {}).v || [];
  if (a.length < c.n || a.slice(0, c.n).some((x) => !isNum(x)))
    return c.mode === 'each' ? 'Enter every reading' : 'Range: enter all readings';
  return c.mode === 'each'
    ? 'Lowest <b class="mono">' +
        fmt(Math.min(...a.map(Number)), c.dp) +
        '</b>, highest <b class="mono">' +
        fmt(Math.max(...a.map(Number)), c.dp) +
        ' ' +
        esc(c.u) +
        '</b>'
    : 'Range: <b class="mono">' +
        fmt(rangeOf(a), c.dp) +
        ' ' +
        esc(c.u) +
        '</b>' +
        (c.ecc ? ' · Off axis: <b class="mono">' + fmt(eccOf(a), c.dp) + ' ' + esc(c.u) + '</b>' : '');
}
function checkHTML(c) {
  const r = S.vals[c.id] || {},
    e = ev(c),
    cls = e === true ? 'ok' : e === false ? 'bad' : '';
  let input = '';
  if (c.type === 'bool')
    input = `<div class="yn"><button data-yn="${c.id}" data-v="1" class="${r.v === true ? 'sel' : ''}">Yes</button><button data-yn="${c.id}" data-v="0" class="${r.v === false ? 'selno' : ''}">No</button></div>`;
  if (c.type === 'num')
    input = `<div class="in"><input type="number" inputmode="decimal" step="any" data-num="${c.id}" value="${esc(r.v ?? '')}" aria-label="${esc(c.l)}"><span class="mono">${esc(c.u)}</span></div>`;
  if (c.type === 'multi')
    input = `<div class="in">${c.names.map((n, i) => `<span><span class="small">${esc(n)}</span><br><input type="number" inputmode="decimal" step="any" data-multi="${c.id}" data-i="${i}" value="${esc((r.v || [])[i] ?? '')}" aria-label="${esc(c.l + ' ' + n)}" style="max-width:104px"></span>`).join('')}</div><div class="small" id="rg-${c.id}">${rangeLine(c)}</div>`;
  return `<div class="check ${cls}" id="ck-${c.id}"><div class="top"><span class="lbl"><span class="cid mono">${c.id}</span>${c.ctq ? '<span class="ctqtag">CTQ</span>' : ''} ${esc(c.l)}</span><span class="badge" id="bd-${c.id}">${e === true ? 'PASS' : e === false ? 'FAIL' : 'Not recorded'}</span></div>
 <div class="lim">Limit: <span class="mono">${esc(limTxt(c))}</span> · ${c.tool ? 'Gauge' : 'Method'}: ${esc(gaugeOf(c))}${c.tool ? ` <span class="mono">(${esc(S.tools[c.tool] || 'cal ID not entered')})</span>` : ''}${r.n ? ` · Attempt ${r.n + 1}` : ''}</div>
 <div class="how"><b>How:</b> ${esc(c.how)}</div>${c.fcf ? `<div class="fcf" title="Position within a 0.10 mm diameter zone about datum A"><span>${POS}</span>${c.fcf.map((x) => `<span>${x}</span>`).join('')}<em>datum A = nozzle register</em></div>` : ''}${c.basis ? `<details class="basis"><summary>Why this limit</summary><p>${esc(c.basis)}</p></details>` : ''}${input}<div id="sp-${c.id}">${spark(c)}</div></div>`;
}

/* ---------- screens ---------- */
function canStart() {
  return (
    S.op &&
    S.wo &&
    S.sn &&
    S.train &&
    S.esd &&
    PARTS.every((p) => S.kit[p.id]) &&
    TOOLS.every((t) => calOK(t.id))
  );
}
function missing() {
  const m = [];
  if (!S.op || !S.wo || !S.sn) m.push('IDs');
  if (!S.train || !S.esd) m.push('acknowledgments');
  if (!PARTS.every((p) => S.kit[p.id])) m.push('kit');
  if (!TOOLS.every((t) => calOK(t.id)))
    m.push(TOOLS.some((t) => calLate(t.id)) ? 'a tool is out of calibration' : 'tools');
  return m.join(', ');
}
function setupHTML() {
  return `<h2>Before you start</h2><p>Watch the training film on the left once. Then build: ten steps, about ${STD} minutes of standard time. Each step has a short clip that repeats, the key points with the reason for each, and the checks you record. The last screen is the build record for the traveler.</p>
 <div class="card"><b>Just looking?</b> <span class="small">Fill everything with a passing example build and click through.</span><div style="margin-top:8px"><button id="demo">Load a demo build</button></div></div>
 <div class="grid2"><div><label class="f" for="op">Operator ID</label><input type="text" id="op" data-f="op" value="${esc(S.op)}" autocomplete="off"></div><div><label class="f" for="wo">Work order</label><input type="text" id="wo" data-f="wo" value="${esc(S.wo)}" autocomplete="off"></div></div>
 <label class="f" for="sn">Sub-assembly serial number</label><input type="text" id="sn" data-f="sn" value="${esc(S.sn)}" autocomplete="off">
 <h3>ACKNOWLEDGE</h3>
 <label class="ack"><input type="checkbox" data-ack="train" ${S.train ? 'checked' : ''}> I am trained to ${DOC.no} Rev ${DOC.rev}, and my training record is current.</label>
 <label class="ack"><input type="checkbox" data-ack="esd" ${S.esd ? 'checked' : ''}> My wrist strap passed the tester today, and I have read the safety section.</label>
 <details><summary>Safety for this build</summary>${safetyHTML()}</details>
 <h3>KIT CHECK: SCAN EACH PART</h3><div class="scroll"><table><tr><th>Item</th><th>Part</th><th>P/N</th><th>Qty</th><th>Lot or serial</th></tr>${PARTS.map((p) => `<tr><td class="mono">${p.it}</td><td>${esc(p.name)}</td><td class="mono">${p.pn}</td><td class="mono">${p.q}</td><td><input type="text" data-kit="${p.id}" value="${esc(S.kit[p.id] || '')}" placeholder="${p.tr}" aria-label="${esc(p.name)} ${p.tr}" style="min-width:120px"></td></tr>`).join('')}</table></div>
 <h3>CALIBRATED TOOLS: CAL ID AND DUE DATE</h3><div class="scroll"><table><tr><th>Tool</th><th>Cal ID</th><th>Cal due</th></tr>${TOOLS.map((t) => `<tr class="${calLate(t.id) ? 'late' : ''}" id="tr-${t.id}"><td>${esc(t.name)}</td><td><input type="text" data-tool="${t.id}" value="${esc(S.tools[t.id] || '')}" placeholder="Cal ID" aria-label="${esc(t.name)} cal ID" style="min-width:110px"></td><td><input type="date" data-due="${t.id}" value="${esc(S.due[t.id] || '')}" aria-label="${esc(t.name)} cal due date" style="min-width:140px"><div class="small latemsg">Out of calibration. Do not use.</div></td></tr>`).join('')}</table></div>
 <p class="small"><b>At point of use:</b> ${POU}</p>
 <details><summary>How this work instruction is built</summary>
 <ul><li><b>Standard work:</b> one fixed sequence and a standard time per step. The top bar shows where the build stands against it.</li>
 <li><b>Key points with reasons:</b> each step lists what to do, how, and why, so the operator understands the risk and does not only copy the motion.</li>
 <li><b>See it, then do it:</b> every step has a clip that repeats and a look-for and reject picture pair, so the standard is visible at the bench.</li>
 <li><b>Measured from the datum:</b> centering is checked against the nozzle register, the same surface the nozzle locates on.</li>
 <li><b>Gauges that fit the tolerance:</b> each gauge reads to a tenth of its tolerance band or better. A check a tool cannot measure is recorded as yes or no, not as a number.</li>
 <li><b>Quality at the source:</b> a step cannot be passed until its checks are in limits. A fail stops the build, opens a nonconformance record, and needs the lead to release it.</li>
 <li><b>In limits is not the same as in control:</b> each measured value is plotted against control limits from recent builds, so a shift is flagged while parts still pass.</li>
 <li><b>Control plan and process FMEA:</b> every check has a number that ties it to the control plan, and every step shows the failure it guards against. Open Document at the top.</li>
 <li><b>Traceability:</b> part lots and serials, tool cal IDs and due dates, operator, times, every value and every changed value go into the build record.</li>
 <li><b>Kaizen:</b> each step has a box for a better way, and the lead can be called from any step.</li></ul></details>`;
}
function safetyHTML() {
  return `<div class="scroll"><table>${SAFETY.map((x) => `<tr><td style="font-weight:600;white-space:nowrap">${x[0]}</td><td>${esc(x[1])}</td></tr>`).join('')}</table></div>`;
}
function stepHTML(s) {
  const f = s.fmea,
    rpn = f[2] * f[3] * f[4],
    ap = AP(f[2], f[3], f[4]),
    bad = stepBad(s),
    fails = s.ck.filter((c) => ev(c) === false),
    again = fails.some((c) => (S.vals[c.id] || {}).n >= 1);
  return `<h2>${S.cur + 1}. ${esc(s.t)}</h2><p>${esc(s.why)}</p>
 ${s.safe.length ? `<div class="safe"><b>Safety:</b> ${s.safe.map(esc).join(' ')}</div>` : ''}
 <h3>KEY POINTS</h3><div class="scroll"><table class="kp"><tr><th>Do this</th><th>How</th><th>Why</th></tr>${s.kp.map((k) => `<tr><td>${esc(k[0])}</td><td>${esc(k[1])}</td><td>${esc(k[2])}</td></tr>`).join('')}</table></div>
 <div class="ctq"><b>Critical to quality:</b> ${esc(s.ctq)}</div><div class="mist"><b>Common mistake:</b> ${esc(s.mist)}</div>
 <h3>CHECKS FOR THIS STEP</h3>${s.ck.map(checkHTML).join('')}
 <div class="stop" id="stop" ${bad ? '' : 'hidden'}><b>Stop. Do not go on.</b> Tag the unit and call the lead. The lead decides what happens to it. ${again ? '<br><b>This check has failed before on this unit.</b> A repeat failure goes to engineering for root cause.' : ''}
 <label class="f" for="ncnote">What you found</label><textarea id="ncnote" rows="2"></textarea>
 <label class="f">Disposition, decided by the lead</label><div class="yn" id="disp"><button data-disp="Rework and retest" class="sel">Rework and retest</button><button data-disp="Replace part and retest">Replace part and retest</button><button data-disp="Scrap the unit">Scrap the unit</button></div>
 <div class="grid2"><div><label class="f" for="ncpart">New lot or serial, if a part was replaced</label><input type="text" id="ncpart" autocomplete="off"></div><div><label class="f" for="nclead">Lead ID (required to release)</label><input type="text" id="nclead" autocomplete="off"></div></div>
 <div style="margin-top:10px"><button id="lognc" disabled>Record the nonconformance</button> <span class="small">Needs the finding and the lead ID.</span></div></div>
 <details><summary>A better way? Suggest an improvement</summary><label class="f" for="idea">Your idea for this step. It goes into the build record for the daily review.</label><textarea id="idea" rows="2" data-idea="${s.id}">${esc(S.ideas[s.id] || '')}</textarea></details>
 <details><summary>Why these checks exist (process FMEA link)</summary><div class="scroll"><table><tr><th>Failure this step guards against</th><th>Effect</th><th>S</th><th>O</th><th>D</th><th>RPN</th><th>Action priority</th><th>Control</th></tr><tr><td>${esc(f[0])}</td><td>${esc(f[1])}</td><td>${f[2]}</td><td>${f[3]}</td><td>${f[4]}</td><td class="mono">${rpn}</td><td>${APW[ap]}</td><td>${esc(f[5])}</td></tr></table></div><p class="small">Example scores. Action priority follows the AIAG-VDA table.</p></details>`;
}
function valTxt(c) {
  const r = S.vals[c.id];
  if (!r || r.v == null) return '';
  if (c.type === 'bool') return r.v ? 'Yes' : 'No';
  if (c.type === 'multi') {
    const a = (r.v || []).filter(isNum);
    return (
      a.join(', ') +
      (c.mode === 'range' && a.length ? ' (range ' + fmt(rangeOf(a), c.dp) + ')' : '') +
      ' ' +
      c.u
    );
  }
  return isNum(r.v) ? fmt(r.v, c.dp) + ' ' + c.u : '';
}
const allPass = () => STEPS.every(stepDone);
const verdict = () => (S.scrap ? 'SCRAPPED' : allPass() ? 'PASS' : 'INCOMPLETE');
function reportText() {
  const L = [];
  L.push(
    'BUILD RECORD: Acoustic Dispense Head Sub-Assembly, P/N ' + DOC.pn,
    'Work instruction ' + DOC.no + ' Rev ' + DOC.rev + '  |  REPRESENTATIVE ASSEMBLY, EXAMPLE VALUES',
    '',
  );
  L.push(
    'Serial: ' + S.sn,
    'Work order: ' + S.wo,
    'Operator: ' + S.op,
    'Result: ' + verdict(),
    'First pass: ' + (S.ncs.length ? 'No' : 'Yes'),
    'Started: ' + tstr((S.times.s1 || {}).a),
    'Finished: ' + tstr((S.times.s10 || {}).b),
    'Build time: ' + mmss(total()) + ' (standard ' + mmss(STD * 60) + ')',
    'Operator trained to Rev ' + DOC.rev + ': ' + (S.train ? 'Yes' : 'No'),
    'ESD strap tested: ' + (S.esd ? 'Yes' : 'No'),
    '',
  );
  L.push('COMPONENTS');
  PARTS.forEach((p) =>
    L.push(
      '  ' +
        String(p.it).padStart(2) +
        '  ' +
        p.pn +
        '  ' +
        p.name +
        '  qty ' +
        p.q +
        '  [' +
        p.tr +
        ': ' +
        (S.kit[p.id] || '') +
        ']',
    ),
  );
  L.push('', 'CALIBRATED TOOLS');
  TOOLS.forEach((t) =>
    L.push('  ' + t.name + '  [Cal ID: ' + (S.tools[t.id] || '') + ', due ' + (S.due[t.id] || '') + ']'),
  );
  L.push('', 'STEPS AND MEASUREMENTS');
  STEPS.forEach((s, i) => {
    L.push(i + 1 + '. ' + s.t + '   time ' + mmss(elapsed(s.id)) + ' (standard ' + s.std + ':00)');
    s.ck.forEach((c) => {
      const e = ev(c);
      L.push(
        '   ' +
          c.id +
          (c.ctq ? ' CTQ' : '') +
          '  ' +
          c.l +
          ': ' +
          valTxt(c) +
          '   limit ' +
          limTxt(c) +
          '   ' +
          (e === true ? 'PASS' : e === false ? 'FAIL' : 'NOT RECORDED') +
          (S.vals[c.id] && S.vals[c.id].n ? '   attempts ' + (S.vals[c.id].n + 1) : ''),
      );
    });
  });
  L.push('', 'NONCONFORMANCES');
  if (!S.ncs.length) L.push('  None');
  S.ncs.forEach((d) =>
    L.push(
      '  ' +
        d.no +
        '  ' +
        tstr(d.t) +
        '  Step ' +
        d.step +
        '  ' +
        d.cid +
        ' ' +
        d.label +
        '  recorded ' +
        d.val +
        ' (limit ' +
        d.lim +
        ')  finding: ' +
        d.note +
        '  disposition: ' +
        d.disp +
        (d.part ? '  replaced with ' + d.part : '') +
        '  released by lead ' +
        d.lead,
    ),
  );
  L.push('', 'HELP CALLS');
  if (!S.help.length) L.push('  None');
  S.help.forEach((h) => L.push('  ' + tstr(h.t) + '  Step ' + h.step));
  const ideas = STEPS.filter((s) => (S.ideas[s.id] || '').trim());
  L.push('', 'IMPROVEMENT IDEAS');
  if (!ideas.length) L.push('  None');
  ideas.forEach((s) => L.push('  Step ' + (STEPS.indexOf(s) + 1) + ': ' + S.ideas[s.id].trim()));
  L.push('', 'AUDIT TRAIL (changed values)');
  if (!S.audit.length) L.push('  None');
  S.audit.forEach((a) =>
    L.push(
      '  ' + tstr(a.t) + '  ' + a.id + '  ' + a.from + ' -> ' + a.to + (a.why ? '  (' + a.why + ')' : ''),
    ),
  );
  L.push('', 'Signed: ' + (S.signed ? S.sign + '  ' + tstr(S.signed) : 'NOT SIGNED'));
  return L.join('\n');
}
function reportCSV() {
  const q = (x) => '"' + String(x ?? '').replace(/"/g, '""') + '"',
    rows = [
      [
        'serial',
        'work_order',
        'operator',
        'document',
        'rev',
        'step',
        'characteristic',
        'ctq',
        'description',
        'reading',
        'value',
        'unit',
        'lower',
        'upper',
        'result',
        'attempts',
        'gauge',
        'cal_id',
        'recorded_at',
      ],
    ];
  STEPS.forEach((s, i) =>
    s.ck.forEach((c) => {
      const r = S.vals[c.id] || {},
        e = ev(c),
        base = [S.sn, S.wo, S.op, DOC.no, DOC.rev, i + 1, c.id, c.ctq ? 'Y' : '', c.l],
        tail = [
          c.u || '',
          c.type === 'bool' ? '' : c.mode === 'range' ? 0 : c.lo,
          c.type === 'bool' ? '' : c.mode === 'range' ? c.max : c.hi,
          e === true ? 'PASS' : e === false ? 'FAIL' : '',
          (r.n || 0) + 1,
          gaugeOf(c),
          c.tool ? S.tools[c.tool] || '' : '',
          r.t ? new Date(r.t).toISOString() : '',
        ];
      if (c.type === 'multi')
        c.names.forEach((n, k) => rows.push([...base, n, (r.v || [])[k] ?? '', ...tail]));
      else
        rows.push([
          ...base,
          '',
          c.type === 'bool' ? (r.v === true ? 'Yes' : r.v === false ? 'No' : '') : (r.v ?? ''),
          ...tail,
        ]);
    }),
  );
  return rows.map((r) => r.map(q).join(',')).join('\r\n');
}
function reportHTML() {
  const v = verdict(),
    pass = v === 'PASS',
    ideas = STEPS.filter((s) => (S.ideas[s.id] || '').trim());
  return `<h2>Build record</h2><p class="verdict ${pass ? 'pass' : 'fail'}">${v}</p>
 <p><span class="pill">Serial <b class="mono">${esc(S.sn)}</b></span><span class="pill">Work order <b class="mono">${esc(S.wo)}</b></span><span class="pill">Operator <b class="mono">${esc(S.op)}</b></span><span class="pill">${DOC.no} Rev <b class="mono">${DOC.rev}</b></span><span class="pill">First pass <b class="mono">${S.ncs.length ? 'No' : 'Yes'}</b></span><span class="pill">Build time <b class="mono">${mmss(total())}</b> against standard <b class="mono">${mmss(STD * 60)}</b></span><span class="pill">Nonconformances <b class="mono">${S.ncs.length}</b></span></p>
 <div class="card"><h3 style="margin-top:0">SIGN-OFF</h3>${S.signed ? `<p>Signed by <b>${esc(S.sign)}</b> on ${esc(tstr(S.signed))}.</p>` : `<label class="f" for="sign">Type your name to sign. This states that you performed each step as written.</label><input type="text" id="sign" value="${esc(S.sign)}" autocomplete="off"><div style="margin-top:8px"><button class="pri" id="dosign" ${pass || S.scrap ? '' : 'disabled'}>Sign the build record</button></div>${pass || S.scrap ? '' : '<p class="small">Signing opens once every check has passed.</p>'}`}
 <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center"><button id="copy">Copy the record for the traveler</button><button id="csv">Download the measurements (.csv)</button><span class="small" id="copied"></span></div><pre class="rep" id="reptxt" hidden></pre></div>
 <h3>MEASUREMENTS</h3><div class="scroll"><table><tr><th>Step</th><th>No.</th><th>Check</th><th>Recorded</th><th>Limit</th><th>Result</th></tr>${STEPS.map(
   (s, i) =>
     s.ck
       .map((c, j) => {
         const e = ev(c);
         return `<tr><td>${j ? '' : i + 1 + '. ' + esc(s.t)}</td><td class="mono">${c.id}${c.ctq ? ' <span class="ctqtag">CTQ</span>' : ''}</td><td>${esc(c.l)}</td><td class="mono">${esc(valTxt(c))}</td><td class="mono">${esc(limTxt(c))}</td><td style="font-weight:700;color:${e === true ? 'var(--teal)' : 'var(--red)'}">${e === true ? 'PASS' : e === false ? 'FAIL' : 'Missing'}</td></tr>`;
       })
       .join(''),
 ).join('')}</table></div>
 <h3>NONCONFORMANCES</h3>${S.ncs.length ? `<div class="scroll"><table><tr><th>No.</th><th>When</th><th>Step</th><th>Check</th><th>Recorded</th><th>Finding</th><th>Disposition</th><th>Lead</th></tr>${S.ncs.map((d) => `<tr><td class="mono">${esc(d.no)}</td><td>${esc(tstr(d.t))}</td><td>${d.step}</td><td><span class="mono">${d.cid}</span> ${esc(d.label)}</td><td class="mono">${esc(d.val)}</td><td>${esc(d.note)}</td><td>${esc(d.disp)}${d.part ? '<br><span class="small">New: ' + esc(d.part) + '</span>' : ''}</td><td class="mono">${esc(d.lead)}</td></tr>`).join('')}</table></div>` : '<p>None. First-pass build.</p>'}
 <h3>STEP TIMES</h3><div class="scroll"><table><tr><th>Step</th><th>Actual</th><th>Standard</th></tr>${STEPS.map((s, i) => `<tr><td>${i + 1}. ${esc(s.t)}</td><td class="mono">${mmss(elapsed(s.id))}</td><td class="mono">${s.std}:00</td></tr>`).join('')}</table></div>
 <h3>HELP CALLS AND IMPROVEMENT IDEAS</h3>${S.help.length ? `<p>${S.help.map((h) => `<span class="pill">Lead called at step ${h.step}, ${esc(tstr(h.t))}</span>`).join('')}</p>` : ''}${ideas.length ? `<ul>${ideas.map((s) => `<li><b>Step ${STEPS.indexOf(s) + 1}:</b> ${esc(S.ideas[s.id])}</li>`).join('')}</ul>` : S.help.length ? '' : '<p>None.</p>'}
 <h3>TRACEABILITY</h3><div class="scroll"><table><tr><th>Item</th><th>Part</th><th>P/N</th><th>Qty</th><th>Lot or serial</th></tr>${PARTS.map((p) => `<tr><td class="mono">${p.it}</td><td>${esc(p.name)}</td><td class="mono">${p.pn}</td><td class="mono">${p.q}</td><td class="mono">${esc(S.kit[p.id] || '')}</td></tr>`).join('')}</table></div><div class="scroll" style="margin-top:10px"><table><tr><th>Tool</th><th>Cal ID</th><th>Cal due</th></tr>${TOOLS.map((t) => `<tr><td>${esc(t.name)}</td><td class="mono">${esc(S.tools[t.id] || '')}</td><td class="mono">${esc(S.due[t.id] || '')}</td></tr>`).join('')}</table></div>
 <details><summary>Audit trail: ${S.audit.length} changed value${S.audit.length === 1 ? '' : 's'}</summary>${S.audit.length ? `<div class="scroll"><table><tr><th>When</th><th>Check</th><th>From</th><th>To</th><th>Reason</th></tr>${S.audit.map((a) => `<tr><td>${esc(tstr(a.t))}</td><td class="mono">${a.id}</td><td class="mono">${esc(a.from)}</td><td class="mono">${esc(a.to)}</td><td>${esc(a.why || 'Edited by operator')}</td></tr>`).join('')}</table></div>` : '<p class="small">No recorded value was changed after entry.</p>'}</details>`;
}
function docHTML() {
  const cp = STEPS.flatMap((s, i) =>
    s.ck.map((c) => {
      const t = c.tool ? TOOLS.find((x) => x.id === c.tool) : null;
      return `<tr><td class="mono">${c.id}</td><td>${i + 1}</td><td>${esc(c.l)}</td><td>${c.ctq ? '<span class="ctqtag">CTQ</span>' : ''}</td><td class="mono">${esc(limTxt(c))}</td><td>${esc(gaugeOf(c))}</td><td class="mono">${t ? t.res : 'attribute'}</td><td>Every unit</td><td>Build record</td></tr>`;
    }),
  );
  return `<div class="inner"><div class="dochead"><h2>${DOC.no} Rev ${DOC.rev}</h2><button id="docclose">Close ✕</button></div><p>${esc(DOC.title)} · P/N <span class="mono">${DOC.pn}</span> · Effective ${DOC.eff}</p>
 <div class="rep2">Representative assembly. Every part number, torque and limit is an example, not a real manufacturer's specification.</div>
 <div class="scroll"><table><tr><th>Prepared</th><th>Checked</th><th>Approved</th></tr><tr><td>B. Bell, Manufacturing Engineering</td><td>Quality Engineering (example)</td><td>Operations (example)</td></tr></table></div>
 <h3>1. PURPOSE</h3><p>Build and test one acoustic dispense head sub-assembly so that it focuses sound through water onto a liquid surface, and record the evidence.</p>
 <h3>2. SCOPE</h3><p>From kitted parts to a tested sub-assembly ready for instrument integration. Covers assembly, leak test, flow check and the acoustic functional test. Does not cover instrument-level alignment.</p>
 <h3>3. REFERENCES</h3><p class="mono small">Assembly drawing 100-2040 · Process FMEA PF-2040 · Control plan CP-2040 · Test specification TS-2040 · Nonconformance procedure QP-13 · Calibration procedure QP-07 (example numbers)</p>
 <h3>4. DEFINITIONS</h3><p><b>CTQ:</b> critical to quality, a characteristic that directly sets instrument performance. <b>Nozzle register:</b> the raised ring on the base that the nozzle locates on; the datum for centering. <b>Range:</b> highest reading minus lowest. <b>Nonconformance (NC):</b> any check outside its limit. <b>Datum A:</b> the axis of the nozzle register. <b>Position Ø0.10 to A:</b> the transducer axis must lie inside a 0.10 mm diameter cylinder centered on datum A.</p>
 <h3>5. SAFETY</h3>${safetyHTML()}
 <h3>6. PARTS</h3><div class="scroll"><table><tr><th>Item</th><th>P/N</th><th>Description</th><th>Qty</th><th>Traced by</th></tr>${PARTS.map((p) => `<tr><td class="mono">${p.it}</td><td class="mono">${p.pn}</td><td>${esc(p.name)}</td><td class="mono">${p.q}</td><td>${p.tr}</td></tr>`).join('')}</table></div>
 <h3>7. GAUGES AND TOOLS</h3><div class="scroll"><table><tr><th>Tool</th><th>Reads to</th></tr>${TOOLS.map((t) => `<tr><td>${esc(t.name)}</td><td class="mono">${t.res}</td></tr>`).join('')}</table></div><p class="small">Each gauge reads to one tenth of its tolerance band or better. All are calibrated; the page blocks the build if a due date has passed. At point of use: ${POU}.</p>
 <h3>8. CONTROL PLAN</h3><div class="scroll"><table><tr><th>No.</th><th>Step</th><th>Characteristic</th><th>Class</th><th>Specification</th><th>Gauge or method</th><th>Reads to</th><th>Sample</th><th>Record</th></tr>${cp.join('')}</table></div><p class="small"><b>Reaction plan, every characteristic:</b> stop, tag the unit, call the lead, open a nonconformance record. The lead decides: rework and retest, replace the part and retest, or scrap. A repeat failure of the same check goes to engineering for root cause and corrective action.</p>
 <h3>9. ENGINEERING BASIS</h3><p class="small">Where each limit comes from. Example design values, worked the way a real basis would be.</p>
 <div class="scroll"><table><tr><th>Design value</th><th>Example</th><th>Note</th></tr>
 <tr><td>Center frequency</td><td class="mono">10 MHz</td><td>PZT element Ø4.6 mm × 0.20 mm</td></tr>
 <tr><td>Wavelength in water</td><td class="mono">0.15 mm</td><td>c = 1,480 m/s at 20 °C</td></tr>
 <tr><td>Water path, lens to plate</td><td class="mono">25 mm</td><td>Round trip about 34 µs</td></tr>
 <tr><td>Nozzle orifice</td><td class="mono">Ø10 mm</td><td>34 mm/s at 160 mL/min, Re ≈ 340</td></tr>
 <tr><td>Centering</td><td class="mono fcfcell"><span class="fcf"><span>${POS}</span><span>Ø 0.10</span><span>A</span></span></td><td>Transducer axis to datum A, the nozzle register</td></tr></table></div>
 <div class="scroll"><table class="basist"><tr><th>No.</th><th>Characteristic</th><th>Limit</th><th>Basis</th></tr>${ALLCK.filter(
   (c) => c.basis,
 )
   .map(
     (c) =>
       `<tr><td class="mono">${c.id}</td><td>${esc(c.l)}</td><td class="mono">${esc(limTxt(c))}</td><td>${esc(c.basis)}</td></tr>`,
   )
   .join('')}</table></div>
 <p><b>Centering stack-up.</b> What the parts alone would give if centering were not adjusted:</p>
 <div class="scroll"><table><tr><th>Contributor</th><th>Tolerance</th></tr><tr><td>Z-stage clamp location</td><td class="mono">±0.05 mm</td></tr><tr><td>Carrier rod straightness</td><td class="mono">±0.05 mm</td></tr><tr><td>Transducer seat concentricity</td><td class="mono">±0.02 mm</td></tr><tr><td>Register position on the base</td><td class="mono">±0.03 mm</td></tr><tr><td><b>Worst case</b></td><td class="mono"><b>±0.15 mm</b></td></tr><tr><td><b>Root-sum-square</b></td><td class="mono"><b>±0.08 mm</b></td></tr></table></div>
 <p class="small">Both are over the ±0.05 mm allowed, so the clamp has adjustment and step 4 measures the result on every unit.</p>
 <p><b>Measurement system and capability.</b> Every gauge reads to one tenth of its tolerance band or better. Before release, each variable gauge passes a gauge repeatability and reproducibility study (10 parts, 3 operators, 3 trials) at 10% of tolerance or less. CTQ variables are held to Cpk of 1.33 or more. Any characteristic that falls below 1.33 is flagged on its chart and opens a capability action with engineering; the part in hand still passes or fails on its own limits. The chart on each check is an individuals chart: control limits are the mean ± 2.66 × the average moving range of the last 20 builds.</p>
 <h3>10. PROCESS FMEA SUMMARY</h3><div class="scroll"><table><tr><th>Step</th><th>Failure mode</th><th>Effect</th><th>S</th><th>O</th><th>D</th><th>RPN</th><th>Action priority</th><th>Control</th></tr>${STEPS.map(
   (s, i) => {
     const f = s.fmea;
     return `<tr><td>${i + 1}</td><td>${esc(f[0])}</td><td>${esc(f[1])}</td><td>${f[2]}</td><td>${f[3]}</td><td>${f[4]}</td><td class="mono">${f[2] * f[3] * f[4]}</td><td>${APW[AP(f[2], f[3], f[4])]}</td><td>${esc(f[5])}</td></tr>`;
   },
 ).join('')}</table></div><p class="small">Example scores.</p>
 <h3>11. RECORDS</h3><p>The build record holds every value, part lot and serial, tool cal ID and due date, operator, step times, nonconformances with the lead's release, help calls, improvement ideas and an audit trail of any changed value. It travels with the instrument.</p>
 <h3>12. REVISION HISTORY</h3><div class="scroll"><table><tr><th>Rev</th><th>Date</th><th>Change</th></tr>${REVS.map((r) => `<tr><td class="mono">${r[0]}</td><td style="white-space:nowrap">${r[1]}</td><td>${esc(r[2])}</td></tr>`).join('')}</table></div></div>`;
}

/* ---------- top and bottom bars ---------- */
function statusHTML() {
  if (S.cur < 0)
    return `<span class="now">Setup</span><span class="st">Training film, then kit and tool check</span>`;
  const done = ALLCK.filter((c) => ev(c) === true).length,
    rep = S.cur >= STEPS.length,
    s = STEPS[S.cur];
  const dots = STEPS.map(
    (x, i) =>
      `<button data-go="${i}" class="${stepDone(x) && (i < S.max || rep) ? 'done' : ''} ${i === S.cur ? 'cur' : ''}" ${i <= S.max && !S.scrap ? '' : 'disabled'} aria-label="Step ${i + 1}: ${esc(x.t)}">${i + 1}</button>`,
  ).join('');
  return `<div class="dots">${dots}</div><span class="now">${rep ? 'Build record' : `Step ${S.cur + 1} of ${STEPS.length}`}</span>
 ${rep ? '' : `<span class="st">This step <b class="mono" id="st-t">${mmss(elapsed(s.id))}</b> / ${s.std}:00</span>`}
 <span class="st">Build <b class="mono" id="pg-t">${mmss(total())}</b> / ${mmss(STD * 60)}</span><span class="st"><b id="pg-ck">${done} of ${ALLCK.length}</b> checks passed</span><span class="st mono">${esc(S.sn)}</span>${rep ? '' : `<button id="andon" class="andon">Call the lead${S.help.length ? ' (' + S.help.length + ')' : ''}</button>`}`;
}
function navHTML() {
  if (S.cur < 0) {
    const m = missing();
    return `<span></span><div class="mid"><b>Setup</b>${m ? 'Still needed: ' + esc(m) : 'Ready'}</div><button class="pri" id="start" ${canStart() ? '' : 'disabled'}>Start build ▶</button>`;
  }
  if (S.cur >= STEPS.length)
    return `<button id="back" ${S.scrap ? 'disabled' : ''}>◀ Back to step 10</button><div class="mid"><b>Build record</b>${S.scrap ? 'Unit scrapped' : allPass() ? 'All checks passed' : 'Checks missing'}</div><button id="new">Start a new build</button>`;
  const s = STEPS[S.cur],
    n = s.ck.filter((c) => ev(c) === true).length;
  return `<button id="back">◀ Previous step</button><div class="mid" id="navmid"><b>${n} of ${s.ck.length} checks passed</b>${stepBad(s) ? 'Stopped: a check failed' : stepDone(s) ? 'Ready for the next step' : 'Record every check to go on'}</div><button class="pri" id="next" ${stepDone(s) ? '' : 'disabled'}>${S.cur === STEPS.length - 1 ? 'Finish: build record ▶' : 'Next step ▶'}</button>`;
}
function render() {
  const app = document.getElementById('app'),
    main = document.getElementById('main');
  if (S.cur >= 0 && S.cur < STEPS.length) {
    const s = STEPS[S.cur];
    if (!S.times[s.id]) S.times[s.id] = { a: Date.now() };
    if (!S.times[s.id].a) S.times[s.id].a = Date.now();
    S.max = Math.max(S.max, S.cur);
  }
  main.classList.toggle('full', S.cur >= STEPS.length);
  if (S.cur < 0) {
    app.innerHTML = setupHTML();
    setMedia('training');
    lfRender(null);
  } else if (S.cur >= STEPS.length) {
    app.innerHTML = reportHTML();
    vid.pause();
  } else {
    const s = STEPS[S.cur];
    app.innerHTML = stepHTML(s);
    setMedia(s.id);
    lfRender(s);
  }
  document.getElementById('status').innerHTML = statusHTML();
  document.getElementById('nav').innerHTML = navHTML();
  vcRender();
  save();
  document.getElementById('right').scrollTop = 0;
  if (matchMedia('(max-width:900px)').matches) window.scrollTo(0, 0);
}
function refresh() {
  const s = STEPS[S.cur];
  if (!s) return;
  s.ck.forEach((c) => {
    const e = ev(c),
      box = document.getElementById('ck-' + c.id),
      bd = document.getElementById('bd-' + c.id);
    if (!box) return;
    box.className = 'check ' + (e === true ? 'ok' : e === false ? 'bad' : '');
    bd.textContent = e === true ? 'PASS' : e === false ? 'FAIL' : 'Not recorded';
    const rg = document.getElementById('rg-' + c.id);
    if (rg) rg.innerHTML = rangeLine(c);
    const sp = document.getElementById('sp-' + c.id);
    if (sp) sp.innerHTML = spark(c);
  });
  const st = document.getElementById('stop');
  if (st) st.hidden = !stepBad(s);
  document.getElementById('nav').innerHTML = navHTML();
  const pc = document.getElementById('pg-ck');
  if (pc) pc.textContent = ALLCK.filter((c) => ev(c) === true).length + ' of ' + ALLCK.length;
  save();
}
function upStart() {
  document.getElementById('nav').innerHTML = navHTML();
  save();
}
function ncReady() {
  const b = document.getElementById('lognc');
  if (b)
    b.disabled = !(
      document.getElementById('ncnote').value.trim() && document.getElementById('nclead').value.trim()
    );
}
const shown = (v) =>
  Array.isArray(v) ? v.join(', ') : v === true ? 'Yes' : v === false ? 'No' : String(v ?? '');
function commit(id) {
  const r = S.vals[id];
  if (!r) return;
  const now = JSON.stringify(r.v);
  if (r.c !== undefined && r.c !== now && r.c !== '""' && r.c !== '[]')
    S.audit.push({ t: Date.now(), id, from: shown(JSON.parse(r.c)), to: shown(r.v) });
  r.c = now;
  save();
}
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.f) {
    S[t.dataset.f] = t.value.trim();
    upStart();
  } else if (t.dataset.kit) {
    S.kit[t.dataset.kit] = t.value.trim();
    upStart();
  } else if (t.dataset.tool) {
    S.tools[t.dataset.tool] = t.value.trim();
    upStart();
  } else if (t.dataset.due) {
    S.due[t.dataset.due] = t.value;
    document.getElementById('tr-' + t.dataset.due).classList.toggle('late', calLate(t.dataset.due));
    upStart();
  } else if (t.dataset.ack) {
    S[t.dataset.ack] = t.checked;
    upStart();
  } else if (t.dataset.num) {
    const r = S.vals[t.dataset.num] || (S.vals[t.dataset.num] = {});
    r.v = t.value;
    r.t = Date.now();
    refresh();
  } else if (t.dataset.multi) {
    const r = S.vals[t.dataset.multi] || (S.vals[t.dataset.multi] = {});
    r.v = r.v || [];
    r.v[+t.dataset.i] = t.value;
    r.t = Date.now();
    refresh();
  } else if (t.dataset.idea) {
    S.ideas[t.dataset.idea] = t.value;
    save();
  } else if (t.id === 'ncnote' || t.id === 'nclead') ncReady();
  else if (t.id === 'sign') {
    S.sign = t.value;
    save();
  }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.num) commit(t.dataset.num);
  else if (t.dataset.multi) {
    const c = ALLCK.find((x) => x.id === t.dataset.multi),
      r = S.vals[c.id];
    if (r && (r.v || []).filter(isNum).length >= c.n) commit(c.id);
  }
});
const docEl = document.getElementById('doc');
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.vc) {
    const k = b.dataset.vc;
    if (k === 'play') {
      vid.paused ? vid.play() : vid.pause();
    } else if (k === 'restart') {
      vid.currentTime = 0;
      vid.play();
    } else if (k === 'loop') {
      S.pref.loop = !S.pref.loop;
      vid.loop = S.pref.loop;
    } else if (k === 'sound') {
      S.pref.sound = !S.pref.sound;
      vid.muted = !S.pref.sound;
      if (S.pref.sound) bigplay.hidden = true;
    } else if (k === 'rate') {
      S.pref.rate = S.pref.rate === 1 ? 1.25 : S.pref.rate === 1.25 ? 0.75 : 1;
      vid.playbackRate = S.pref.rate;
    } else if (k === 'cc') {
      S.pref.cc = !S.pref.cc;
    }
    save();
    vcRender();
    return;
  }
  if (b.dataset.chap) {
    playFilm(chapterStart(b.dataset.chap) + 0.05);
    return;
  }
  if (b.dataset.go) {
    S.cur = +b.dataset.go;
    render();
    return;
  }
  if (b.dataset.disp) {
    document.querySelectorAll('#disp button').forEach((x) => x.classList.toggle('sel', x === b));
    return;
  }
  if (b.dataset.yn) {
    const id = b.dataset.yn,
      r = S.vals[id] || (S.vals[id] = {});
    r.v = b.dataset.v === '1';
    r.t = Date.now();
    commit(id);
    const c = ALLCK.find((x) => x.id === id);
    document.getElementById('ck-' + c.id).outerHTML = checkHTML(c);
    refresh();
    return;
  }
  if (b.id === 'docopen') {
    docEl.innerHTML = docHTML();
    docEl.hidden = false;
    docEl.scrollTop = 0;
    document.getElementById('docclose').focus();
  } else if (b.id === 'docclose') {
    docEl.hidden = true;
    document.getElementById('docopen').focus();
  } else if (b.id === 'andon') {
    S.help.push({ t: Date.now(), step: S.cur + 1 });
    document.getElementById('status').innerHTML = statusHTML();
    save();
  } else if (b.id === 'start') {
    if (!canStart()) return;
    S.cur = 0;
    render();
  } else if (b.id === 'next') {
    const s = STEPS[S.cur];
    if (!stepDone(s)) return;
    s.ck.forEach((c) => commit(c.id));
    S.times[s.id].b = S.times[s.id].b || Date.now();
    S.cur++;
    S.max = Math.max(S.max, Math.min(S.cur, STEPS.length - 1));
    render();
  } else if (b.id === 'back') {
    S.cur = S.cur >= STEPS.length ? STEPS.length - 1 : S.cur - 1;
    render();
  } else if (b.id === 'lognc') {
    const s = STEPS[S.cur],
      note = document.getElementById('ncnote').value.trim(),
      lead = document.getElementById('nclead').value.trim(),
      part = document.getElementById('ncpart').value.trim(),
      disp = (document.querySelector('#disp button.sel') || { dataset: { disp: 'Rework and retest' } })
        .dataset.disp;
    if (!note || !lead) return;
    const d = new Date(),
      stamp =
        String(d.getFullYear()).slice(2) +
        String(d.getMonth() + 1).padStart(2, '0') +
        String(d.getDate()).padStart(2, '0');
    s.ck
      .filter((c) => ev(c) === false)
      .forEach((c) => {
        const no = 'NC-' + stamp + '-' + String(S.ncs.length + 1).padStart(2, '0');
        S.ncs.push({
          no,
          t: Date.now(),
          step: S.cur + 1,
          cid: c.id,
          label: c.l,
          val: valTxt(c),
          lim: limTxt(c),
          note,
          disp,
          part,
          lead,
        });
        const r = S.vals[c.id];
        if (disp !== 'Scrap the unit') {
          S.audit.push({
            t: Date.now(),
            id: c.id,
            from: valTxt(c),
            to: 'cleared for retest',
            why: no + ', released by ' + lead,
          });
          S.vals[c.id] = { n: (r.n || 0) + 1 };
        }
      });
    if (disp === 'Scrap the unit') {
      S.scrap = { t: Date.now() };
      S.times[s.id].b = Date.now();
      S.cur = STEPS.length;
    }
    render();
  } else if (b.id === 'demo') {
    demo();
    render();
  } else if (b.id === 'new') {
    const p = S.pref;
    S = fresh();
    S.pref = p;
    media = '';
    render();
  } else if (b.id === 'dosign') {
    if (!S.sign.trim()) return;
    S.signed = Date.now();
    render();
  } else if (b.id === 'csv') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([reportCSV()], { type: 'text/csv' }));
    a.download = 'build-record-' + (S.sn || 'unit') + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  } else if (b.id === 'copy') {
    const txt = reportText(),
      msg = document.getElementById('copied'),
      pre = document.getElementById('reptxt');
    const show = () => {
      pre.textContent = txt;
      pre.hidden = false;
      msg.textContent = 'Select the text below and copy it.';
    };
    try {
      navigator.clipboard.writeText(txt).then(() => {
        msg.textContent = 'Copied.';
      }, show);
    } catch (err) {
      show();
    }
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !docEl.hidden) {
    docEl.hidden = true;
    document.getElementById('docopen').focus();
  }
});
function demo() {
  const p = S.pref;
  S = fresh();
  S.pref = p;
  S.op = 'BB-1618';
  S.wo = 'WO-10482';
  S.sn = 'DH-000127';
  S.train = true;
  S.esd = true;
  PARTS.forEach((x, i) => (S.kit[x.id] = (x.tr === 'Serial' ? 'SN-' : 'LOT-') + (24100 + i * 37)));
  const due = new Date();
  TOOLS.forEach((t, i) => {
    S.tools[t.id] = 'CAL-' + (3301 + i * 12);
    const d = new Date(due.getTime() + (40 + i * 23) * 864e5);
    S.due[t.id] =
      d.getFullYear() +
      '-' +
      String(d.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(d.getDate()).padStart(2, '0');
  });
  const r = rng('demo');
  let t = Date.now() - STD * 60000;
  const FILM = {
    C02: '1.24',
    C04: '0.60',
    C06: '1.36',
    C07: ['0.80', '0.81'],
    C08: ['0.000', '0.020', '0.035', '0.015'],
    C10: ['0.80', '0.81', '0.79', '0.80'],
    C15: '0.4',
    C17: '160',
    C18: '2.0',
    C20: ['2', '-1', '3', '0', '1'],
    C21: '640',
    C22: '0.01',
  };
  STEPS.forEach((s) => {
    const d = s.std * 60000 * (0.85 + r() * 0.25);
    S.times[s.id] = { a: t, b: t + d };
    t += d;
    s.ck.forEach((c) => {
      let v;
      if (c.type === 'bool') v = true;
      else if (c.type === 'num') {
        const mid = c.le ? c.hi * 0.4 : (c.lo + c.hi) / 2;
        v = fmt(mid + (r() - 0.5) * (c.hi - c.lo) * 0.16, c.dp);
      } else if (c.mode === 'each')
        v = c.names.map(() => fmt((c.lo + c.hi) / 2 + (r() - 0.5) * (c.hi - c.lo) * 0.3, c.dp));
      else v = c.names.map((n, i) => (i ? fmt(r() * c.max * 0.4, c.dp) : fmt(0, c.dp)));
      if (FILM[c.id]) v = FILM[c.id];
      S.vals[c.id] = { v, t, c: JSON.stringify(v) };
    });
  });
  S.max = STEPS.length - 1;
  S.cur = 0;
}
setInterval(() => {
  const s = STEPS[S.cur];
  if (!s) return;
  const a = document.getElementById('st-t'),
    b = document.getElementById('pg-t');
  if (a) {
    a.textContent = mmss(elapsed(s.id));
    a.classList.toggle('over', elapsed(s.id) > s.std * 60);
  }
  if (b) b.textContent = mmss(total());
}, 1000);
render();
