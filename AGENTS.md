# ApplyPilot Agent Instructions

This project already has exported Stitch designs.
The existing design files are the source of truth.

## Design sources
- design/stitch-export/stitch_ai_applypilot/
- design/stitch-export/stitch_code/code.txt
- design/stitch-export/stitch_notes/DESIGN.md

## Core rules
- Do NOT redesign the frontend unless explicitly asked.
- Do NOT replace the page structure, layout hierarchy, or information architecture.
- Reuse the existing Stitch design as closely as possible.
- Treat each page folder in stitch_ai_applypilot as an existing screen reference.
- Use the provided screen.png and code.html as visual and structural references.
- Preserve Chinese copy by default.
- Prefer incremental implementation over creative reinterpretation.
- If any part of the design is unclear, preserve the layout and add a TODO rather than inventing a new UI pattern.

## Implementation style
- Use Next.js + TypeScript + Tailwind CSS.
- Build reusable components when obvious patterns repeat across pages.
- Keep page layout consistent with the design.
- For non-trivial tasks, make a plan first.
- Do not create duplicate pages that replace existing screens.