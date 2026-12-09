import React from 'react';
import { Composition } from 'remotion';
import { StyleShowcase, styleShowcaseSchema } from './compositions/StyleShowcase';
import { StoryDialogueDemo } from './compositions/StoryDialogueDemo';
import { StoryKopiMelek } from './compositions/StoryKopiMelek';
import { HALO_BRO_TOTAL_FRAMES, StoryHaloBro } from './compositions/StoryHaloBro';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Story-HaloBro"
        component={StoryHaloBro}
        durationInFrames={HALO_BRO_TOTAL_FRAMES}
        fps={24}
        width={720}
        height={1280}
      />
      <Composition
        id="Story-KopiMelek"
        component={StoryKopiMelek}
        durationInFrames={432}
        fps={24}
        width={720}
        height={1280}
      />
      <Composition
        id="Story-DialogueDemo"
        component={StoryDialogueDemo}
        durationInFrames={540}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Showcase-CleanClay"
        component={StyleShowcase}
        schema={styleShowcaseSchema}
        defaultProps={{ styleId: 'clean-clay', showSafeZone: false }}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Showcase-DarkGlass"
        component={StyleShowcase}
        schema={styleShowcaseSchema}
        defaultProps={{ styleId: 'dark-glass', showSafeZone: false }}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Showcase-Isometric"
        component={StyleShowcase}
        schema={styleShowcaseSchema}
        defaultProps={{ styleId: 'isometric-diorama', showSafeZone: false }}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
