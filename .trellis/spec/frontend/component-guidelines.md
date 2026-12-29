# Component Guidelines

> How components are built in this project.

---

## Overview

<!--
Document your project's component conventions here.

Questions to answer:
- What component patterns do you use?
- How are props defined?
- How do you handle composition?
- What accessibility standards apply?
-->

(To be filled by the team)

---

## Component Structure

<!-- Standard structure of a component file -->

(To be filled by the team)

---

## Props Conventions

<!-- How props should be defined and typed -->

(To be filled by the team)

---

## Styling Patterns

<!-- How styles are applied (CSS modules, styled-components, Tailwind, etc.) -->

(To be filled by the team)

---

## Accessibility

<!-- A11y requirements and patterns -->

(To be filled by the team)

---

## Common Mistakes

<!-- Component-related mistakes your team has made -->

(To be filled by the team)


## TypeScript & TSX Component Conventions

- All `.vue` SFCs must use `<script setup lang="ts">` (or `<script setup lang="tsx">` when using JSX).
- Prefer type-based `defineProps<Props>()` with `withDefaults(...)` and `defineEmits<{ ... }>()` over untyped runtime declarations.
- In `build/plugins/index.ts`, `unoConfig` is passed inline with `configFile: false` to avoid the Windows + Node ESM loader error (`ERR_UNSUPPORTED_ESM_URL_SCHEME`).
