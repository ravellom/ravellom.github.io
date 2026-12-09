# EduXAI Suite Changelog

This changelog tracks key milestones for **EduXAI Studio** and **EduXAI-Visor**.

## v0.13.0-beta (2026-12-10) - External checks instead of self-explanations

A model's self-explanation does not prove its output is correct, so trust should rest on external checks that cost less than redoing the task.

1. **Declared by the AI:** in the "Why and limits (XAI)" tab, rationale, counterfactual, risks, limitations and proposed oversight are grouped under "Declared by the AI (for teacher review)", with a note that this is self-reported. A new "External checks" block above it shows the blind-solve result and the teacher checklist.
2. The numeric confidence (`xai.uncertainty.confidence`) is no longer shown in the Teacher profile (summary widget, narrative and XAI tab). It stays in the JSON and in the Teacher researcher profile. The validator no longer treats it as critical: a missing value is accepted and an out-of-range value is a warning.
3. **Blind solve** for closed types (multiple_choice, true_false, ordering, matching, grouping): "Check answer" per exercise and "Check all" in the list. A separate call sends only the statement and shuffled options (no key, no `xai`, no scaffolding) at temperature 0 and asks for a JSON answer. The result is compared with the key and stored in `exercise.checks.blind_solve` (`status` match/mismatch/error, `model`, `answer`, `checked_at`, `signature`). The list and the exercise show "Matches", "Does not match, review the key" or "Not checked"; a mismatch is highlighted and raises a validation warning but does not block export. Editing the statement or options marks the check as stale.
4. Optional **check model** selector, so the blind solve can use a different model from generation.
5. **Manual mode** for blind solve: the app builds the prompt to paste into any AI chat and compares the pasted JSON answer.
6. **Review checklist** required before "Mark reviewed": solved and key correct; distractors wrong and plausible; statement fits objective, level and difficulty. Stored in `exercise.review.checklist` with a timestamp; marking pending again clears it. Student export stays blocked while any exercise is pending.
7. Spanish example project, loaded when the interface is in Spanish. The interface language now follows the browser on first visit and is remembered; the exercise output language follows the interface unless the teacher changes it.
8. Translated leftovers: exercise type names in the list, header and summary; status messages are re-translated when the language changes.
9. Model selector updated: Gemini 3 Pro Preview removed (shut down by Google); Gemini 3.8 Flash, 3.5 Flash-Lite and 3.1 Pro Preview added. Gemini 2.5 Flash remains the default.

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
