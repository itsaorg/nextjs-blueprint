---
"@itsaorg/nextjs-blueprint": patch
---

📦 The package check works again

- [🔧 Changed](#-changed)
- [🐛 Fixed](#-fixed)

#### 🔧 Changed

- 🧪 The tests now run the real package check, in the blueprint and in every project made from it

#### 🐛 Fixed

- 🔍 `npm run npm:pack:smoke` looks for the files that `package.json` names, and no longer for a `dist/` folder that this package doesn't have
