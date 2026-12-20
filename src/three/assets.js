/**
 * GLB asset manifest.
 *
 * Every 3D element is built procedurally, so the site runs with zero external
 * files. To swap in a production model, export it as .glb, compress it with
 *   npx gltf-transform optimize in.glb out.glb --compress draco   (or meshopt)
 * drop it into /public/models and set the path below, e.g.
 *   stage: './models/stage.glb'
 * <ModelSlot> loads it with Draco + Meshopt decoders and falls back to the
 * procedural mesh if the file is missing or fails to load.
 */
export const ASSETS = {
  stage: null,
  djBooth: null,
  arch: null,
}

// Where the Draco decoder lives. Copy node_modules/three/examples/jsm/libs/draco/
// to /public/draco/ to self-host it, or leave as-is to use the default CDN.
export const DRACO_PATH = null
