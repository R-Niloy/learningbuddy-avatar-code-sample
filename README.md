# LearningBuddy: Avatar Media Coordination

[![Verify sample](https://github.com/R-Niloy/learningbuddy-avatar-code-sample/actions/workflows/verify.yml/badge.svg)](https://github.com/R-Niloy/learningbuddy-avatar-code-sample/actions/workflows/verify.yml)

LearningBuddy supports psychiatric interview practice through conversational virtual patients, speech, avatar presentation, and structured feedback. This code sample focuses on the application component that coordinates speech and avatar media for a patient response.

The excerpt includes the complete `AvatarManager`, its job and chunk data structures, and text helpers. It illustrates asynchronous service integration: reusing repeated requests, binding jobs to an active session, bounding preparation ahead of playback, retaining speech when rendering fails, and cleaning up cancelled or expired media.

## Why this is a focused sample

LearningBuddy is a larger research platform spanning the frontend, LangGraph orchestration, speech services, avatar integration and deployment components. This repository isolates a runnable component so its implementation and behavior can be reviewed independently of the full platform.

The main codebase contains proprietary implementation details and remains private pending publication of the second-stage research paper.

## Start here

| Resource | Purpose |
| --- | --- |
| [Agent guide](AGENTS.md) | Repository map, commands and verification boundaries |
| [Architecture](docs/ARCHITECTURE.md) / [PDF](docs/ARCHITECTURE.pdf) | Component responsibilities and lifecycle |
| [Source and adaptations](PROVENANCE.md) | Existing implementation, standalone changes and attribution |
| [Coordinator](avatar_sample/avatar.py) | Main implementation |
| [Tests](tests/test_coordination.py) | Observable lifecycle and streaming behavior |
| [Demo](avatar_sample/demo.py) | Executable introduction |

## Contribution

My contributions to LearningBuddy include most of the frontend, LangGraph orchestration across the application, and the integration between the application and the avatar system. LearningBuddy is a collaborative project; other team members trained the avatar model. This sample presents the application integration component and does not claim authorship of the underlying generation models.

Further details: [portfolio](https://www.royniloy.com/) · [research platform](https://www.ippregistry.ca/) · [related publication](https://mededu.jmir.org/2026/1/e88580/).

## Scope

The coordination implementation and text helpers come from the existing application. The standalone package uses narrowed imports and a no-op accounting adapter; the synthetic fixtures, demonstration, and focused tests accompany the excerpt. [PROVENANCE.md](PROVENANCE.md) records the source revision, selected components, and adaptations.

The sample supplies synthetic session state, a fake speech function, and an HTTPX mock renderer. These exercise the coordinator without credentials, a GPU, or external services. Synthetic audio and video bytes illustrate control flow and cannot be played as real media. The application routes, browser interface, LangGraph workflows, provider implementations, renderer, and model assets are outside this sample.

## Setup and execution

Use Python 3.12. From the repository root, in Windows PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\Activate.ps1
python -m unittest discover -s tests -v
python -m avatar_sample.demo
```

On macOS or Linux:

```sh
python -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -B -m unittest discover -s tests -v
.venv/bin/python -B -m avatar_sample.demo
```

Dependency installation requires the listed packages to be available. The tests and demonstration are designed to run offline after installation. If environment activation is unavailable, invoke the final two commands with `.venv\Scripts\python` in place of `python`.

Validated on Windows with Python 3.12.0, FastAPI 0.135.3, and HTTPX 0.28.1: all 11 focused tests and the offline demonstration passed. Tests block real socket connections and use injected synthetic speech and renderer boundaries. This verification covers the standalone coordinator, without running the full application or generation models.

The [verification workflow](.github/workflows/verify.yml) runs the same tests and demo on Windows and Linux. The demo reports duplicate-job reuse, a simulated renderer failure retaining audio, bounded preparation, and cancellation with no remaining temporary media. Its synthetic payloads are transport fixtures, not playable media.

## Design

See the architecture notes in [Markdown](docs/ARCHITECTURE.md) or [PDF](docs/ARCHITECTURE.pdf) for the producer, renderer, and playback sequence. The accompanying scenarios assess coordination behavior, including duplicate requests, bounded preparation, renderer failure, and cancellation. They do not measure audiovisual quality, model performance, assessment validity, or educational outcomes.
