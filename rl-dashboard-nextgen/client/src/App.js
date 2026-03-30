import React, { useEffect, useRef, useState } from 'react';
import { createGlobalStyle } from 'styled-components';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import CyberneticGridShader from './components/ui/cybernetic-grid-shader';
import { ShaderAnimation } from './components/ui/shader-lines';

const GlobalStyle = createGlobalStyle`
  :root {
    --bg: #0d0e15;
    --surface: #12131b;
    --surface-strong: #181922;
    --surface-top: #242530;
    --text: #f4f2fe;
    --muted: #abaab4;
    --outline: rgba(129, 236, 255, 0.12);
    --outline-soft: rgba(255, 255, 255, 0.06);
    --primary: #81ecff;
    --primary-deep: #00d4ec;
    --secondary: #ac8aff;
    --tertiary: #a4ffb9;
    --warning: #ffd166;
    --danger: #ff716c;
    --glow: 0 0 30px rgba(0, 212, 236, 0.12);
  }

  * {
    box-sizing: border-box;
  }

  html {
    scroll-behavior: smooth;
  }

  body {
    margin: 0;
    min-height: 100vh;
    font-family: 'Inter', system-ui, sans-serif;
    color: var(--text);
    background:
      radial-gradient(circle at top left, rgba(129, 236, 255, 0.08), transparent 26%),
      radial-gradient(circle at top right, rgba(172, 138, 255, 0.1), transparent 24%),
      linear-gradient(180deg, #0d0e15 0%, #090a10 100%);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  body::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(71, 71, 80, 0.08) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(71, 71, 80, 0.08) 1px, transparent 1px);
    background-size: 32px 32px;
    pointer-events: none;
    opacity: 0.45;
  }

  body::after {
    content: '';
    position: fixed;
    inset: 0;
    background: linear-gradient(to bottom, transparent 50%, rgba(255, 255, 255, 0.015) 50%);
    background-size: 100% 4px;
    pointer-events: none;
    opacity: 0.35;
  }

  #root {
    position: relative;
    z-index: 1;
    isolation: isolate;
  }

  .material-symbols-outlined {
    font-family: 'Material Symbols Outlined';
    font-weight: normal;
    font-style: normal;
    font-size: 1.2rem;
    line-height: 1;
    letter-spacing: normal;
    text-transform: none;
    display: inline-block;
    white-space: nowrap;
    word-wrap: normal;
    direction: ltr;
    -webkit-font-smoothing: antialiased;
  }

  .app-shell {
    min-height: 100vh;
    position: relative;
    z-index: 1;
  }

  .shader-container canvas {
    display: block;
    width: 100% !important;
    height: 100% !important;
  }

  .shader-lines-container {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  .shader-lines-container canvas {
    display: block;
    width: 100% !important;
    height: 100% !important;
  }

  .intro-screen {
    position: fixed;
    inset: 0;
    z-index: 120;
    display: grid;
    place-items: center;
    padding: 1.5rem;
    overflow: hidden;
    background:
      radial-gradient(circle at top, rgba(0, 212, 236, 0.14), transparent 34%),
      radial-gradient(circle at bottom right, rgba(172, 138, 255, 0.18), transparent 28%),
      rgba(6, 8, 12, 0.82);
    backdrop-filter: blur(20px);
  }

  .intro-screen[data-phase='shader'] {
    background:
      radial-gradient(circle at center, rgba(0, 212, 236, 0.08), transparent 42%),
      rgba(3, 5, 10, 0.92);
  }

  .intro-screen::after {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(180deg, rgba(4, 6, 10, 0.08) 0%, rgba(4, 6, 10, 0.72) 100%),
      radial-gradient(circle at center, transparent 0%, rgba(4, 6, 10, 0.4) 74%);
    pointer-events: none;
  }

  .intro-shader-copy {
    position: relative;
    z-index: 2;
    display: grid;
    gap: 0.9rem;
    justify-items: center;
    text-align: center;
  }

  .intro-loader-ring {
    width: 4.4rem;
    height: 4.4rem;
    border-radius: 50%;
    border: 2px solid rgba(129, 236, 255, 0.16);
    border-top-color: rgba(129, 236, 255, 0.9);
    border-right-color: rgba(172, 138, 255, 0.72);
    box-shadow: 0 0 28px rgba(129, 236, 255, 0.18);
    animation: spin 1.15s linear infinite;
  }

  .intro-loader-label {
    font-family: 'Orbitron', 'Space Grotesk', sans-serif;
    font-size: 1rem;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: #f8fcff;
  }

  .intro-loader-subcopy {
    color: var(--muted);
    font-size: 0.78rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .intro-panel {
    position: relative;
    z-index: 2;
    width: min(100%, 64rem);
    padding: 2rem;
    border-radius: 2rem;
    border: 1px solid rgba(129, 236, 255, 0.16);
    background:
      linear-gradient(180deg, rgba(13, 14, 21, 0.84) 0%, rgba(9, 10, 16, 0.92) 100%);
    box-shadow:
      0 32px 80px rgba(0, 0, 0, 0.45),
      0 0 50px rgba(0, 212, 236, 0.1);
    overflow: hidden;
    animation: introFloat 1s ease;
  }

  .intro-panel::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(120deg, rgba(129, 236, 255, 0.12), transparent 32%),
      linear-gradient(300deg, rgba(172, 138, 255, 0.1), transparent 38%);
    pointer-events: none;
  }

  .intro-content {
    position: relative;
    z-index: 1;
    display: grid;
    gap: 1.5rem;
  }

  .intro-badge-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .intro-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.72rem 1rem;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(255, 255, 255, 0.04);
    color: var(--muted);
    font-size: 0.76rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .intro-chip strong {
    color: var(--text);
    font-family: 'Orbitron', sans-serif;
    letter-spacing: 0.08em;
  }

  .intro-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(18rem, 0.7fr);
    gap: 1.5rem;
    align-items: end;
  }

  .intro-copy-block {
    display: grid;
    gap: 1rem;
  }

  .intro-eyebrow {
    font-size: 0.72rem;
    letter-spacing: 0.34em;
    text-transform: uppercase;
    color: var(--primary);
  }

  .intro-title {
    margin: 0;
    font-family: 'Orbitron', 'Space Grotesk', sans-serif;
    font-size: clamp(2.6rem, 6vw, 5rem);
    line-height: 0.92;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #f8fcff;
    text-shadow: 0 0 28px rgba(129, 236, 255, 0.22);
  }

  .intro-copy {
    max-width: 42rem;
    margin: 0;
    color: #c0c8d4;
    font-size: 1rem;
    line-height: 1.8;
  }

  .intro-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.9rem;
    align-items: center;
  }

  .intro-primary,
  .intro-secondary {
    appearance: none;
    border: none;
    cursor: pointer;
    transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease, background 180ms ease;
  }

  .intro-primary {
    display: inline-flex;
    align-items: center;
    gap: 0.7rem;
    padding: 1rem 1.35rem;
    border-radius: 1.05rem;
    font-family: 'Orbitron', sans-serif;
    font-size: 0.9rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #08111b;
    background: linear-gradient(135deg, #81ecff 0%, #a4ffb9 100%);
    box-shadow: 0 0 34px rgba(129, 236, 255, 0.24);
  }

  .intro-primary:hover,
  .intro-secondary:hover {
    transform: translateY(-1px);
  }

  .intro-secondary {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.95rem 1.2rem;
    border-radius: 1.05rem;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: var(--text);
    font-size: 0.84rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .intro-meta {
    color: var(--muted);
    font-size: 0.76rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .intro-sidecard {
    display: grid;
    gap: 0.85rem;
    padding: 1.3rem;
    border-radius: 1.4rem;
    border: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.03);
    backdrop-filter: blur(14px);
  }

  .intro-sidecard-label {
    color: var(--muted);
    font-size: 0.68rem;
    letter-spacing: 0.24em;
    text-transform: uppercase;
  }

  .intro-sidecard-value {
    color: var(--text);
    font-family: 'Orbitron', sans-serif;
    font-size: 1.4rem;
    letter-spacing: 0.08em;
  }

  .intro-stat-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.8rem;
  }

  .intro-stat {
    padding: 0.9rem;
    border-radius: 1rem;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.06);
  }

  .intro-stat-label {
    color: var(--muted);
    font-size: 0.64rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
  }

  .intro-stat-value {
    margin-top: 0.45rem;
    color: var(--text);
    font-family: 'Orbitron', sans-serif;
    font-size: 0.92rem;
    letter-spacing: 0.08em;
  }

  .topbar {
    position: sticky;
    top: 0;
    z-index: 40;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.5rem;
    background: rgba(13, 14, 21, 0.82);
    backdrop-filter: blur(18px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    box-shadow: var(--glow);
  }

  .brand-block {
    display: flex;
    align-items: center;
    gap: 1rem;
    min-width: 0;
  }

  .brand-mark {
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 0.9rem;
    display: grid;
    place-items: center;
    color: var(--primary);
    background: linear-gradient(135deg, rgba(129, 236, 255, 0.16), rgba(129, 236, 255, 0.03));
    border: 1px solid rgba(129, 236, 255, 0.18);
    box-shadow: 0 0 24px rgba(129, 236, 255, 0.12);
  }

  .brand-title {
    font-family: 'Orbitron', 'Space Grotesk', sans-serif;
    font-weight: 900;
    font-size: 1.2rem;
    letter-spacing: 0.22em;
    color: var(--primary);
    text-shadow: 0 0 18px rgba(129, 236, 255, 0.36);
  }

  .brand-subtitle {
    margin-top: 0.2rem;
    font-size: 0.72rem;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .topbar-cluster,
  .topbar-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .status-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.7rem 1rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.07);
    font-size: 0.78rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .status-chip strong {
    color: var(--text);
    font-family: 'Orbitron', sans-serif;
    font-size: 0.84rem;
    letter-spacing: 0.08em;
  }

  .status-chip[data-tone='live'] {
    color: var(--tertiary);
    border-color: rgba(164, 255, 185, 0.22);
    box-shadow: 0 0 24px rgba(164, 255, 185, 0.08);
  }

  .status-chip[data-tone='stale'] {
    color: var(--warning);
    border-color: rgba(255, 209, 102, 0.18);
  }

  .status-chip[data-tone='offline'] {
    color: var(--danger);
    border-color: rgba(255, 113, 108, 0.2);
  }

  .live-ping {
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 50%;
    background: currentColor;
    box-shadow: 0 0 0 0 currentColor;
    animation: pulse 2s infinite;
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(220px, 15vw) minmax(0, 1fr) minmax(250px, 18vw);
    min-height: calc(100vh - 84px);
  }

  .rail {
    padding: 1.35rem;
    background: rgba(13, 14, 21, 0.62);
    backdrop-filter: blur(18px);
  }

  .rail-left {
    border-right: 1px solid rgba(255, 255, 255, 0.05);
  }

  .rail-right {
    border-left: 1px solid rgba(255, 255, 255, 0.05);
  }

  .unit-card,
  .panel,
  .metric-card,
  .sensor-card,
  .vehicle-panel,
  .log-panel {
    background: linear-gradient(180deg, rgba(24, 25, 34, 0.92), rgba(18, 19, 27, 0.92));
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 1rem;
    box-shadow: var(--glow);
  }

  .unit-card {
    display: flex;
    align-items: center;
    gap: 0.95rem;
    padding: 1rem;
    margin-bottom: 1rem;
  }

  .unit-icon {
    width: 3rem;
    height: 3rem;
    border-radius: 0.9rem;
    display: grid;
    place-items: center;
    background: linear-gradient(135deg, rgba(129, 236, 255, 0.16), rgba(129, 236, 255, 0.05));
    color: var(--primary);
  }

  .unit-title {
    font-family: 'Orbitron', sans-serif;
    font-size: 0.88rem;
    letter-spacing: 0.12em;
    color: var(--primary);
  }

  .unit-copy {
    font-size: 0.65rem;
    letter-spacing: 0.22em;
    color: var(--muted);
    margin-top: 0.25rem;
    text-transform: uppercase;
  }

  .metric-stack {
    display: grid;
    gap: 0.8rem;
  }

  .metric-card {
    position: relative;
    overflow: hidden;
    padding: 1rem;
    border-left: 2px solid var(--tone);
    transition: transform 180ms ease, border-color 180ms ease, background 180ms ease;
  }

  .metric-card:hover {
    transform: translateY(-2px);
    background: linear-gradient(180deg, rgba(30, 31, 41, 0.96), rgba(18, 19, 27, 0.95));
  }

  .metric-card::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.06), transparent);
    transform: translateX(-120%);
    animation: sweep 4.5s linear infinite;
    pointer-events: none;
  }

  .metric-top,
  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 0.9rem;
  }

  .metric-icon {
    color: var(--tone);
  }

  .metric-delta {
    font-size: 0.64rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--delta);
  }

  .metric-label,
  .panel-kicker {
    font-size: 0.64rem;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .metric-value {
    margin-top: 0.5rem;
    font-family: 'Orbitron', sans-serif;
    font-size: 1.75rem;
    line-height: 1;
    color: var(--text);
  }

  .sparkbars {
    display: flex;
    align-items: end;
    gap: 0.18rem;
    height: 1.8rem;
  }

  .sparkbars span {
    width: 0.24rem;
    border-radius: 999px 999px 0 0;
    background: color-mix(in srgb, var(--tone) 88%, white 12%);
    box-shadow: 0 0 12px color-mix(in srgb, var(--tone) 36%, transparent);
    animation: rise 1.8s ease-in-out infinite;
  }

  .sparkbars span:nth-child(2) {
    animation-delay: 140ms;
  }

  .sparkbars span:nth-child(3) {
    animation-delay: 280ms;
  }

  .sparkbars span:nth-child(4) {
    animation-delay: 420ms;
  }

  .main-panel {
    padding: 1.1rem 1.2rem 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .feed-section {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .aurora-shell {
    padding: 2px;
    border-radius: 1.35rem;
    width: min(100%, 54rem);
    margin: 0 auto;
    background: linear-gradient(120deg, rgba(129, 236, 255, 0.95), rgba(172, 138, 255, 0.85), rgba(164, 255, 185, 0.9), rgba(129, 236, 255, 0.95));
    background-size: 240% 240%;
    animation: aurora 9s ease infinite;
    box-shadow: 0 0 36px rgba(0, 212, 236, 0.18);
  }

  .feed-frame {
    position: relative;
    border-radius: 1.2rem;
    overflow: hidden;
    padding: 0.95rem;
    background:
      radial-gradient(circle at top center, rgba(129, 236, 255, 0.1), transparent 22%),
      radial-gradient(circle at center, rgba(129, 236, 255, 0.12), transparent 38%),
      linear-gradient(180deg, #06070c 0%, #11131b 100%);
  }

  .feed-stage {
    position: relative;
    width: 100%;
    padding-top: 3.7rem;
    display: flex;
    justify-content: center;
    align-items: flex-start;
  }

  .feed-viewport {
    position: relative;
    width: 100%;
    max-width: min(100%, 52rem);
    aspect-ratio: var(--feed-aspect-ratio, 5 / 4);
    border-radius: 1rem;
    overflow: hidden;
    background:
      linear-gradient(90deg, rgba(2, 4, 8, 0.9) 0%, rgba(2, 4, 8, 0.7) 8%, rgba(2, 4, 8, 0.22) 18%, rgba(2, 4, 8, 0.22) 82%, rgba(2, 4, 8, 0.7) 92%, rgba(2, 4, 8, 0.9) 100%),
      linear-gradient(180deg, #030409 0%, #0d0f16 100%);
    border: 1px solid rgba(141, 174, 255, 0.22);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.04),
      0 24px 48px rgba(0, 0, 0, 0.26);
  }

  .feed-viewport::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    border: 1px solid rgba(255, 255, 255, 0.05);
    pointer-events: none;
    z-index: 4;
  }

  .feed-image {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center center;
    display: block;
    filter: saturate(1.05) contrast(1.05);
    transition: transform 10s ease, opacity 120ms linear;
    background: #04060b;
  }

  .feed-frame:hover .feed-image {
    transform: scale(1.012);
  }

  .feed-overlay {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(180deg, rgba(4, 6, 10, 0.06), transparent 18%, transparent 82%, rgba(4, 6, 10, 0.38)),
      radial-gradient(circle at top right, rgba(172, 138, 255, 0.12), transparent 24%);
    pointer-events: none;
    z-index: 2;
  }

  .feed-hud {
    position: absolute;
    top: 0.8rem;
    left: 1rem;
    right: 1rem;
    z-index: 5;
  }

  .hud-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .hud-cluster {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    flex-wrap: wrap;
  }

  .hud-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.72rem 1rem;
    border-radius: 1.2rem;
    background: rgba(10, 11, 16, 0.84);
    border: 1px solid rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(18px);
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.68rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    box-shadow:
      0 14px 30px rgba(0, 0, 0, 0.22),
      inset 0 1px 0 rgba(255, 255, 255, 0.04);
  }

  .hud-pill strong {
    font-family: 'Orbitron', sans-serif;
    letter-spacing: 0.08em;
    font-size: 0.86rem;
  }

  .hud-pill[data-tone='primary'] {
    color: var(--primary);
  }

  .hud-pill[data-tone='secondary'] {
    color: var(--secondary);
  }

  .hud-pill[data-tone='tertiary'] {
    color: var(--tertiary);
  }

  .hud-pill[data-tone='live'] {
    color: var(--tertiary);
    border-color: rgba(164, 255, 185, 0.18);
  }

  .hud-pill[data-tone='cyan'] {
    color: var(--primary-deep);
    border-color: rgba(0, 212, 236, 0.18);
  }

  .feed-center-reticle {
    position: absolute;
    inset: 50% auto auto 50%;
    width: 11rem;
    height: 11rem;
    transform: translate(-50%, -50%);
    border: 1px solid rgba(129, 236, 255, 0.12);
    border-radius: 50%;
    box-shadow: inset 0 0 24px rgba(129, 236, 255, 0.04);
    pointer-events: none;
    z-index: 3;
  }

  .feed-center-reticle::before,
  .feed-center-reticle::after {
    content: '';
    position: absolute;
    background: rgba(129, 236, 255, 0.18);
  }

  .feed-center-reticle::before {
    width: 1px;
    height: 130%;
    left: 50%;
    top: -15%;
    transform: translateX(-50%);
  }

  .feed-center-reticle::after {
    height: 1px;
    width: 130%;
    top: 50%;
    left: -15%;
    transform: translateY(-50%);
  }

  .feed-placeholder {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.9rem;
    padding: 2rem;
    text-align: center;
    color: var(--muted);
    z-index: 3;
  }

  .feed-placeholder strong {
    color: var(--text);
    font-family: 'Orbitron', sans-serif;
    letter-spacing: 0.1em;
  }

  .placeholder-copy {
    max-width: 28rem;
    line-height: 1.7;
    font-size: 0.92rem;
  }

  .placeholder-command {
    padding: 0.8rem 1rem;
    border-radius: 0.9rem;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.8rem;
    color: var(--primary);
    word-break: break-all;
  }

  .pill-strip,
  .feed-meta-grid,
  .telemetry-grid {
    display: grid;
    gap: 0.8rem;
  }

  .pill-strip {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }

  .info-pill,
  .feed-meta-card,
  .telemetry-card {
    padding: 0.85rem 1rem;
    border-radius: 1rem;
    background: rgba(18, 19, 27, 0.92);
    border: 1px solid rgba(255, 255, 255, 0.06);
    backdrop-filter: blur(16px);
  }

  .info-pill {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-height: 3.5rem;
  }

  .info-pill .material-symbols-outlined {
    color: var(--tone);
  }

  .info-pill-label {
    font-size: 0.62rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .info-pill-value {
    margin-top: 0.22rem;
    font-family: 'Orbitron', sans-serif;
    font-size: 0.82rem;
    color: var(--text);
  }

  .chart-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
  }

  .panel {
    padding: 1.1rem 1.1rem 0.9rem;
    min-height: 18rem;
  }

  .panel-title {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.82rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--text);
  }

  .panel-icon {
    color: var(--tone);
  }

  .panel-subtitle {
    font-size: 0.74rem;
    color: var(--muted);
  }

  .chart-frame {
    height: 15rem;
  }

  .panel-empty {
    height: 15rem;
    display: grid;
    place-items: center;
    color: var(--muted);
    text-align: center;
    line-height: 1.7;
    padding: 1rem;
    font-size: 0.92rem;
  }

  .feed-meta-grid {
    grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  }

  .feed-meta-card {
    min-height: 5rem;
  }

  .feed-meta-label {
    font-size: 0.64rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .feed-meta-value {
    margin-top: 0.45rem;
    font-family: 'Orbitron', sans-serif;
    font-size: 1rem;
    color: var(--text);
  }

  .section-title {
    margin: 0 0 0.95rem;
    font-size: 0.68rem;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .sensor-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.8rem;
  }

  .sensor-card {
    padding: 0.95rem 0.8rem;
    text-align: center;
  }

  .sensor-ring {
    position: relative;
    width: 4.5rem;
    height: 4.5rem;
    margin: 0 auto 0.7rem;
  }

  .sensor-ring svg {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  .sensor-ring-value {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-family: 'Orbitron', sans-serif;
    font-size: 0.72rem;
    color: var(--text);
  }

  .sensor-label {
    font-size: 0.62rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .sensor-status {
    margin-top: 0.3rem;
    font-size: 0.64rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--tone);
  }

  .vehicle-panel {
    padding: 1rem;
    position: relative;
    overflow: hidden;
  }

  .vehicle-shell {
    min-height: 24rem;
    position: relative;
    display: grid;
    place-items: center;
    border-radius: 1rem;
    background:
      radial-gradient(circle at center, rgba(129, 236, 255, 0.12), transparent 42%),
      linear-gradient(180deg, rgba(255, 255, 255, 0.02), transparent);
  }

  .vehicle-ghost {
    width: 9rem;
    height: 18rem;
    border-radius: 2rem;
    border: 3px solid rgba(129, 236, 255, 0.2);
    position: relative;
    background: linear-gradient(180deg, rgba(129, 236, 255, 0.08), rgba(172, 138, 255, 0.03));
    box-shadow: inset 0 0 36px rgba(129, 236, 255, 0.05);
  }

  .vehicle-core {
    position: absolute;
    inset: 1rem;
    border-radius: 1.2rem;
    border: 1px solid rgba(129, 236, 255, 0.16);
  }

  .vehicle-scan {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    height: 0.28rem;
    border-radius: 999px;
  }

  .vehicle-scan.front {
    top: -0.45rem;
  }

  .vehicle-scan.rear {
    bottom: -0.45rem;
    background: rgba(255, 113, 108, 0.72);
    box-shadow: 0 0 20px rgba(255, 113, 108, 0.18);
    opacity: 0.8;
  }

  .vehicle-lane {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    width: 70%;
    height: 2px;
    background: rgba(172, 138, 255, 0.18);
  }

  .vehicle-lane.top {
    top: 28%;
  }

  .vehicle-lane.bottom {
    bottom: 28%;
  }

  .vehicle-radar {
    position: absolute;
    top: -3rem;
    left: 50%;
    transform: translateX(-50%);
    display: grid;
    gap: 0.35rem;
    justify-items: center;
  }

  .vehicle-radar span {
    display: block;
    height: 0.22rem;
    border-radius: 999px;
    background: rgba(129, 236, 255, 0.26);
  }

  .vehicle-radar span:nth-child(1) {
    width: 5rem;
  }

  .vehicle-radar span:nth-child(2) {
    width: 3.8rem;
  }

  .vehicle-radar span:nth-child(3) {
    width: 2.6rem;
  }

  .telemetry-grid {
    position: absolute;
    left: 1rem;
    right: 1rem;
    bottom: 1rem;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .telemetry-card-label {
    font-size: 0.58rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .telemetry-card-value {
    margin-top: 0.35rem;
    font-family: 'Orbitron', sans-serif;
    font-size: 0.9rem;
    color: var(--text);
  }

  .log-panel {
    padding: 1rem;
  }

  .log-list {
    display: grid;
    gap: 0.7rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.72rem;
  }

  .log-row {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.65rem;
    align-items: start;
    padding-bottom: 0.55rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  }

  .log-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .log-tag {
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--tone);
  }

  .log-copy {
    color: #a9afbc;
    line-height: 1.6;
  }

  .mobile-dock {
    display: none;
  }

  @keyframes pulse {
    0%, 100% { box-shadow: 0 0 0 0 currentColor; }
    50% { box-shadow: 0 0 0 8px transparent; }
  }

  @keyframes aurora {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes sweep {
    0% { transform: translateX(-120%); }
    100% { transform: translateX(140%); }
  }

  @keyframes rise {
    0%, 100% { transform: scaleY(0.92); opacity: 0.85; }
    50% { transform: scaleY(1.06); opacity: 1; }
  }

  @keyframes introFloat {
    0% { opacity: 0; transform: translateY(20px) scale(0.985); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  @media (max-width: 1200px) {
    .layout {
      display: flex;
      flex-direction: column;
    }

    .rail-left,
    .rail-right {
      border: none;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    }

    .rail-right {
      border-bottom: none;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
    }
  }

  @media (max-width: 900px) {
    .topbar {
      padding: 1rem;
      align-items: flex-start;
      flex-direction: column;
    }

    .chart-grid {
      grid-template-columns: 1fr;
    }

    .feed-hud {
      position: static;
      padding: 0 0 0.8rem;
    }

    .hud-strip {
      justify-content: flex-start;
    }

    .feed-stage {
      padding-top: 0;
    }

    .feed-frame {
      aspect-ratio: auto;
      min-height: 24rem;
    }

    .aurora-shell {
      width: 100%;
    }

    .feed-center-reticle {
      width: 8rem;
      height: 8rem;
    }

    .main-panel,
    .rail {
      padding: 1rem;
    }

    .mobile-dock {
      position: sticky;
      bottom: 0;
      z-index: 35;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.7rem;
      padding: 0.9rem 1rem 1rem;
      background: rgba(13, 14, 21, 0.9);
      backdrop-filter: blur(18px);
      border-top: 1px solid rgba(255, 255, 255, 0.06);
    }

    .mobile-dock-card {
      padding: 0.8rem;
      border-radius: 0.95rem;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.05);
      text-align: center;
    }

    .mobile-dock-label {
      font-size: 0.58rem;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--muted);
    }

    .mobile-dock-value {
      margin-top: 0.35rem;
      font-family: 'Orbitron', sans-serif;
      font-size: 0.82rem;
      color: var(--text);
    }

    .intro-grid {
      grid-template-columns: 1fr;
    }

    .intro-panel {
      padding: 1.4rem;
      border-radius: 1.5rem;
    }

    .intro-stat-grid {
      grid-template-columns: 1fr;
    }

    .intro-actions {
      flex-direction: column;
      align-items: stretch;
    }

    .intro-primary,
    .intro-secondary {
      justify-content: center;
    }
  }
`;

