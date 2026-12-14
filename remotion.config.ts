import { Config } from "@remotion/cli/config";

/**
 * ORBIT render configuration.
 *
 * - PNG frames: JPEG intermediates would band the deep-navy gradients.
 * - ANGLE (Metal) GL backend: required for Three.js scenes to render
 *   deterministically in headless Chrome on Apple Silicon.
 * - Frames are authored at 1920x1080. `--scale=2` renders true 4K (3840x2160).
 */
Config.setVideoImageFormat("png");
Config.setStillImageFormat("png");
Config.setChromiumOpenGlRenderer("angle");
Config.setOverwriteOutput(true);
Config.setConcurrency(4);
Config.setDelayRenderTimeoutInMilliseconds(120_000);
