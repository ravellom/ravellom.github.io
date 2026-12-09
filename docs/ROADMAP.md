# EduXAI Suite Roadmap

Guiding idea since v0.13: a model's self-explanation does not prove its output is correct. Trust should rest on external checks that cost less than redoing the task, and on human review.

## Current line: v0.13.x-beta

- Validate blind solving with real Gemini keys and other providers (manual mode).
- Keep teacher-facing language and accessibility consistent in Studio and Visor.
- Keep export/import flows robust for teachers and students.

## Done

### v0.11.0-beta (done)

- SCORM 1.2 export from EduXAI Studio (EduXAI-Visor + embedded package JSON).
- Teacher-facing compatibility checks before export.

### v0.11.1-beta (done)

- Two-profile workspace model: Teacher + Teacher researcher.
- Left-panel sequencing aligned to teaching workflow.
- Teacher-readable technical review blocks (without raw JSON in primary technical tab).
- Locale-specific UDL/DUA terminology adjustments.
- Runtime trace model consistency fixes.

### v0.12.0-beta (done, 2026-12-09)

- UDL/DUA removed from Studio: one exercise per request, type fixed by the teacher.
- Teacher invariants (objective, Bloom level, difficulty) shown as a project-wide table.
- Mandatory human review: student export (Visor/SCORM) blocked while any exercise is pending.
- "Why and limits (XAI)" tab visible in the Teacher profile; Spanish accents fixed.

### v0.13.0-beta (done, 2026-12-10)

- "Declared by the AI (for teacher review)" groups the model's self-explanation; numeric confidence hidden from teachers and no longer critical.
- Blind solve for closed types (direct and manual mode, optional separate check model), stored in `checks.blind_solve`.
- Teacher review checklist required before "Mark reviewed" (`review.checklist`).
- Spanish example project, output language following the interface, translated type names and status messages.

## Next milestones

### v0.14.0-beta (after CIETEC)

- Simplify the XAI contract: merge `quality_of_explanation` into "what to review", drop `alternatives_considered`, group teacher-visible fields into Objective / Why / Limits / What to review.
- Replace arbitrary minimum-length rules (and the generic auto-repair text they trigger) with warnings.
- Move student-results import to the Teacher researcher profile; simplify the left panel (AI + Project steps); remove the hidden exercise-count selector.
- EduXAI-Visor cleanup (backup/broken files, legacy `dua_label`/`core_id` report fields).
- External checks for open types (fill_gaps, short_answer) where a reliable comparison is possible.

### v0.15.0-beta

- Moodle XML export for compatible exercise types.
- Conversion warnings/fallback map for non-native Moodle interactions.
- Expanded analytics loop: richer student result ingestion in Studio, with per-exercise recommendations for instructional iteration.

### v1.0.0

- Full stabilization, documentation pass, and release hardening.
- Finalized interoperability profile for LMS deployment workflows.
