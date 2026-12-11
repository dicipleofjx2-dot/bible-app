import React from 'react';
import { Composition } from 'remotion';
import { Intro, type DayProps } from './Intro';
import { Outro } from './Outro';
import { Genesis5 } from './genesis5/Genesis5';
import { TOTAL as G5_TOTAL } from './genesis5/data';
import { Flood } from './flood/Flood';
import { TOTAL as FLOOD_TOTAL } from './flood/data';
import { Relay } from './relay/Relay';
import { Flood3D } from './flood3d/Flood3D';
import { FloodArt } from './floodArt/FloodArt';
import { FloodAI } from './floodArt/FloodAI';
import { AIFaith, AIFAITH_TOTAL } from './aifaith/AIFaith';
import { G5_SCENES } from './genesis5/aiScenes';
import { TOTAL as RELAY_TOTAL, W as RELAY_W, H as RELAY_H } from './relay/data';
import { todayDay } from './schedule';
import { FPS, HEIGHT, WIDTH } from './theme';

// Studio 에서는 오늘(서울) 일차가 기본값. 렌더 스크립트는 일차를 직접 넘긴다.
const defaultProps: DayProps = { day: todayDay() };

const Genesis5AI: React.FC = () => <Genesis5 backdrop={G5_SCENES} />;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Intro" component={Intro} durationInFrames={5 * FPS} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={defaultProps} />
    <Composition id="Outro" component={Outro} durationInFrames={6 * FPS} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={defaultProps} />
    <Composition id="Genesis5" component={Genesis5} durationInFrames={G5_TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Genesis5AI" component={Genesis5AI} durationInFrames={G5_TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Flood" component={Flood} durationInFrames={FLOOD_TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Relay" component={Relay} durationInFrames={RELAY_TOTAL} fps={FPS} width={RELAY_W} height={RELAY_H} />
    <Composition id="Flood3D" component={Flood3D} durationInFrames={FLOOD_TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="FloodArt" component={FloodArt} durationInFrames={FLOOD_TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="FloodAI" component={FloodAI} durationInFrames={FLOOD_TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="AIFaith" component={AIFaith} durationInFrames={AIFAITH_TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
