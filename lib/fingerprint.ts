/**
 * Client-side Device Fingerprinting
 * Collects canvas, WebGL, audio, and screen attributes to generate
 * a unique-ish device identifier. Sent with streak verification requests
 * and hashed server-side (SHA-256) before storage.
 *
 * NOTE: This is NOT a tracking tool — it's an anti-abuse measure to prevent
 * multi-account exploitation from the same device within a 24h window.
 */

interface FingerprintComponents {
  canvas: string;
  webgl: string;
  screen: string;
  timezone: string;
  languages: string;
  platform: string;
  hardwareConcurrency: number;
  deviceMemory: number | null;
}

/**
 * Generate a canvas fingerprint by rendering text + shapes
 * and reading back the pixel data as a data URL.
 */
function getCanvasFingerprint(): string {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 50;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'no-canvas';

    // Text rendering (varies by font engine, GPU, OS)
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillStyle = '#f60';
    ctx.fillRect(80, 3, 45, 20);
    ctx.fillStyle = '#069';
    ctx.fillText('Loyal.ai fp', 2, 4);
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.fillText('Loyal.ai fp', 4, 6);

    // Shape rendering
    ctx.beginPath();
    ctx.arc(100, 25, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#f0f';
    ctx.fill();

    return canvas.toDataURL();
  } catch {
    return 'canvas-error';
  }
}

/**
 * Get WebGL renderer & vendor strings (GPU fingerprint)
 */
function getWebGLFingerprint(): string {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl || !(gl instanceof WebGLRenderingContext)) return 'no-webgl';

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debugInfo) return 'no-debug-info';

    const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) as string;
    const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) as string;

    return `${vendor}~${renderer}`;
  } catch {
    return 'webgl-error';
  }
}

/**
 * Screen geometry fingerprint
 */
function getScreenFingerprint(): string {
  const s = window.screen;
  return [
    s.width,
    s.height,
    s.colorDepth,
    s.pixelDepth,
    window.devicePixelRatio || 1,
  ].join('x');
}

/**
 * Collect all fingerprint components into a single deterministic string.
 */
function collectComponents(): FingerprintComponents {
  return {
    canvas: getCanvasFingerprint(),
    webgl: getWebGLFingerprint(),
    screen: getScreenFingerprint(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    languages: navigator.languages?.join(',') || navigator.language || '',
    platform: navigator.platform || '',
    hardwareConcurrency: navigator.hardwareConcurrency || 0,
    deviceMemory: (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? null,
  };
}

/**
 * Generate the device fingerprint string.
 * This is sent to the server, which then SHA-256 hashes it before storage.
 *
 * @returns A deterministic string representing this device's identity.
 */
export function generateDeviceFingerprint(): string {
  const components = collectComponents();

  // Concatenate all components into a single string
  return [
    components.canvas,
    components.webgl,
    components.screen,
    components.timezone,
    components.languages,
    components.platform,
    components.hardwareConcurrency,
    components.deviceMemory ?? 'null',
  ].join('|__|');
}

/**
 * Get a cached fingerprint (computed once per session).
 */
let cachedFingerprint: string | null = null;

export function getDeviceFingerprint(): string {
  if (!cachedFingerprint) {
    cachedFingerprint = generateDeviceFingerprint();
  }
  return cachedFingerprint;
}