const HISTORY_LIMIT = 1000;
const LIVE_CHART_LIMIT = 120;
const TIME_WINDOW_LIMIT = 24;
const LIVE_SMOOTHING_WINDOW_MS = 60 * 1000;
const FEED_FRAME_DELAY_MS = 60;
const INTRO_SHADER_MS = 2200;
const SENSOR_ORDER = [
  { key: 'front_left', label: 'Front-L' },
  { key: 'front', label: 'Front' },
  { key: 'front_right', label: 'Front-R' },
  { key: 'left', label: 'Left' },
  { key: 'right', label: 'Right' }
];
const CHART_TOOLTIP_STYLE = {
  background: 'rgba(10, 11, 16, 0.92)',
  border: '1px solid rgba(129, 236, 255, 0.16)',
  borderRadius: '14px',
  color: '#f4f2fe',
  boxShadow: '0 0 28px rgba(0, 212, 236, 0.12)'
};

function normalizePosition(position) {
  if (Array.isArray(position)) {
    return {
      x: Number(position[0]) || 0,
      y: Number(position[1]) || 0
    };
  }

  if (position && typeof position === 'object') {
    return {
      x: Number(position.x) || 0,
      y: Number(position.y) || 0
    };
  }

  return { x: 0, y: 0 };
}

