# Templates

Copy a template, then delete the sections that don't apply. Templates aren't published on the site.

| Template | Use it for | Lives in |
|---|---|---|
| [project-learnings.md](project-learnings.md) | A project's public notes | `projects/<area>/<id>/LEARNINGS.md` |
| [stage-checklist.md](stage-checklist.md) | One stage, worked through the 8-step loop | `projects/<area>/<id>/docs/stages/<stage-id>.md` |
| [concept-card.md](concept-card.md) | One idea, explained in a page | `docs/concepts/<slug>.md` |
| [decision-record.md](decision-record.md) | A choice that shapes a project | `projects/<area>/<id>/docs/decisions/NNNN-<slug>.md` |
| [experiment-log.md](experiment-log.md) | A measurement and its setup | `projects/<area>/<id>/docs/experiments/<date>-<slug>.md` |
| [failure-entry.md](failure-entry.md) | Something that broke and how it was fixed | `docs/journal/<date>-<slug>.md` (`kind: failure`) |
| [journal-entry.md](journal-entry.md) | A dated note about the lab itself | `docs/journal/<date>-<slug>.md` |

The rules for every template:

- Write only what was observed. Leave a section pending rather than guess.
- "My notes" belongs to the learner. An agent never writes it.
- Every number has a command and a date next to it.
- Label every illustration and hypothetical example.
