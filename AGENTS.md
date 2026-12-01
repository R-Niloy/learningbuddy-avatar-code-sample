# Working with this sample

Read `README.md`, `PROVENANCE.md` and `docs/ARCHITECTURE.md` for the purpose, source boundary and component lifecycle.

## Environment and commands

Use Python 3.12. Install the pinned dependencies into a virtual environment:

```sh
python -m pip install -r requirements.txt
python -B -m unittest discover -s tests -v
python -B -m avatar_sample.demo
```

Run these commands from the repository root. Tests and the demonstration use synthetic speech and HTTPX MockTransport; execution does not need service credentials, a GPU or external network access. Dependency installation is a separate setup step.

## Code navigation

- `avatar_sample/avatar.py`: `MediaChunk`, `MediaJob` and `AvatarManager`; start with `create`, `owned`, `_prepare`, `_prepare_chunk`, `stream_video`, `played` and `cancel`.
- `avatar_sample/avatar_text.py` and `patient_text.py`: speech segmentation and delivery-label parsing.
- `avatar_sample/fixtures.py`: synthetic session state and speech/renderer I/O boundaries.
- `avatar_sample/demo.py`: executable coordination examples.
- `tests/test_coordination.py`: descriptive tests of observable behavior, with real socket connections blocked.
- `avatar_sample/demo_costs.py`: intentionally inert accounting adapter.

## Scope and maintenance

The source excerpt preserves the original coordinator class bodies. Keep any later changes distinguishable from the source revision recorded in `PROVENANCE.md`, and run the tests after edits. Preserve the synthetic I/O boundary when extending demonstrations or tests.

The HTTP routes and streaming-response wrapper are excluded. The owning application must call `owned` before exposing media; this repository tests manager behavior rather than a complete authenticated HTTP service. The periodic sweeper and real generation models are not validated by this suite.

Niloy Roy contributed most of the frontend, LangGraph orchestration and avatar/application integration. Other team members trained the avatar model. The repository contains an integration sample, not the original model-training implementation.
