# EduXAI Suite Changelog

This changelog tracks key milestones for **EduXAI Studio** and **EduXAI-Visor**.

## v0.12.0-beta (2026-12-09) - EduXAI Studio without UDL/DUA

Simplified, teacher-centred version for the CIETEC 2026 keynote.

1. **UDL/DUA removed** from EduXAI Studio: no DUA section in the left panel, no UDL type policy, no variant delivery mode, no DUA insights block, no variant pills or core grouping in the exercise list.
2. AI prompts (generation and repair) no longer mention DUA/UDL or request `dua` fields. One exercise is generated per request, always with the teacher-selected type.
3. Schema and validators no longer define or require `dua`, `generation_context.dua_enabled` or `generation_context.dua_profile`. Older projects that still contain them load normally: the fields are dropped when the project is normalized.
4. Student package (Visor/SCORM) exports every exercise with `delivery.variant_policy = "single_fixed"` and no `udl_cores` (package schema 1.2.0). EduXAI-Visor still reads older packages.
5. Teacher invariants kept and made more visible: learning objective, Bloom level and difficulty are locked by the teacher; the pedagogical summary shows a 3-row invariants table across the whole project.
6. Student results insights now group by exercise type and by exercise instead of UDL label/core.
7. Example project rewritten without UDL variants; help pages updated.
8. **Mandatory human review**: student export (Visor and SCORM) is blocked while any exercise is still pending review. The validation summary and the status bar now say how many exercises still need review.
9. The XAI "why and limits" tab (rationale, risks, counterfactual, uncertainty, human oversight) is now visible in the Teacher profile; the generation trace (model, prompt_id, timestamp) stays in the Teacher researcher profile.
10. Spanish interface texts and help now use proper accents; validation "no issues" panel shown in green.

## v0.11.1-beta (2026-02-27)

1. Workspace profiles simplified to two roles: **Teacher** and **Teacher researcher** (with legacy mode compatibility mapping).
2. Left panel flow reorganized to match real generation sequence: **Didactic brief -> DUA/UDL strategy -> AI settings -> Project -> Students**.
3. Teacher-facing readability improvements in Exercise Explorer: Technical XAI details now use compact narrative blocks (non-JSON display).
4. UDL/DUA labeling refined by locale: English uses **UDL strategy**, Spanish uses **Estrategia DUA**.
5. Trace reliability improved: internal generation trace now reflects the runtime model used by the app and refreshes timestamp on generation.
6. Dashboard visual tuning pass: smaller action buttons and more consistent text sizing across panels.

## v0.11.0-beta (2026-02-22)

1. Added **SCORM 1.2 export** from EduXAI Studio as a zipped LMS-ready package.
2. SCORM export now embeds the selected student bundle (`package-bundle.json`) and `imsmanifest.xml`.
3. EduXAI-Visor can auto-load package bundles from URL parameters (`bundle=...`) for LMS launch flows.
4. Added SCORM runtime hooks in Visor to set completion and score in LMS (`cmi.core.lesson_status`, `cmi.core.score.raw`).
5. Added public version links in app footer (Changelog and Roadmap) and centralized app version metadata.

## v0.10.0-beta (2026-02-22)

1. Rebranding completed: `Exe Builder XAI` migrated to **EduXAI Studio** and viewer renamed to **EduXAI-Visor**.
2. Progressive review UX stabilized with clear panels/tabs: Exercise design, preview, pedagogical summary, technical XAI detail, and validation.
3. UDL workflow restructured around core + up to 3 variants, with stricter type-policy controls (`locked` / `equivalent`) and per-core export options.
4. Manual AI mode added: teachers can generate prompts, paste model JSON, validate/import, and continue working without direct API calls.
5. Project ecosystem improved: export/import for teacher project, export for students (visor package), and student results re-import into Studio insights.
