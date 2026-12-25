# Porsche 911 GT3 — Interactive 3D Showcase

An interactive 3D web showcase built with **React**, **Three.js (WebGL)**, **Tailwind CSS**, **Lenis**, and the **Web Audio API**.

## Features

- **Interactive 3D Porsche 911** with normalized studio framing, PBR automotive clearcoat paint, soft contact shadows, and `RoomEnvironment` reflections.
- **Right-to-Left Drift Entrance** with smooth power-slide physics, billowing tire smoke sprites, and **independently spinning wheels** (rear straight axle + steered `-20°` front wheels spinning around their true kingpin axes while brake calipers remain stationary).
- **GT3 Swan-Neck Rear Wing & Ducktail Lip** with carbon-fiber weave texture and live mouse-tracking active aero pitch.
- **Cross-Drilled Brake Discs & Flush Centerlock Caps** paired with dynamic painted calipers that sync live to the theme bar.
- **7 Paint Finishes & Dynamic Page Theming**: Carrera White, Guards Red, Shark Blue, Racing Yellow, GT Silver, Python Green, and Satin Black — plus independent Acid Green / Pyro Red package accents.
- **360° Drag-to-Orbit & Smooth Scroll Choreography** with automatic scroll-resume after inspecting, preset camera views (`Hero`, `Aero`, `Engine`, `Side`), double-click reset, and replayable `Drift`.
- **Light GT3 Tachometer / Accelerometer Loading Screen** synced to real 3D model download progress.
- **Synthesized 9,000 RPM Flat-6 Engine Rev** (Web Audio API) and **volumetric LiDAR scan frame**.
- **Mobile & Compact Phone Ready** with responsive 3D portrait framing, quick paint swatch bar, single-row safe-area HUD dock, and tap-friendly sections.

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Tech Stack

- React 18 & Vite 6
- Three.js (`GLTFLoader`, `DRACOLoader`, `RoomEnvironment`)
- Tailwind CSS 3
- Lenis Smooth Scroll
- Lucide React icons

## 3D Model Credit

The base 3D car mesh in `public/models/car.glb` is *"(FREE) Porsche 911 Carrera 4S"* by **Karol Miklas** ([Sketchfab](https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf)), licensed under **CC-BY-SA-4.0**.
