[Back to implementation roadmap](../../implementation-roadmap.md)

## Phase 6 - Advanced learning features

**Goal:** Add optional JLPT preparation and multimodal capabilities.

**Status:** Not started

### Technology and logic

#### Text-to-speech and speech-to-text

Text-to-speech converts written Japanese into audio for listening practice. Speech-to-text converts learner audio into a transcript. These are separate capabilities and may require different providers.

Conceptual flows:

```text
listening: text -> speech provider -> audio asset/stream -> learner
speaking: audio -> transcription model -> text -> evaluator
```

Neither provider output should be treated as exact truth. Audio tasks require consent-aware retention rules, cost limits, language settings, and clear privacy behavior for uploaded recordings.

#### Pronunciation feedback

Automatic pronunciation scoring is model- and phoneme-dependent. It may be useful coaching, but the system should label it as automated feedback rather than a formal language assessment.

A safe first version can compare:

- expected transcript and recognized transcript;
- expected reading and detected segments;
- timing or pause measures when reliably available.

Highly specific native-speaker or accent judgments should require separate product and evaluation review.

#### Mock JLPT exams

A mock exam needs timed sections, stable question versions, answer submission rules, and section-specific scoring. It should be designed separately from casual tutor chat because the result must be reproducible.

Recommended boundaries:

- immutable exam version;
- server-controlled time and remaining attempts;
- no answer leakage before submission;
- atomic submission;
- scoring trace for support and correction;
- clear statement that a mock score is not an official JLPT result.

#### Production deployment and operations

Deployment introduces real operational concerns beyond local builds:

- managed MongoDB availability and backups;
- secret management;
- HTTPS and CORS policy;
- model/provider quota and cost alerts;
- database migration strategy;
- deployment rollback;
- structured logs and traces;
- incident response and retention policy.

These decisions should be documented as Phase 6 is scoped rather than inherited accidentally from a hosting provider.

### Run and configuration additions

Phase 6 introduces external media services and production operations, so each advanced feature requires an explicit feature flag and operational owner.

Possible configuration:

- speech-to-text provider/model and private key;
- text-to-speech provider/model and voice;
- audio upload limits and accepted formats;
- audio retention period and deletion behavior;
- media storage endpoint;
- production hosting endpoints;
- backup and restore schedule;
- alerting and quota thresholds.

Planned operational commands:

```powershell
pnpm test:media
pnpm build
pnpm release:check
pnpm deploy
```

`pnpm deploy` is not created until a hosting platform, environment promotion process, rollback procedure, and credential model have been approved.

Before production release:

1. Confirm database backup and restore were exercised.
2. Confirm secrets come from the deployment secret store.
3. Confirm audio-data consent and retention behavior are documented.
4. Confirm provider cost and quota limits are enforced.
5. Run release checks against a production-like environment.
6. Record the exact build and configuration versions.
7. Verify rollback without destructive database changes.

### Candidate work

- mock exams and section scoring;
- listening exercises and text-to-speech;
- speaking exercises and speech-to-text;
- pronunciation feedback;
- expanded N4-N1 datasets;
- production deployment;
- operational dashboards and alerts;
- backup and restore procedures.

Every feature in this phase requires its own feasibility, privacy, cost, and licence review.

---
