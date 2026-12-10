# 작업노트

프로젝트와 탐구 글을 모아 둔 정적 사이트입니다.

```text
홈
├── 이력 (/resume.html)
├── 개인 프로젝트 (/projects.html) → ARGUS 상세 (/argus.html)
├── 생각과 탐구 (/thoughts.html) → NOESIS 노트 (/noesis.html) 및 체험 (/noesis/)
└── 관심 논문 (/research.html)
```

홈에서는 네 영역을 직접 열 수 있습니다. 기존 `/#projects`, `/#notes`, `/#about`은 해당 입구나 링크로 이어집니다. 단일 문서에 모든 내용을 넣는 안과 JavaScript 탭을 검토했고, 전용 정적 페이지를 골랐습니다. 페이지 주소가 바로 열리고, 뒤로 가기와 새로고침이 기본 브라우저 동작을 따르며, 자바스크립트 없이도 공개 정보를 읽을 수 있습니다. `css/portal.css`는 홈페이지와 네 영역에만 적용됩니다. ARGUS와 NOESIS의 상세 화면은 기존 스타일을 사용합니다.

이력과 프로젝트 정보는 각각 `resume.html`과 `projects.html`을 원본으로 관리합니다. NOESIS 대표 질문은 `thoughts.html`에서 안정적인 Seed ID로 연결합니다. `research.html`의 관심 논문 `<ol>`과 연구 주제 `<details>`는 별도로 유지합니다. 논문 추가 시 공식 제목, 저자·연도, 짧은 요약, 원문 링크를 한 항목에 넣습니다.

별도 빌드 없이 저장소 루트에서 `python -m http.server 8000`을 실행해 브라우저로 확인할 수 있습니다.

NOESIS 탐사 체험은 `/noesis/`에서 열 수 있습니다. 설계 변경의 근거와 검증 방법은 [NOESIS 설계 기록](noesis/DESIGN.md)에 있습니다.

초기 탐사 주제와 주제 사이의 연결은 `noesis/discovery-seeds.js`에 있습니다. 지식 개념과 24가지 방법은 `noesis/knowledge.js`, 로컬 규칙과 백업 합치기는 `noesis/lab-engine.js`에 있습니다. 방문자가 남기는 기록은 브라우저에 저장됩니다. 규칙 테스트는 저장소 루트에서 `node noesis/tests/engine.test.cjs`로 실행합니다.
