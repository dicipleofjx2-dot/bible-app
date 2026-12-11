// 노아 홍수 370일 — AI 장면판. 명화판과 같은 틀에 Gemini 로 만든 장면을 얹는다.
import React from 'react';
import { Gallery } from './FloodArt';
import { AI_SCENES } from './aiScenes';

export const FloodAI: React.FC = () => <Gallery scenes={AI_SCENES} dir="ai" licence="" />;