function clamp01(value) {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

function formatSigned(value, digits = 2) {
  const numeric = Number(value) || 0;
  return `${numeric >= 0 ? '+' : ''}${numeric.toFixed(digits)}`;
}

function formatDuration(totalSeconds) {
  const safe = Math.max(0, totalSeconds || 0);
  const hours = String(Math.floor(safe / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const seconds = String(safe % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

function sensorTone(value) {
  if (value < 0.25) {
    return '#ff716c';
  }

  if (value < 0.55) {
    return '#ffd166';
  }

  if (value < 0.8) {
    return '#81ecff';
  }

  return '#a4ffb9';
}

function sensorStatus(value) {
  if (value < 0.25) {
    return 'critical';
  }

  if (value < 0.55) {
    return 'caution';
  }

  if (value < 0.8) {
    return 'tracking';
  }

  return 'clear';
}

function getClosestSensor(sensors = {}) {
  return Object.entries(sensors)
    .map(([key, value]) => ({ key, value: Number(value) || 0 }))
    .sort((left, right) => left.value - right.value)[0] || null;
}

function getStatusTone(status) {
  if (status === 'LIVE') {
    return 'live';
  }

  if (status === 'STALE') {
    return 'stale';
  }

  return 'offline';
}

function getRecordedAtMs(value, fallbackTs) {
  const parsed = value ? new Date(value) : new Date(fallbackTs);
  const timestamp = parsed.getTime();

  return Number.isNaN(timestamp) ? fallbackTs : timestamp;
}

function getTimeBucketConfig(items, fallbackTs) {
  const timestamps = items.map(item => getRecordedAtMs(item?.recordedAt, fallbackTs));
  const presets = [
    {
      bucketMs: 5 * 1000,
      title: '5 Sec',
      formatOptions: { hour: '2-digit', minute: '2-digit', second: '2-digit' }
    },
    {
      bucketMs: 10 * 1000,
      title: '10 Sec',
      formatOptions: { hour: '2-digit', minute: '2-digit', second: '2-digit' }
    },
    {
      bucketMs: 15 * 1000,
      title: '15 Sec',
      formatOptions: { hour: '2-digit', minute: '2-digit', second: '2-digit' }
    },
    {
      bucketMs: 30 * 1000,
      title: '30 Sec',
      formatOptions: { hour: '2-digit', minute: '2-digit', second: '2-digit' }
    },
    {
      bucketMs: 60 * 1000,
      title: '1 Min',
      formatOptions: { hour: '2-digit', minute: '2-digit' }
    },
    {
      bucketMs: 5 * 60 * 1000,
      title: '5 Min',
      formatOptions: { hour: '2-digit', minute: '2-digit' }
    },
    {
      bucketMs: 15 * 60 * 1000,
      title: '15 Min',
      formatOptions: { hour: '2-digit', minute: '2-digit' }
    },
    {
      bucketMs: 60 * 60 * 1000,
      title: 'Hour',
      formatOptions: { hour: '2-digit', minute: '2-digit' }
    },
    {
      bucketMs: 6 * 60 * 60 * 1000,
      title: '6 Hr',
      formatOptions: { month: 'short', day: 'numeric', hour: '2-digit' }
    }
  ];

  if (timestamps.length <= 1) {
    return presets[4];
  }

  const minTs = Math.min(...timestamps);
  const maxTs = Math.max(...timestamps);
  const spanMs = Math.max(0, maxTs - minTs);
  const targetBucketMs = Math.max(1, spanMs / 8);

  return presets.find(preset => preset.bucketMs >= targetBucketMs) || presets[presets.length - 1];
}

function getTimeBucketKey(value, fallbackTs, bucketMs) {
  const timestamp = getRecordedAtMs(value, fallbackTs);
  return Math.floor(timestamp / bucketMs) * bucketMs;
}

function formatTimeBucketLabel(bucketTs, formatOptions) {
  const parsed = new Date(bucketTs);

  if (Number.isNaN(parsed.getTime())) {
    return 'Now';
  }

  return parsed.toLocaleTimeString([], formatOptions);
}

function aggregateByTime(items, reducer, fallbackTs, config) {
  const buckets = new Map();

  items.forEach(item => {
    const bucketKey = getTimeBucketKey(item?.recordedAt, fallbackTs, config.bucketMs);

    if (!buckets.has(bucketKey)) {
      buckets.set(bucketKey, {
        bucketKey,
        label: formatTimeBucketLabel(bucketKey, config.formatOptions),
        count: 0
      });
    }

    const bucket = buckets.get(bucketKey);
    bucket.count += 1;
    reducer(bucket, item);
  });

  return Array.from(buckets.values()).sort((left, right) => left.bucketKey - right.bucketKey);
}

function buildRollingTelemetrySeries(items, windowMs, fallbackTs) {
  const normalizedItems = items
    .map((item, index) => ({
      ...item,
      __timestamp: getRecordedAtMs(item?.recordedAt, fallbackTs + index)
    }))
    .sort((left, right) => left.__timestamp - right.__timestamp);

  const result = [];
  let windowStart = 0;
  let rewardSum = 0;
  let frontSum = 0;
  let leftSum = 0;
  let rightSum = 0;
  let frontLeftSum = 0;
  let frontRightSum = 0;

  normalizedItems.forEach((point, index) => {
    rewardSum += Number(point.reward) || 0;
    frontSum += clamp01(Number(point.sensors?.front) || 0);
    leftSum += clamp01(Number(point.sensors?.left) || 0);
    rightSum += clamp01(Number(point.sensors?.right) || 0);
    frontLeftSum += clamp01(Number(point.sensors?.front_left) || 0);
    frontRightSum += clamp01(Number(point.sensors?.front_right) || 0);

    while (
      windowStart <= index &&
      point.__timestamp - normalizedItems[windowStart].__timestamp > windowMs
    ) {
      const expired = normalizedItems[windowStart];
      rewardSum -= Number(expired.reward) || 0;
      frontSum -= clamp01(Number(expired.sensors?.front) || 0);
      leftSum -= clamp01(Number(expired.sensors?.left) || 0);
      rightSum -= clamp01(Number(expired.sensors?.right) || 0);
      frontLeftSum -= clamp01(Number(expired.sensors?.front_left) || 0);
      frontRightSum -= clamp01(Number(expired.sensors?.front_right) || 0);
      windowStart += 1;
    }

    const sampleCount = index - windowStart + 1;

    result.push({
      step: Number(point.step) || 0,
      reward: sampleCount ? rewardSum / sampleCount : 0,
      front: sampleCount ? frontSum / sampleCount : 0,
      left: sampleCount ? leftSum / sampleCount : 0,
      right: sampleCount ? rightSum / sampleCount : 0,
      front_left: sampleCount ? frontLeftSum / sampleCount : 0,
      front_right: sampleCount ? frontRightSum / sampleCount : 0
    });
  });

  return result;
}

function buildLogs({ liveState, connected, simulatorFeedAvailable, liveAgeMs, missionPhase, closestSensor }) {
  if (!liveState) {
    return [
      { tone: '#81ecff', label: 'BOOT', text: 'Mission control is waiting for the first simulator telemetry packet.' },
      { tone: '#ac8aff', label: 'LINK', text: 'WebSocket channel will auto-reconnect when the backend comes online.' },
      { tone: '#ffd166', label: 'FEED', text: 'Simulator feed will appear once the local capture process is active.' }
    ];
  }

  const logs = [];
  logs.push({
    tone: connected && (!liveAgeMs || liveAgeMs < 2500) ? '#a4ffb9' : '#ffd166',
    label: connected ? 'STATUS' : 'LINK',
    text: connected
      ? `Telemetry stream active${liveAgeMs ? `, last update ${Math.round(liveAgeMs / 1000)}s ago` : ''}.`
      : 'Realtime link is offline. Retrying connection to local backend.'
  });
  logs.push({
    tone: '#ac8aff',
    label: 'POLICY',
    text: `${missionPhase} mode with epsilon ${formatSigned(liveState.epsilon || 0, 4)} and action ${liveState.last_action || 'IDLE'}.`
  });
  logs.push({
    tone: Number(liveState.total_reward) >= 0 ? '#a4ffb9' : '#ff716c',
    label: 'REWARD',
    text: `Episode ${Math.floor(liveState.episode || 0)} cumulative reward ${formatSigned(liveState.total_reward || 0)}.`
  });

  if (closestSensor) {
    logs.push({
      tone: sensorTone(closestSensor.value),
      label: 'PROX',
      text: `Closest sensor ${closestSensor.key.replace('_', ' ')} at ${(closestSensor.value * 100).toFixed(0)}% clearance.`
    });
  }

  logs.push({
    tone: simulatorFeedAvailable ? '#81ecff' : '#ffd166',
    label: 'FEED',
    text: simulatorFeedAvailable
      ? 'Live simulator feed is linked to mission control.'
      : 'Feed capture unavailable. Start the simulator wrapper to restore browser video.'
  });

  if (Number(liveState.collisions) > 0) {
    logs.unshift({
      tone: '#ff716c',
      label: 'WARN',
      text: `Collision count is ${Math.floor(liveState.collisions || 0)}. Investigate last steering and obstacle state.`
    });
  }

  return logs.slice(0, 5);
}

function SparkBars({ tone, value }) {
  const normalized = clamp01(value);
  const heights = [0.28, 0.46, 0.64, 0.84].map((base, index) =>
    `${Math.max(12, Math.round((base * (0.78 + normalized * 0.6 + index * 0.03)) * 100))}%`
  );

  return (
    <div className="sparkbars" style={{ '--tone': tone }}>
      {heights.map(height => (
        <span key={height} style={{ height }} />
      ))}
    </div>
  );
}

function MetricRailCard({ icon, label, value, delta, tone, deltaTone, sparkValue }) {
  return (
    <div className="metric-card" style={{ '--tone': tone, '--delta': deltaTone || tone }}>
      <div className="metric-top">
        <span className="material-symbols-outlined metric-icon">{icon}</span>
        <span className="metric-delta">{delta}</span>
      </div>
      <div className="metric-label">{label}</div>
      <div className="metric-top" style={{ alignItems: 'end', marginBottom: 0, marginTop: '0.5rem' }}>
        <div className="metric-value">{value}</div>
        <SparkBars tone={tone} value={sparkValue} />
      </div>
    </div>
  );
}

function SensorGauge({ label, value }) {
  const safeValue = clamp01(value);
  const tone = sensorTone(safeValue);
  const circumference = 176;
  const dashOffset = circumference * (1 - safeValue);

  return (
    <div className="sensor-card" style={{ '--tone': tone }}>
      <div className="sensor-ring">
        <svg viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke={tone}
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
          />
        </svg>
        <div className="sensor-ring-value">{Math.round(safeValue * 100)}%</div>
      </div>
      <div className="sensor-label">{label}</div>
      <div className="sensor-status">{sensorStatus(safeValue)}</div>
    </div>
  );
}

function InfoPill({ icon, label, value, tone }) {
  return (
    <div className="info-pill" style={{ '--tone': tone }}>
      <span className="material-symbols-outlined">{icon}</span>
      <div>
        <div className="info-pill-label">{label}</div>
        <div className="info-pill-value">{value}</div>
      </div>
    </div>
  );
}

function FeedMetaCard({ label, value }) {
  return (
    <div className="feed-meta-card">
      <div className="feed-meta-label">{label}</div>
      <div className="feed-meta-value">{value}</div>
    </div>
  );
}

function PanelEmpty({ children }) {
  return <div className="panel-empty">{children}</div>;
}

const App = () => {
  const [introStage, setIntroStage] = useState('shader');
  const [state, setState] = useState(null);
  const [rewardHistory, setRewardHistory] = useState([]);
  const [episodeHistory, setEpisodeHistory] = useState([]);
  const [connected, setConnected] = useState(false);
  const [connectedClients, setConnectedClients] = useState(0);
  const [simulatorFeedAvailable, setSimulatorFeedAvailable] = useState(false);
  const [simulatorFrameSrc, setSimulatorFrameSrc] = useState('');
  const [simulatorFrameAspectRatio, setSimulatorFrameAspectRatio] = useState('5 / 4');
  const [lastUpdateTs, setLastUpdateTs] = useState(null);
  const [stepRate, setStepRate] = useState(0);
  const [now, setNow] = useState(Date.now());
  const ws = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const shouldReconnectRef = useRef(true);
  const simulatorFeedUrlRef = useRef('');
  const sessionStartRef = useRef(Date.now());
  const telemetryTickRef = useRef(null);

  const handleSimulatorFeedLoad = (event) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;

    if (naturalWidth > 0 && naturalHeight > 0) {
      const nextAspectRatio = `${naturalWidth} / ${naturalHeight}`;
      setSimulatorFrameAspectRatio(currentAspectRatio =>
        currentAspectRatio === nextAspectRatio ? currentAspectRatio : nextAspectRatio
      );
    }

    setSimulatorFeedAvailable(true);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (introStage !== 'shader') {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setIntroStage('cta');
    }, INTRO_SHADER_MS);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIntroStage('cta');
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [introStage]);

  useEffect(() => {
    let statusInterval = null;

    const loadInitialState = async () => {
      try {
        const response = await fetch('/api/state');
        if (!response.ok) {
          return;
        }

        const snapshot = await response.json();
        if (snapshot.state && Object.keys(snapshot.state).length > 0) {
          setState(snapshot.state);
          setLastUpdateTs(Date.now());
        }
        setRewardHistory((snapshot.rewardHistory || []).slice(-HISTORY_LIMIT));
        setEpisodeHistory((snapshot.episodeHistory || []).slice(-HISTORY_LIMIT));
        setConnectedClients(snapshot.clientCount || 0);
      } catch (error) {
        console.error('Failed to load mission control state:', error);
      }
    };

    const checkDashboardStatus = async () => {
      try {
        const response = await fetch('/api/status');
        if (!response.ok) {
          return;
        }

        const snapshot = await response.json();
        setSimulatorFeedAvailable(Boolean(snapshot.simulatorFeedAvailable));
        setConnectedClients(snapshot.connectedClients || 0);
      } catch (error) {
        console.error('Failed to load dashboard status:', error);
      }
    };

    const connectWebSocket = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}`;

      ws.current = new WebSocket(wsUrl);

      ws.current.onopen = () => {
        setConnected(true);
      };

      ws.current.onmessage = (event) => {
        const message = JSON.parse(event.data);

        if (message.type === 'state_update') {
          setState(message.data);
          if (message.rewardHistory) {
            setRewardHistory(message.rewardHistory.slice(-HISTORY_LIMIT));
          }
          if (message.episodeHistory) {
            setEpisodeHistory(message.episodeHistory.slice(-HISTORY_LIMIT));
          }
        } else if (message.type === 'init') {
          setState(message.data);
          setRewardHistory((message.rewardHistory || []).slice(-HISTORY_LIMIT));
          setEpisodeHistory((message.episodeHistory || []).slice(-HISTORY_LIMIT));
        } else if (message.type === 'history') {
          setRewardHistory((message.rewardHistory || []).slice(-HISTORY_LIMIT));
          setEpisodeHistory((message.episodeHistory || []).slice(-HISTORY_LIMIT));
        }

        setLastUpdateTs(Date.now());
      };

      ws.current.onclose = () => {
        setConnected(false);

        if (!shouldReconnectRef.current) {
          return;
        }

        reconnectTimeoutRef.current = window.setTimeout(() => {
          if (!ws.current || ws.current.readyState === WebSocket.CLOSED) {
            connectWebSocket();
          }
        }, 3000);
      };

      ws.current.onerror = () => {
        setConnected(false);
      };
    };

    loadInitialState();
    checkDashboardStatus();
    connectWebSocket();
    statusInterval = window.setInterval(checkDashboardStatus, 5000);

    return () => {
      shouldReconnectRef.current = false;

      if (statusInterval) {
        window.clearInterval(statusInterval);
      }

      if (reconnectTimeoutRef.current) {
        window.clearTimeout(reconnectTimeoutRef.current);
      }

      if (ws.current) {
        ws.current.close();
      }

      if (simulatorFeedUrlRef.current) {
        URL.revokeObjectURL(simulatorFeedUrlRef.current);
        simulatorFeedUrlRef.current = '';
      }
    };
  }, []);

  useEffect(() => {
    if (!state) {
      return;
    }

    const stamp = Date.now();
    const previous = telemetryTickRef.current;

    if (
      previous &&
      previous.episode === state.episode &&
      Number(state.step) >= Number(previous.step) &&
      stamp > previous.at
    ) {
      const deltaStep = Number(state.step) - Number(previous.step);
      const deltaSeconds = (stamp - previous.at) / 1000;
      if (deltaStep > 0 && deltaSeconds > 0) {
        setStepRate(deltaStep / deltaSeconds);
      }
    } else if (previous && previous.episode !== state.episode) {
      setStepRate(0);
    }

    telemetryTickRef.current = {
      episode: state.episode,
      step: state.step,
      at: stamp
    };
  }, [state]);

  useEffect(() => {
    if (!simulatorFeedAvailable) {
      if (simulatorFeedUrlRef.current) {
        URL.revokeObjectURL(simulatorFeedUrlRef.current);
        simulatorFeedUrlRef.current = '';
      }
      setSimulatorFrameSrc('');
      return undefined;
    }

    let cancelled = false;

    const wait = (ms) => new Promise(resolve => {
      window.setTimeout(resolve, ms);
    });

    const streamFrames = async () => {
      while (!cancelled) {
        try {
          const response = await fetch(`/api/simulator/frame?ts=${Date.now()}`, {
            cache: 'no-store'
          });

          if (!response.ok) {
            throw new Error(`Frame request failed with ${response.status}`);
          }

          const blob = await response.blob();
          const nextUrl = URL.createObjectURL(blob);

          await new Promise((resolve, reject) => {
            const preload = new Image();
            preload.onload = resolve;
            preload.onerror = reject;
            preload.src = nextUrl;
          });

          if (cancelled) {
            URL.revokeObjectURL(nextUrl);
            break;
          }

          if (simulatorFeedUrlRef.current) {
            URL.revokeObjectURL(simulatorFeedUrlRef.current);
          }

          simulatorFeedUrlRef.current = nextUrl;
          setSimulatorFrameSrc(nextUrl);
          await wait(FEED_FRAME_DELAY_MS);
        } catch (error) {
          if (!cancelled) {
            console.error('Failed to stream simulator feed:', error);
            setSimulatorFeedAvailable(false);
          }
          break;
        }
      }
    };

    streamFrames();

    return () => {
      cancelled = true;
    };
  }, [simulatorFeedAvailable]);

  const liveState = state || {
    episode: 0,
    step: 0,
    total_reward: 0,
    avg_reward: 0,
    epsilon: 0,
    speed: 0,
    angle: 0,
    steering: 0,
    collisions: 0,
    last_action: 'IDLE',
    sensors: {}
  };

  const position = normalizePosition(liveState.position);
  const currentEpisode = Number(liveState.episode || 0);
  const currentEpisodeHistory = episodeHistory
    .filter(point => Number(point.episode || 0) === currentEpisode)
    .slice(-LIVE_CHART_LIMIT);
  const liveEpisodeSeries = currentEpisodeHistory.length > 0
    ? currentEpisodeHistory
    : episodeHistory.slice(-LIVE_CHART_LIMIT);
  const episodeRewardSeries = rewardHistory.slice(-100);
  const epsilonSeries = rewardHistory.slice(-100);
  const liveTelemetrySeries = buildRollingTelemetrySeries(
    liveEpisodeSeries,
    LIVE_SMOOTHING_WINDOW_MS,
    now
  ).slice(-LIVE_CHART_LIMIT);
  const completedRewardBucketConfig = getTimeBucketConfig(episodeRewardSeries, now);
  const epsilonBucketConfig = getTimeBucketConfig(epsilonSeries, now);
  const liveRewardSeries = liveTelemetrySeries
    .map(point => ({
      step: point.step,
      reward: Number(point.reward) || 0
    }))
    .slice(-LIVE_CHART_LIMIT);
  const liveSensorSeries = liveTelemetrySeries
    .map(point => ({
      step: point.step,
      front: clamp01(point.front),
      left: clamp01(point.left),
      right: clamp01(point.right),
      front_left: clamp01(point.front_left),
      front_right: clamp01(point.front_right)
    }))
    .slice(-LIVE_CHART_LIMIT);
  const completedRewardSeries = aggregateByTime(episodeRewardSeries, (bucket, point) => {
    bucket.reward = (bucket.reward || 0) + (Number(point.reward) || 0);
    bucket.avgReward = (bucket.avgReward || 0) + (Number(point.avgReward) || 0);
    bucket.episodes = (bucket.episodes || 0) + 1;
  }, now, completedRewardBucketConfig)
    .map(bucket => ({
      label: bucket.label,
      reward: bucket.episodes ? bucket.reward / bucket.episodes : 0,
      avgReward: bucket.episodes ? bucket.avgReward / bucket.episodes : 0,
      episodes: bucket.episodes || 0
    }))
    .slice(-TIME_WINDOW_LIMIT);
  const epsilonTrendSeries = aggregateByTime(epsilonSeries, (bucket, point) => {
    bucket.epsilon = (bucket.epsilon || 0) + (Number(point.epsilon) || 0);
    bucket.samples = (bucket.samples || 0) + 1;
  }, now, epsilonBucketConfig)
    .map(bucket => ({
      label: bucket.label,
      epsilon: bucket.samples ? bucket.epsilon / bucket.samples : 0
    }))
    .slice(-TIME_WINDOW_LIMIT);
  const hasLiveRewardTrend = liveRewardSeries.length > 0;
  const hasSensorTrend = liveSensorSeries.length > 0;
  const hasCompletedRewardTrend = completedRewardSeries.length > 1;
  const hasEpsilonTrend = epsilonTrendSeries.length > 1;
  const closestSensor = getClosestSensor(liveState.sensors || {});
  const rewardDelta = liveEpisodeSeries.length > 1
    ? Number(liveEpisodeSeries[liveEpisodeSeries.length - 1].reward || 0) -
      Number(liveEpisodeSeries[liveEpisodeSeries.length - 2].reward || 0)
    : 0;
  const liveAgeMs = lastUpdateTs ? now - lastUpdateTs : null;
  const missionPhase = Number(liveState.epsilon) > 0.2
    ? 'EXPLORATION'
    : Number(liveState.epsilon) > 0.08
      ? 'BALANCED'
      : 'EXPLOITATION';
  const connectionStatus = connected
    ? (liveAgeMs !== null && liveAgeMs > 2500 ? 'STALE' : 'LIVE')
    : (state ? 'OFFLINE' : 'WAITING');
  const missionLogs = buildLogs({
    liveState: state,
    connected,
    simulatorFeedAvailable,
    liveAgeMs,
    missionPhase,
    closestSensor
  });
  const frontSensor = clamp01(liveState.sensors?.front || 0);
  const rearAlert = clamp01(1 - Math.min(liveState.sensors?.left || 0, liveState.sensors?.right || 0));
  const stepProgress = clamp01((Number(liveState.step) || 0) / 500);
  const sessionRuntime = formatDuration(Math.floor((now - sessionStartRef.current) / 1000));
  const showIntro = introStage !== 'done';

  return (
    <>
      <GlobalStyle />
      {!showIntro && <CyberneticGridShader />}
      <div className="app-shell">
        <header className="topbar">
          <div className="brand-block">
            <div className="brand-mark">
              <span className="material-symbols-outlined">rocket_launch</span>
            </div>
            <div>
              <div className="brand-title">RL MISSION CONTROL</div>
              <div className="brand-subtitle">autonomous pathfinding local cockpit</div>
            </div>
          </div>

          <div className="topbar-cluster">
            <div className="status-chip" data-tone={getStatusTone(connectionStatus)}>
              <span className="live-ping" />
              <strong>{connectionStatus}</strong>
            </div>
            <div className="status-chip">
              <span className="material-symbols-outlined">speed</span>
              <strong>{stepRate > 0 ? `${stepRate.toFixed(1)} sps` : 'idle'}</strong>
            </div>
            <div className="status-chip">
              <span className="material-symbols-outlined">timer</span>
              <strong>{sessionRuntime}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="status-chip">
              <span className="material-symbols-outlined">memory</span>
              <strong>{connectedClients}</strong> clients
            </div>
            <div className="status-chip">
              <span className="material-symbols-outlined">flare</span>
              <strong>{missionPhase}</strong>
            </div>
          </div>
        </header>

        <div className="layout">
          <aside className="rail rail-left">
            <div className="unit-card">
              <div className="unit-icon">
                <span className="material-symbols-outlined">directions_car</span>
              </div>
              <div>
                <div className="unit-title">Unit 01</div>
                <div className="unit-copy">local simulator / q-learning agent</div>
              </div>
            </div>

            <div className="metric-stack">
              <MetricRailCard
                icon="settings_input_antenna"
                label="Episode"
                value={Math.floor(liveState.episode || 0)}
                delta={connectionStatus === 'LIVE' ? 'live ep' : connectionStatus.toLowerCase()}
                tone="#81ecff"
                sparkValue={clamp01(((Number(liveState.episode) || 0) % 20) / 20)}
              />
              <MetricRailCard
                icon="speed"
                label="Step"
                value={Math.floor(liveState.step || 0)}
                delta={stepRate > 0 ? `${stepRate.toFixed(1)} sps` : 'tracking'}
                tone="#ac8aff"
                sparkValue={stepProgress}
              />
              <MetricRailCard
                icon="payments"
                label="Reward"
                value={formatSigned(liveState.total_reward || 0)}
                delta={`${formatSigned(rewardDelta)} delta`}
                tone="#a4ffb9"
                deltaTone={rewardDelta >= 0 ? '#a4ffb9' : '#ff716c'}
                sparkValue={clamp01((Number(liveState.total_reward) + 200) / 400)}
              />
              <MetricRailCard
                icon="blur_on"
                label="Epsilon"
                value={Number(liveState.epsilon || 0).toFixed(4)}
                delta={missionPhase}
                tone="#00d4ec"
                sparkValue={clamp01(1 - Number(liveState.epsilon || 0))}
              />
              <MetricRailCard
                icon="analytics"
                label="Avg Reward"
                value={Number(liveState.avg_reward || 0).toFixed(2)}
                delta="rolling window"
                tone="#ceb9ff"
                sparkValue={clamp01((Number(liveState.avg_reward) + 200) / 400)}
              />
              <MetricRailCard
                icon="warning"
                label="Collisions"
                value={Math.floor(liveState.collisions || 0)}
                delta={closestSensor ? `${closestSensor.key.replace('_', ' ')} nearest` : 'clear path'}
                tone="#ff716c"
                deltaTone={closestSensor ? sensorTone(closestSensor.value) : '#a4ffb9'}
                sparkValue={clamp01(Number(liveState.collisions || 0) / 3)}
              />
            </div>
          </aside>

          <main className="main-panel">
            <section className="feed-section">
              <div className="aurora-shell">
                <div className="feed-frame">
                  <div className="feed-hud">
                    <div className="hud-strip">
                      <div className="hud-cluster">
                        <div className="hud-pill" data-tone="live">
                          <span className="live-ping" />
                          <strong>{connectionStatus}</strong>
                        </div>
                        <div className="hud-pill" data-tone="primary">
                          <span className="material-symbols-outlined">videocam</span>
                          Live Feed
                        </div>
                        <div className="hud-pill" data-tone="secondary">
                          <span className="material-symbols-outlined">auto_graph</span>
                          Episode <strong>{Math.floor(liveState.episode || 0)}</strong>
                        </div>
                      </div>
                      <div className="hud-cluster">
                        <div className="hud-pill" data-tone="cyan">
                          <span className="material-symbols-outlined">sports_score</span>
                          Step <strong>{Math.floor(liveState.step || 0)}</strong>
                        </div>
                        <div className="hud-pill" data-tone="secondary">
                          <span className="material-symbols-outlined">hub</span>
                          {missionPhase}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="feed-stage">
                    <div className="feed-viewport" style={{ '--feed-aspect-ratio': simulatorFrameAspectRatio }}>
                      {simulatorFeedAvailable && simulatorFrameSrc ? (
                        <img
                          className="feed-image"
                          src={simulatorFrameSrc}
                          alt="Live simulator feed"
                          onLoad={handleSimulatorFeedLoad}
                          onError={() => setSimulatorFeedAvailable(false)}
                        />
                      ) : (
                        <div className="feed-placeholder">
                          <strong>LIVE FEED OFFLINE</strong>
                          <div className="placeholder-copy">
                            Mission control is ready, but the simulator capture stream is not running yet.
                            Start the local simulator wrapper and this view will reconnect automatically.
                          </div>
                          <div className="placeholder-command">
                            autonomus/autonomous-rl-vehicle/simulator/start_web_simulator.sh
                          </div>
                        </div>
                      )}

                      <div className="feed-overlay" />
                      <div className="feed-center-reticle" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="feed-meta-grid">
                <FeedMetaCard label="Reward" value={formatSigned(liveState.total_reward || 0)} />
                <FeedMetaCard label="Speed" value={(Number(liveState.speed) || 0).toFixed(3)} />
                <FeedMetaCard label="Action" value={liveState.last_action || 'IDLE'} />
                <FeedMetaCard label="Epsilon" value={Number(liveState.epsilon || 0).toFixed(4)} />
                <FeedMetaCard label="Avg Reward" value={Number(liveState.avg_reward || 0).toFixed(2)} />
                <FeedMetaCard label="Collisions" value={Math.floor(liveState.collisions || 0)} />
              </div>

              <div className="pill-strip">
                <InfoPill icon="navigation" label="Pos X" value={position.x.toFixed(2)} tone="#81ecff" />
                <InfoPill icon="explore" label="Pos Y" value={position.y.toFixed(2)} tone="#ac8aff" />
                <InfoPill icon="tire_repair" label="Closest Sensor" value={closestSensor ? closestSensor.key.replace('_', ' ') : 'n/a'} tone={closestSensor ? sensorTone(closestSensor.value) : '#81ecff'} />
                <InfoPill icon="rotate_right" label="Steering" value={(Number(liveState.steering) || 0).toFixed(3)} tone="#00d4ec" />
                <InfoPill icon="gesture" label="Angle" value={`${(Number(liveState.angle) || 0).toFixed(2)}°`} tone="#ceb9ff" />
                <InfoPill icon="update" label="Last Update" value={liveAgeMs === null ? 'awaiting' : `${Math.max(0, Math.round(liveAgeMs / 1000))}s`} tone={liveAgeMs !== null && liveAgeMs > 2500 ? '#ffd166' : '#a4ffb9'} />
              </div>
            </section>

            <section className="chart-grid">
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <div className="panel-kicker">Live telemetry</div>
                    <div className="panel-title">Reward Progress / 1 Min Rolling Avg</div>
                  </div>
                  <span className="material-symbols-outlined panel-icon" style={{ '--tone': '#a4ffb9' }}>show_chart</span>
                </div>
                {hasLiveRewardTrend ? (
                  <div className="chart-frame">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={liveRewardSeries}>
                        <defs>
                          <linearGradient id="rewardFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#a4ffb9" stopOpacity={0.55} />
                            <stop offset="100%" stopColor="#a4ffb9" stopOpacity={0.03} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis
                          type="number"
                          dataKey="step"
                          stroke="#abaab4"
                          tick={{ fontSize: 11 }}
                          domain={['dataMin', 'dataMax']}
                          tickFormatter={value => `${Math.round(value)}`}
                        />
                        <YAxis stroke="#abaab4" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Area
                          type="monotone"
                          dataKey="reward"
                          stroke="#a4ffb9"
                          strokeWidth={2}
                          fill="url(#rewardFill)"
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <PanelEmpty>Waiting for live reward data from the simulator.</PanelEmpty>
                )}
              </div>

              <div className="panel">
                <div className="panel-header">
                  <div>
                    <div className="panel-kicker">Sensor field</div>
                    <div className="panel-title">Sensor Stability / 1 Min Rolling Avg</div>
                  </div>
                  <span className="material-symbols-outlined panel-icon" style={{ '--tone': '#ac8aff' }}>waves</span>
                </div>
                {hasSensorTrend ? (
                  <div className="chart-frame">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={liveSensorSeries}>
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis
                          type="number"
                          dataKey="step"
                          stroke="#abaab4"
                          tick={{ fontSize: 11 }}
                          domain={['dataMin', 'dataMax']}
                          tickFormatter={value => `${Math.round(value)}`}
                        />
                        <YAxis domain={[0, 1]} stroke="#abaab4" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Legend wrapperStyle={{ fontSize: 11, color: '#f4f2fe' }} />
                        <Line type="monotone" dataKey="front" stroke="#81ecff" dot={false} strokeWidth={2} isAnimationActive={false} />
                        <Line type="monotone" dataKey="left" stroke="#ac8aff" dot={false} strokeWidth={1.8} isAnimationActive={false} />
                        <Line type="monotone" dataKey="right" stroke="#ffd166" dot={false} strokeWidth={1.8} isAnimationActive={false} />
                        <Line type="monotone" dataKey="front_left" stroke="#a4ffb9" dot={false} strokeWidth={1.8} isAnimationActive={false} />
                        <Line type="monotone" dataKey="front_right" stroke="#ff716c" dot={false} strokeWidth={1.8} isAnimationActive={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <PanelEmpty>Waiting for live sensor data from the simulator.</PanelEmpty>
                )}
              </div>
            </section>

            <section className="chart-grid">
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <div className="panel-kicker">Training history</div>
                    <div className="panel-title">Completed Reward / {completedRewardBucketConfig.title}</div>
                  </div>
                  <span className="material-symbols-outlined panel-icon" style={{ '--tone': '#81ecff' }}>bar_chart</span>
                </div>
                {hasCompletedRewardTrend ? (
                  <div className="chart-frame">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={completedRewardSeries}>
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis dataKey="label" stroke="#abaab4" tick={{ fontSize: 11 }} />
                        <YAxis stroke="#abaab4" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Legend wrapperStyle={{ fontSize: 11, color: '#f4f2fe' }} />
                        <Bar dataKey="reward" fill="#81ecff" radius={[4, 4, 0, 0]} name="Reward" />
                        <Line type="monotone" dataKey="avgReward" stroke="#ac8aff" dot={false} strokeWidth={2} name="Avg" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <PanelEmpty>Completed-episode buckets need a bit more runtime before a readable trend appears.</PanelEmpty>
                )}
              </div>

              <div className="panel">
                <div className="panel-header">
                  <div>
                    <div className="panel-kicker">Policy schedule</div>
                    <div className="panel-title">Epsilon / {epsilonBucketConfig.title}</div>
                  </div>
                  <span className="material-symbols-outlined panel-icon" style={{ '--tone': '#ac8aff' }}>timeline</span>
                </div>
                {hasEpsilonTrend ? (
                  <div className="chart-frame">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={epsilonTrendSeries}>
                        <defs>
                          <linearGradient id="epsilonFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#ac8aff" stopOpacity={0.45} />
                            <stop offset="100%" stopColor="#ac8aff" stopOpacity={0.03} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis dataKey="label" stroke="#abaab4" tick={{ fontSize: 11 }} />
                        <YAxis stroke="#abaab4" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Area
                          type="monotone"
                          dataKey="epsilon"
                          stroke="#ac8aff"
                          strokeWidth={2}
                          fill="url(#epsilonFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <PanelEmpty>Policy decay needs more completed time buckets before the epsilon trend can render cleanly.</PanelEmpty>
                )}
              </div>
            </section>
          </main>

          <aside className="rail rail-right">
            <section>
              <h3 className="section-title">Lidar / proximity</h3>
              <div className="sensor-grid">
                {SENSOR_ORDER.map(sensor => (
                  <SensorGauge
                    key={sensor.key}
                    label={sensor.label}
                    value={liveState.sensors?.[sensor.key] || 0}
                  />
                ))}
              </div>
            </section>

            <section style={{ marginTop: '1.2rem' }}>
              <h3 className="section-title">Structural telemetry</h3>
              <div className="vehicle-panel">
                <div className="vehicle-shell">
                  <div className="vehicle-ghost">
                    <div
                      className="vehicle-scan front"
                      style={{
                        width: `${2 + frontSensor * 5}rem`,
                        background: sensorTone(frontSensor),
                        boxShadow: `0 0 20px ${sensorTone(frontSensor)}55`
                      }}
                    />
                    <div
                      className="vehicle-scan rear"
                      style={{
                        width: `${2 + rearAlert * 4}rem`
                      }}
                    />
                    <div className="vehicle-core" />
                    <div className="vehicle-lane top" />
                    <div className="vehicle-lane bottom" />
                    <div className="vehicle-radar">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>

                  <div className="telemetry-grid">
                    <div className="telemetry-card">
                      <div className="telemetry-card-label">Steering</div>
                      <div className="telemetry-card-value">{(Number(liveState.steering) || 0).toFixed(3)}</div>
                    </div>
                    <div className="telemetry-card">
                      <div className="telemetry-card-label">Velocity</div>
                      <div className="telemetry-card-value">{(Number(liveState.speed) || 0).toFixed(3)}</div>
                    </div>
                    <div className="telemetry-card">
                      <div className="telemetry-card-label">Angle</div>
                      <div className="telemetry-card-value">{(Number(liveState.angle) || 0).toFixed(2)}°</div>
                    </div>
                    <div className="telemetry-card">
                      <div className="telemetry-card-label">Action</div>
                      <div className="telemetry-card-value">{liveState.last_action || 'IDLE'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section style={{ marginTop: '1.2rem' }}>
              <h3 className="section-title">System logs</h3>
              <div className="log-panel">
                <div className="log-list">
                  {missionLogs.map((log, index) => (
                    <div className="log-row" key={`${log.label}-${index}`}>
                      <div className="log-tag" style={{ '--tone': log.tone }}>{`[${log.label}]`}</div>
                      <div className="log-copy">{log.text}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </aside>
        </div>

        <div className="mobile-dock">
          <div className="mobile-dock-card">
            <div className="mobile-dock-label">Status</div>
            <div className="mobile-dock-value">{connectionStatus}</div>
          </div>
          <div className="mobile-dock-card">
            <div className="mobile-dock-label">Episode</div>
            <div className="mobile-dock-value">{Math.floor(liveState.episode || 0)}</div>
          </div>
          <div className="mobile-dock-card">
            <div className="mobile-dock-label">Reward</div>
            <div className="mobile-dock-value">{formatSigned(liveState.total_reward || 0, 1)}</div>
          </div>
        </div>
      </div>
      {showIntro && (
        <div className="intro-screen" data-phase={introStage} role="dialog" aria-modal="true" aria-label="Get started screen">
          <ShaderAnimation />
          {introStage === 'shader' ? (
            <div className="intro-shader-copy">
              <div className="intro-loader-ring" />
              <div className="intro-loader-label">Booting Mission Control</div>
              <div className="intro-loader-subcopy">Press Esc to skip animation</div>
            </div>
          ) : (
            <div className="intro-panel">
              <div className="intro-content">
                <div className="intro-badge-row">
                  <div className="intro-chip">
                    <span className="live-ping" style={{ color: connectionStatus === 'LIVE' ? '#a4ffb9' : '#ffd166' }} />
                    <strong>{connectionStatus}</strong>
                  </div>
                  <div className="intro-chip">
                    <span className="material-symbols-outlined">videocam</span>
                    <strong>{simulatorFeedAvailable ? 'Feed Linked' : 'Feed Warming Up'}</strong>
                  </div>
                  <div className="intro-chip">
                    <span className="material-symbols-outlined">hub</span>
                    <strong>{missionPhase}</strong>
                  </div>
                </div>

                <div className="intro-grid">
                  <div className="intro-copy-block">
                    <div className="intro-eyebrow">Mission Bootstrap</div>
                    <h1 className="intro-title">Let&apos;s Get Started</h1>
                    <p className="intro-copy">
                      Launch the local mission-control cockpit, watch the reinforcement-learning vehicle in real time,
                      and inspect the live reward, sensor, and policy signals without leaving the browser.
                    </p>
                    <div className="intro-actions">
                      <button className="intro-primary" type="button" onClick={() => setIntroStage('done')}>
                        <span className="material-symbols-outlined">rocket_launch</span>
                        Let&apos;s Get Started
                      </button>
                      <button className="intro-secondary" type="button" onClick={() => setIntroStage('done')}>
                        <span className="material-symbols-outlined">skip_next</span>
                        Open Dashboard
                      </button>
                      <div className="intro-meta">Local-first cockpit for live simulator telemetry</div>
                    </div>
                  </div>

                  <div className="intro-sidecard">
                    <div className="intro-sidecard-label">Live Session Snapshot</div>
                    <div className="intro-sidecard-value">Episode {Math.floor(liveState.episode || 0)}</div>
                    <div className="intro-stat-grid">
                      <div className="intro-stat">
                        <div className="intro-stat-label">Step Rate</div>
                        <div className="intro-stat-value">{stepRate > 0 ? `${stepRate.toFixed(1)} sps` : 'Idle'}</div>
                      </div>
                      <div className="intro-stat">
                        <div className="intro-stat-label">Reward</div>
                        <div className="intro-stat-value">{formatSigned(liveState.total_reward || 0, 1)}</div>
                      </div>
                      <div className="intro-stat">
                        <div className="intro-stat-label">Clients</div>
                        <div className="intro-stat-value">{connectedClients}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default App;
