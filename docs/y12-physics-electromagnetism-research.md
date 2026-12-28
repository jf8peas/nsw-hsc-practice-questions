# Y12 Physics Electromagnetism — topic quiz research

Unit: `y12-physics-electromagnetism` — Module 6 **Electromagnetism** of the NSW Physics Stage 6
Syllabus (2017), examined in the **2027 HSC**. Built the same way as `y12-physics-advanced-mechanics`.
5 multiple-choice + 4 short-answer per attempt. MC is 1 mark; short answers are 2–12 marks and LLM-graded.

## Status

| Area | MC | SA | State |
| --- | --- | --- | --- |
| The motor effect | 20 | 20 | done (m001–m020, s001–s020) |
| Charged particles and fields | 36 | 36 | done (m021–m056, s021–s056) |
| Electromagnetic induction | 62 | 48 | done (m057–m118, s057–s104); 14 short-answer questions under the planned 62 |
| Applications of the motor effect | 62 | 55 | done (m119–m180, s105–s159); 7 short-answer questions under the planned 62 |

The split follows the 2020–2025 HSC (`resources/topic012/02-hsc-weightings.md`).

## Sources

- **Syllabus:** `resources/topic012/01b-syllabus-2017-module6.md`.
- **Questions:** `resources/y12_physics_trial_exams/` and `resources/y12_physics_interim_exams/`, copied word for
  word with the source shown. Left out at the owner's request: Sydney Boys half-yearly papers and the 2020 trial.
- **Weightings:** `resources/y12_physics_hsc_exams/`, never a source of questions.

## Approach

- **No HSC questions.** Schools reuse past HSC questions, including ones older than the 2020–2025 papers held here.
  Questions that copy one, or whose artwork suggests it, are dropped (see the transcription log).
- **Left out:** questions that ask the student to plot a graph, which can't be done in the app.
- **Every answer is worked independently** and checked against the school's key where one could be found.
- **Diagrams are redrawn in code** (`diagram.ts`, `diagram-charged-particles.ts`, `diagram-induction.ts`, `diagram-applications.ts`, shared helpers in `diagram-kit.ts`), never scanned. A photograph is replaced by a schematic.

`resources/topic012/` holds the pipeline files: `03-question-pool.*`, `04-selection.tsv`, `05-id-map.tsv` and
`06-transcription-log.md`.
