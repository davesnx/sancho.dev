// Runs Midnight Dimsum (wasm, crates/midnight-dimsum-js) off the main thread.
// Message in: { id, width, height, pixels: Uint8Array (RGBA8), bg, text, redFilter }.
// Message out: the same pixels, dimmed in place, with what the algorithm saw.
import init, { Engine } from "./midnight_dimsum_js.js";

const ready = init();
let engine;

self.onmessage = async ({ data }) => {
  const { id, width, height, pixels, bg, text, redFilter } = data;
  try {
    await ready;
    engine ??= new Engine();
    engine.setPage(bg, text);
    engine.setRedFilter(redFilter);
    const t0 = performance.now();
    const i = engine.process(width, height, pixels, "textInvert");
    const ms = performance.now() - t0;
    const info = { textZone: i.textZone, lightShare: i.lightShare, level: i.level, gain: i.gain };
    i.free();
    self.postMessage({ id, width, height, pixels, info, ms }, [pixels.buffer]);
  } catch (e) {
    self.postMessage({ id, error: String(e) });
  }
};
