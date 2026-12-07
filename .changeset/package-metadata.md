---
"wtc-math": patch
---

Tidy the package:

- `typescript` moves from `dependencies` to `devDependencies`, so installing wtc-math no longer installs TypeScript.
- `"sideEffects": false`, so bundlers can drop the parts of wtc-math a project doesn't import.
- The description and keywords now cover colours, planes, rays and the scalar functions, and `homepage` points at the docs site.
