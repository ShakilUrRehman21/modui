import { useState } from 'react';

// Keep adjustments local to the theme they were made in. A theme change
// should not reset the demo's other controls or leave its old palette active.
export function useDemoVariant<T extends string>(initial: T) {
  const [choice, setChoice] = useState<{ initial: T; value: T }>();
  const variant = choice?.initial === initial ? choice.value : initial;
  return [variant, (value: T) => setChoice({ initial, value })] as const;
}
