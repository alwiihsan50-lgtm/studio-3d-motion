import { Config } from '@remotion/cli/config';

// Optimal & 100% stabil di headless Linux (Intel i5-12400 + UHD 730, 15 GiB RAM):
Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer('swangle');
Config.setConcurrency(2);
