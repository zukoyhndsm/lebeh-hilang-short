import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { LebahShort, LEB_FRAMES } from "./videos/lebeh-hilang/Short";

export const RemotionRoot: React.FC = () => (
  <>
    {/* look benchmark: the proven bridge short (templates/bridge/) */}
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    {/* Floyd's bee VO: 26 beats, 2029 frames (67.63 s). World/characters are still the template town. */}
    <Composition id="LebahShort" component={LebahShort} durationInFrames={LEB_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
