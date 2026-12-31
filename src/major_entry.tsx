import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { MajorShot } from './MajorShot';

const MajorRoot: React.FC = () => (
  <Composition id="MajorShot" component={MajorShot} durationInFrames={135} fps={30} width={1080} height={1920} />
);

registerRoot(MajorRoot);
