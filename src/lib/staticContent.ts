import type { ModuleContent } from './types';

export const STATIC_MODULES: ModuleContent[] = [
  {
    id: 1,
    slug: 'overview',
    title: 'Follow the Light',
    icon: 'camera',
    instruction: 'Press Play or drag the slider to watch how light travels from an object onto a camera sensor.',
    slider_label: 'Light Journey',
    explanation: 'A camera never copies objects — it collects light bouncing off them, focuses it through glass, and records it on a sensor.',
    learn_more:
      'Every photo starts with light. Light bounces off a subject, enters the front glass lens elements (which bend the rays together), passes through the adjustable aperture doorway, and lands upside-down on the light-sensitive CMOS sensor. Your camera electronics then flip it upright on your screen!',
    note: 'Notice how the image forms upside-down on the sensor before the camera displays it upright.',
    order_index: 1,
    presets: [
      { id: 101, module_id: 1, label: 'Start (Subject)', step_index: 0, order_index: 1 },
      { id: 102, module_id: 1, label: 'Glass Lens', step_index: 10, order_index: 2 },
      { id: 103, module_id: 1, label: 'Aperture', step_index: 15, order_index: 3 },
      { id: 104, module_id: 1, label: 'Sensor Image', step_index: 24, order_index: 4 },
    ],
    demo: [
      { id: 1, module_id: 1, step_order: 1, caption: 'First, light bounces off the subject.', target_index: 2, highlight: 'mechanism', duration_ms: 1800 },
      { id: 2, module_id: 1, step_order: 2, caption: 'Glass lens elements bend and guide the light inside.', target_index: 10, highlight: 'mechanism', duration_ms: 2000 },
      { id: 3, module_id: 1, step_order: 3, caption: 'Light squeezes through the aperture opening and hits the sensor!', target_index: 24, highlight: 'preview', duration_ms: 2200 },
    ],
  },
  {
    id: 2,
    slug: 'aperture',
    title: 'Aperture (Doorway)',
    icon: 'aperture',
    instruction: 'Slide left for a wide doorway (more light + soft background) or right for a tiny opening.',
    slider_label: 'Aperture (f-stop)',
    explanation: 'Aperture is the adjustable iris inside the lens. A wider opening lets in more light and can make the background softer.',
    learn_more:
      'Think of aperture like a window curtain or doorway for light. Low f-numbers like f/1.4 open the blades super wide so lots of light floods in — great for bright portraits with blurry backgrounds. High numbers like f/11 or f/16 squeeze the blades tight so less light enters and more of the scene stays sharp.',
    note: 'Real background blur also depends on focal length and how close you are to your subject.',
    order_index: 2,
    presets: [
      { id: 201, module_id: 2, label: 'Wide (f/1.4)', step_index: 0, order_index: 1 },
      { id: 202, module_id: 2, label: 'Balanced (f/4)', step_index: 3, order_index: 2 },
      { id: 203, module_id: 2, label: 'Tiny (f/16)', step_index: 7, order_index: 3 },
    ],
    demo: [
      { id: 4, module_id: 2, step_order: 1, caption: 'Wide f/1.4 lets in maximum light and blurs the background.', target_index: 0, highlight: 'mechanism', duration_ms: 2000 },
      { id: 5, module_id: 2, step_order: 2, caption: 'Closing down to f/16 makes the hole tiny and darker.', target_index: 7, highlight: 'preview', duration_ms: 2200 },
    ],
  },
  {
    id: 3,
    slug: 'shutter',
    title: 'Shutter Speed (Time)',
    icon: 'timer',
    instruction: 'Compare shorter vs longer exposure times to see how motion blur changes on a moving ball.',
    slider_label: 'Shutter Speed',
    explanation: 'Shutter speed controls how long the sensor collects light for each frame — just like holding a cup out in the rain.',
    learn_more:
      'A fast shutter like 1/500 s snaps open and shut in an instant, freezing fast-moving action crisp with less light. A slow shutter like 1/30 s stays open longer per frame, collecting more light but smearing fast motion into motion blur.',
    note: 'Try changing the FPS selector below to see why shutter speed cannot exceed one frame duration.',
    order_index: 3,
    presets: [
      { id: 301, module_id: 3, label: 'Slow + Blur (1/30)', step_index: 0, order_index: 1 },
      { id: 302, module_id: 3, label: 'Standard (1/60)', step_index: 1, order_index: 2 },
      { id: 303, module_id: 3, label: 'Fast Freeze (1/500)', step_index: 4, order_index: 3 },
    ],
    demo: [
      { id: 6, module_id: 3, step_order: 1, caption: 'Longer exposure (1/30s) leaves the sensor open longer → motion smear.', target_index: 0, highlight: 'mechanism', duration_ms: 2200 },
      { id: 7, module_id: 3, step_order: 2, caption: 'Fast exposure (1/500s) freezes the ball cleanly.', target_index: 4, highlight: 'preview', duration_ms: 2200 },
    ],
  },
  {
    id: 4,
    slug: 'focus',
    title: 'Focus Distance',
    icon: 'focus',
    instruction: 'Move the focus slider from Near (0.5 m) to Far to guide where the camera looks sharpest.',
    slider_label: 'Focus Distance',
    explanation: 'Focus chooses which distance from the lens looks tack-sharp so filmmakers can guide the audience’s eyes.',
    learn_more:
      'Inside a lens, glass elements physically shift slightly forward or backward to bring light rays from either close-up subjects or distant mountains to a crisp point on the sensor.',
    note: 'Everything closer or farther than the chosen focus plane gradually turns softly out of focus.',
    order_index: 4,
    presets: [
      { id: 401, module_id: 4, label: 'Near Friend', step_index: 1, order_index: 1 },
      { id: 402, module_id: 4, label: 'Midground Tree', step_index: 3, order_index: 2 },
      { id: 403, module_id: 4, label: 'Far Mountains', step_index: 5, order_index: 3 },
    ],
    demo: [
      { id: 8, module_id: 4, step_order: 1, caption: 'Near focus keeps our friend sharp while the background blurs.', target_index: 1, highlight: 'preview', duration_ms: 2100 },
      { id: 9, module_id: 4, step_order: 2, caption: 'Sliding far moves the lens group to make distant hills sharp.', target_index: 5, highlight: 'mechanism', duration_ms: 2200 },
    ],
  },
  {
    id: 5,
    slug: 'focal',
    title: 'Focal Length & Zoom',
    icon: 'zoom',
    instruction: 'Slide from 18 mm (Wide) to 135 mm (Tight) without moving the camera position.',
    slider_label: 'Focal Length',
    explanation: 'Focal length controls how wide or zoomed-in the view looks — wide views show context, tight views spotlight emotion.',
    learn_more:
      'Do not confuse Focus with Focal Length! Focus picks what is sharp; focal length (measured in mm) picks how narrow or wide the camera’s field of view cone is without walking closer.',
    note: 'Notice the camera tripod stays in the exact same spot.',
    order_index: 5,
    presets: [
      { id: 501, module_id: 5, label: 'Wide Room (18 mm)', step_index: 0, order_index: 1 },
      { id: 502, module_id: 5, label: 'Natural (50 mm)', step_index: 3, order_index: 2 },
      { id: 503, module_id: 5, label: 'Tight Close-Up (135 mm)', step_index: 5, order_index: 3 },
    ],
    demo: [
      { id: 10, module_id: 5, step_order: 1, caption: '18 mm captures a wide view of the whole environment.', target_index: 0, highlight: 'preview', duration_ms: 2000 },
      { id: 11, module_id: 5, step_order: 2, caption: '135 mm narrows the cone to frame our character up close.', target_index: 5, highlight: 'preview', duration_ms: 2200 },
    ],
  },
  {
    id: 6,
    slug: 'sensor',
    title: 'Sensor & Bayer Color',
    icon: 'grid',
    instruction: 'Step through how millions of tiny photosites and RGGB color filters build a full-color digital photo.',
    slider_label: 'Sensor Processing Stage',
    explanation: 'Digital sensors contain light-sensitive photosites topped with tiny red, green, and blue filters (Bayer pattern).',
    learn_more:
      'Each tiny photosite only measures light intensity through one color filter (Red, Green, or Blue in a 2×2 RGGB Bayer tile). Camera software then looks at neighboring photosites to estimate rich full color at every output pixel!',
    note: 'RGGB is one common pattern; twice as many green filters match how sensitive human eyes are to green.',
    order_index: 6,
    presets: [
      { id: 601, module_id: 6, label: 'Raw Light', step_index: 0, order_index: 1 },
      { id: 602, module_id: 6, label: 'RGGB Filters', step_index: 1, order_index: 2 },
      { id: 603, module_id: 6, label: 'Neighbor Window', step_index: 3, order_index: 3 },
      { id: 604, module_id: 6, label: 'Final Color', step_index: 5, order_index: 4 },
    ],
    demo: [
      { id: 12, module_id: 6, step_order: 1, caption: 'Light hits tiny photosites covered by Red, Green, and Blue filters.', target_index: 1, highlight: 'mechanism', duration_ms: 2000 },
      { id: 13, module_id: 6, step_order: 2, caption: 'Checking neighboring pixels resolves into a full-color digital image!', target_index: 5, highlight: 'preview', duration_ms: 2200 },
    ],
  },
];
