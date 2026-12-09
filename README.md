# 임재우의 작업노트

[limjaewoo-kor.github.io](https://limjaewoo-kor.github.io/)의 정적 사이트입니다.

```text
홈
├── 프로젝트 → ARGUS → 검색·인용·검증 흐름
├── 노트 → NOESIS → 사고실험, 비교 실험 구상, 탐사 체험
└── 소개 → 기존 이력서
```

홈은 ARGUS와 NOESIS가 다루는 질문을 민트와 앰버 카드로 보여줍니다. 작은 화면에서는 두 카드가 세로로 놓입니다. 기존 이력서는 `resume.html`에 있습니다.

별도 빌드 없이 저장소 루트에서 `python -m http.server 8000`을 실행해 브라우저로 확인할 수 있습니다.

NOESIS 탐사 체험은 `/noesis/`에서 열 수 있습니다. 설계 변경의 근거와 검증 방법은 [NOESIS 설계 기록](noesis/DESIGN.md)에 있습니다.

초기 탐사 주제와 주제 사이의 연결은 `noesis/discovery-seeds.js`에 있습니다. 지식 개념과 24가지 방법은 `noesis/knowledge.js`, 로컬 규칙과 백업 합치기는 `noesis/lab-engine.js`에 있습니다. 방문자가 남기는 기록은 브라우저에 저장됩니다. 규칙 테스트는 저장소 루트에서 `node noesis/tests/engine.test.cjs`로 실행합니다.
