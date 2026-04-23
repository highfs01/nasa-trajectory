What's built — Time · Motion
Run it:
npm run dev   # http://localhost:3000
npm run build && npm start

Stack chosen

Next.js 14 (App Router) + TypeScript
Material UI v6 with a custom ThemeProvider (dark default, light toggle persisted to localStorage) and a sticky AppBar
react-three-fiber + @react-three/drei for the 3D scene (the most popular, well-maintained React wrapper around Three.js)
File map

layout.tsx — wraps the app in the theme/cache provider
page.tsx — header, two intro paragraphs (context + interaction), viewer, source footer
trajectory.ts — parses the PROP_MAN file on the server: skips the 2-line header, reads t, x, y, z, vx, vy, vz (M50 / ft / ft/s), computes bounds, speed range, and mission-elapsed time
theme.ts — sci-fi palette: deep space navy background, cyan primary (#4ad4ff), teal secondary (#2ee6c1), contrasting red (#ff5577) and green (#58ffb0) used on the motion diagram
providers.tsx — ColorModeContext + MUI cache for App Router
Header.tsx — sticky app bar, glowing status dot, dark/light toggle
TrajectoryScene.tsx — normalizes ECI coordinates into a unit scene, renders the dim full predicted path (cyan), the bright traveled path (teal), start (green) / end (red) markers, a glowing red "current position" sphere, X/Y/Z axis helpers, and a drifting starfield in dark mode; orbit-controls for drag/zoom
TrajectoryViewer.tsx — MUI Slider (time scrubber), play/pause, reset, speed slider, and a live monospace telemetry overlay (t, X, Y, Z, |v|)
How the data is shown
The 3D container plots all ~820 samples as a polyline in a cube-normalized space. The horizontal slider below is the time axis — leftmost = first sample, rightmost = last. Scrubbing updates the traveled segment + vehicle marker in real time; Play animates it.

3D library alternatives (as requested)

Option	Why you might pick it
react-three-fiber + drei (used)	Most popular React/Three wrapper; huge ecosystem (Line, OrbitControls, Stars), declarative, works inside MUI with no friction.
Three.js directly	Zero abstraction, max control, but more boilerplate for camera/controls/resize.
Plotly.js scatter3d	Fastest to stand up for scientific plots — axes, ticks, hover tooltips for free. Less cinematic, heavier bundle.
deck.gl (LineLayer / PathLayer)	Excellent for very large datasets and geospatial overlays; overkill for 800 points.
Babylon.js	Full game-engine feature set (physics, PBR); heavier and less idiomatic in React.
Notes

MUI v5 + recent TypeScript triggers a known "union type too complex" error on sx; resolved by using MUI v6.
The data file is read from disk at request time via loadTrajectory() and cached in memory, so no API route or client fetch is needed.
npm audit reports 1 high-severity advisory transitively inside three-mesh-bvh (a drei dependency) — cosmetic for a local visualiser; upstream fix tracked by drei.