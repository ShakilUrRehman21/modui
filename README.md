# ModUI

> **46 zero-dependency React 19 UI primitives with spring physics and Web Audio haptics.**

[![Live Demo](https://img.shields.io/badge/Demo-modui.online-5C7CFF.svg)](https://modui.online/)
[![GitHub](https://img.shields.io/badge/GitHub-ShakilUrRehman21%2Fmodui-181717.svg?logo=github)](https://github.com/ShakilUrRehman21/modui)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6.svg?logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-zinc.svg)](https://opensource.org/licenses/MIT)

![ModUI — Tactile React UI primitives built for fluid motion](public/og-image.png)

### [Explore all 46 interactive components → modui.online/components](https://modui.online/components)

---

## Why ModUI

- **Zero CSS Dependencies:** Pure CSS custom properties and spring cubic-beziers — no Tailwind or CSS-in-JS runtime required.
- **Copy-Paste Ownership:** Every primitive is a self-contained `.tsx` + `.css` pair you drop directly into your repo.
- **Web Audio Haptics:** Optional synthesized tactile sound effects using native Web Audio API oscillators (zero audio files).
- **React 19 + Accessible:** Strict TypeScript, `forwardRef` imperative handles, keyboard navigation, and `prefers-reduced-motion` support.

---

## Quick Example

```tsx
import { ReactorBorderPeelButton } from '@/components/ui/reactor-border-peel-button';

export function HeroCTA() {
  return (
    <ReactorBorderPeelButton variant="chromatic-split" size="lg" magnetic soundEnabled>
      Explore Components
    </ReactorBorderPeelButton>
  );
}
```

---

## Local Development

```bash
git clone https://github.com/ShakilUrRehman21/modui.git
cd modui
npm install
npm run dev
```

## License

MIT © [ModUI](https://modui.online)
