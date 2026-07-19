---
name: Lucide Map Icon Conflict with Native JS Map
description: Importing Map from lucide-react without an alias causes a fatal runtime error
---

## Rule
Never import `Map` from lucide-react without renaming it:
```tsx
// WRONG — crashes with "Constructor Map requires 'new'"
import { Map } from 'lucide-react';

// CORRECT
import { Map as MapIcon } from 'lucide-react';
```

**Why:** React tries to render `<Map>` as a function component, but the native JS `Map` constructor is in scope globally. When React calls `Map(props)` without `new`, it throws `TypeError: Constructor Map requires 'new'`, crashing the entire component tree.

**How to apply:** Any time a Lucide icon has the same name as a global JS constructor (Map, Set, Error, URL, etc.), rename on import.
