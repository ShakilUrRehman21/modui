# ModUI

Explore **68 interactive React components** with live previews, editable controls, and TypeScript and CSS you can copy into your project.

[Browse components](https://modui.online/components) · [Read the docs](https://modui.online/docs) · [Visit ModUI](https://modui.online/)

![ModUI component library](public/og-image.png)

## Try a component

| Component | What to try |
| --- | --- |
| [Animated Button](https://modui.online/components/animated-button) | Compare motion variants and preview the loading state. |
| [Quantum Orbit Beacon](https://modui.online/components/quantum-orbit-beacon) | Change the status, orbit speed, and telemetry display. |
| [True Focus Text](https://modui.online/components/true-focus-text) | Move focus between words and adjust the blur. |
| [Spatial Hexahedron Deck](https://modui.online/components/spatial-hexahedron-deck) | Drag the cube or rotate it with the arrow keys. |
| [WebGL Kaleido Prism Hero](https://modui.online/components/webgl-kaleido-prism-hero) | Experiment with a real-time Three.js shader. |

## Use a component in your app

Open a component, adjust its preview, then copy the source files from the **Code** tab. Keep the stylesheet beside the component so its relative import resolves. Check the imports for extra packages. Some effects use Three.js or GSAP.

For example, copy [AnimatedButton.tsx](src/components/ui/button/AnimatedButton.tsx) and [AnimatedButton.css](src/components/ui/button/AnimatedButton.css) into your app's `src/components/` folder. Then use it from `src/App.tsx`:

```tsx
import { AnimatedButton } from './components/AnimatedButton';

export default function App() {
  return <AnimatedButton variant="shimmer">Get started</AnimatedButton>;
}
```

## Run the catalog locally

Use Node.js 22.12+ and npm. The catalog uses React 19, TypeScript, and Vite.

```sh
git clone https://github.com/ShakilUrRehman21/modui.git
cd modui
npm ci
npm run dev
```

Open the local URL printed by Vite.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with Oxlint. |
| `npm test` | Run the Vitest suite once. |
| `npm run test:watch` | Rerun affected tests while editing. |
| `npm run build` | Type-check, bundle the site, prerender published routes, and regenerate the sitemap. |
| `npm run preview` | Serve the production build locally. |
| `npm run seo` | Regenerate route HTML and sitemaps from an existing build. |

## Add a component

1. Put the component, stylesheet, exports, and tests in [src/components/ui/](src/components/ui/). Follow the existing `ComponentName.test.tsx` convention.
2. Add the metadata, usage example, and prop descriptions in [src/registry/items/](src/registry/items/). Register the item in [index.ts](src/registry/items/index.ts).
3. Add a live demo in [src/pages/component-demos/](src/pages/component-demos/) and register its loader under the same slug in [index.ts](src/pages/component-demos/index.ts). The catalog card and detail page share this demo. Keep thumbnail mode silent and hide its controls.
4. Check both themes, narrow screens, keyboard interactions, and reduced motion. Run lint, tests, and the production build before opening a pull request.

Include a short description and screenshots or a recording of visible changes.

## License

[MIT](LICENSE)
