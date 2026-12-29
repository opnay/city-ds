# city-ds

Base UI와 Tailwind CSS로 만드는 개인용 React 디자인 시스템입니다.

## 기술 구성

- React 18.3 또는 19
- Base UI 1
- Tailwind CSS 4
- Public Docs와 Vitest jsdom·Chromium 테스트
- Oxlint + Oxfmt
- pnpm 12 + Turborepo

## 요구 사항

- Node.js 26.15.1 이상
- pnpm 12.31.0

## 시작하기

```bash
pnpm install
pnpm public-docs
```

`public-docs`에서 컴포넌트의 상태와 상호작용을 확인하고 설치 방법, 컴포넌트 선택 기준,
공개 옵션과 조합 예제를 읽을 수 있습니다. 옵션 사이드바로 예제를 조절하며 테마를 전환합니다.

## 패키지 사용

GitHub Packages에서 설치하려면 GitHub personal access token(classic)의 `read:packages`
권한으로 먼저 로그인하십시오.

```bash
npm login --scope=@opnay --auth-type=legacy --registry=https://npm.pkg.github.com
pnpm add @opnay/city-ds-react
```

모노레포 안에서는 workspace 의존성으로 연결하십시오.

```json
{
  "dependencies": {
    "@opnay/city-ds-react": "workspace:*"
  }
}
```

애플리케이션 진입점에서 CSS를 한 번 가져온 뒤, 루트 또는 컴포넌트 subpath를 사용하십시오.

```tsx
import '@opnay/city-ds-react/styles.css';
import { Button } from '@opnay/city-ds-react/button';

export function SaveButton() {
  return <Button>Save changes</Button>;
}
```

`styles.css`는 Tailwind Preflight, 디자인 토큰과 컴포넌트 유틸리티를 포함하는 앱 기반
스타일입니다. 애플리케이션 루트에서 한 번만 가져오십시오. 전역 리셋이나 컴포넌트 스타일
없이 CSS 변수만 필요한 경우에는 `@opnay/city-ds-react/theme.css`를 가져올 수 있습니다.

### Content Security Policy

CSP를 적용하는 애플리케이션은 요청마다 생성한 nonce를 `CSPProvider`에 전달하십시오.

```tsx
import { CSPProvider } from '@opnay/city-ds-react/csp-provider';

<CSPProvider nonce={nonce}>{children}</CSPProvider>;
```

Base UI가 생성하는 `<style>`·`<script>` 요소에 nonce를 연결합니다. React SSR에서 관리하는
스타일 태그는 렌더러의 스타일 nonce 설정도 확인하십시오. `styles.css`는 Base UI가 생성하는
스크롤바 숨김 규칙을 포함하므로 `CSPProvider disableStyleElements`로 해당 스타일 태그를
생략할 수 있습니다. 앱 자체의 CSP, 외부 라이브러리와 인라인 스타일 속성은 별도로 검증하십시오.

### SearchInput 제출 마이그레이션

`SearchInput.Root`는 기본 `div`이며 form을 만들지 않습니다. 기존 `onSubmit(value, event)`와 form 전용 props는 소비처의 `<form onSubmit={...}>`으로 옮기십시오. 입력의 `name`과 `FormData` 또는 제어 상태로 검색어를 읽습니다. Root ref도 기본 div를 가리킵니다.

## 디자인 가이드

설치된 패키지의 디자인 가이드를 프로젝트 루트에 심볼릭 링크로 연결하십시오.

```bash
ln -s node_modules/@opnay/city-ds-react/DESIGN.md ./DESIGN.md
```

이 가이드는 컴포넌트 선택, 액션 위계, 크기·밀도, 표면, 상태, 접근성, 반응형 기준을 제공합니다. 프로젝트에 이미 `DESIGN.md`가 있다면 덮어쓰지 말고 기존 지침에서 패키지 가이드를 참조하십시오.

city-ds를 사용하는 프로젝트는 반복되는 업무 흐름에 맞는 프로젝트 패턴을 별도로 구축하십시오. `사용자 목표 > 페이지·패널 맥락 > 프로젝트 패턴 선택·정의 > 정보·액션·상태 구성 > 컴포넌트 구성 > 레이아웃 구성 > 페이지 구현` 순서로 작업하고, 컴포넌트와 토큰만 나열한 화면을 프로젝트 패턴으로 취급하지 마십시오. 패턴의 사용자 목표, 페이지 주제와 패널 관계, 적용 조건, 상태, spacing·density·반응형 계약은 프로젝트의 `DESIGN.md` 또는 패턴 문서가 소유합니다.

## 테마

기본 상태에서는 운영체제 색상 설정을 따릅니다. 명시적인 테마가 필요하면 문서 루트의
`data-theme`을 변경하십시오.

```ts
document.documentElement.dataset.theme = 'dark';
document.documentElement.dataset.theme = 'light';
delete document.documentElement.dataset.theme; // system
```

## 디자인 토큰

공개 토큰은 모두 `--city-` 접두사의 CSS 변수입니다. 색상과 그림자는 테마에 반응하며,
간격은 4px 단위의 `--city-space-unit`을 기준으로 합니다.

| 범주         | 예시                                                          |
| ------------ | ------------------------------------------------------------- |
| 색상         | `--city-color-background`, `--city-color-primary`             |
| 간격         | `--city-space-2`, `--city-space-6`                            |
| 타이포그래피 | `--city-font-size-sm`, `--city-font-weight-medium`            |
| 형태와 효과  | `--city-radius-md`, `--city-shadow-panel`                     |
| 모션         | `--city-duration-normal`, `--city-easing-standard`            |
| 컨트롤       | `--city-control-sm`, `--city-control-md`, `--city-control-lg` |

애플리케이션 CSS를 city-ds CSS보다 나중에 불러오고 필요한 값만 재정의하십시오.

```css
:root {
  --city-radius-md: 0.5rem;
}

[data-theme='light'] {
  --city-color-primary: oklch(0.32 0.01 286);
}
```

Tailwind 숫자형 간격과 기본 타이포그래피 유틸리티도 같은 토큰을 사용합니다. 전체 목록과
테마별 색상 미리보기는 Public Docs의 `/color` 문서에서 확인할 수 있습니다.

## 컴포넌트

`@opnay/city-ds-react`의 대표 컴포넌트는 다음과 같습니다.

- 입력 · Inputs: Input·Textarea·InputGroup, SearchInput, NumberInput, OtpInput, Slider, FileUpload
- 선택 · Selection: Checkbox, CheckboxGroup, RadioGroup, Select, Combobox, SegmentedControl, SelectionCard, Switch
- 날짜 · Dates: Calendar, DatePicker
- 폼 구성 · Form structure: Field, Fieldset
- 액션 · Actions: Button, Menu, ContextMenu, Toolbar, ToggleGroup
- 탐색 · Navigation: Breadcrumbs, Pagination, Stepper, Tabs, TreeView
- 오버레이 · Overlays: Dialog, AlertDialog, Drawer, Popover, Tooltip
- 정보 표시 · Data display: Avatar, Badge, Kbd, Meter, Table, DataTableRegion
- 피드백 · Feedback: Alert, Toast, Progress, Skeleton, EmptyState
- 레이아웃 · Layout: Panel, Divider, ScrollArea, Accordion, FilterBar

DensityProvider는 기초 가이드에서 밀도 설정 API로 다룹니다.

각 컴포넌트는 `@opnay/city-ds-react/button`과 같은 명시적인 subpath export도 제공합니다.

### 표 스크롤 마이그레이션

`Table.ScrollArea` / `TableScrollArea` 대신 `DataTableRegion`으로 표를 감싸고 `label`을 지정하십시오. 기존 기본 테두리는 `appearance="outline"`로 유지합니다. `DataTableRegion.className`은 바깥 컨테이너, `scrollAreaClassName`은 실제 스크롤 요소에 적용됩니다.

### ToggleGroup 접근성

`ToggleGroup`은 서식이나 표시 도구처럼 다시 눌러 해제할 수 있는 토글 상태를 하나의
그룹으로 묶습니다. 그룹 자체에는 `aria-label` 또는 `aria-labelledby`로 접근 가능한 이름을
제공하십시오. 아이콘만 있는 `ToggleGroup.Item`은 각 항목에도 `aria-label`을 제공해야 합니다.

보기 모드나 기간처럼 현재 값을 항상 하나 유지해야 하면 `SegmentedControl`을 사용하십시오.

### Drawer 본문 마이그레이션

`Drawer.Body` / `DrawerBody` / `DrawerBodyProps`는 제거했습니다. 같은 본문에는 `Drawer.Content` / `DrawerContent` / `DrawerContentProps`를 사용하십시오.

### Public Docs 테스트

Public Docs는 Vitest의 `jsdom`과 `chromium` 프로젝트를 분리합니다. `pnpm check`와 CI는
jsdom에서 문서·예제 상호작용을 검사합니다. Chromium은 실제 CSS·레이아웃·포커스와
라이트·다크 테마의 접근성을 검사하며 로컬에서 명시적으로 실행합니다. 브라우저 테스트의
파일 병렬 실행은 꺼져 있습니다. 처음 실행할 때는 Playwright 브라우저를 설치하십시오.

React와 Public Docs의 jsdom 테스트는 worker 안에서 DOM과 모듈을 재사용합니다. 테스트가
변경한 mock·전역 상태는 복원하고 렌더링은 각 테스트 종료 후 정리해야 합니다. 문서 연결과
옵션 사이드바는 전체 페이지에서, 예제 자체 동작은 해당 예제만 렌더링해 검증합니다.

```bash
pnpm --filter @city-ds/public-docs test
pnpm --filter @city-ds/public-docs exec playwright install chromium
pnpm --filter @city-ds/public-docs test:browser
```

실패한 예제는 `pnpm public-docs`로 문서에서 확인하거나 브라우저 테스트에 `--browser.headless=false`를
붙여 디버깅하십시오.

## 모노레포

```text
apps/
  public-docs/    소비자를 위한 설치·선택·조합 문서
examples/
  vite-react/     Vite 소비 검증
packages/
  react/          @opnay/city-ds-react
```

## 품질 검사

```bash
pnpm format
pnpm lint
pnpm check
pnpm build
pnpm public-docs:build
pnpm --filter @opnay/city-ds-react pack:check
```

CI는 PR에서 하나의 워크플로로 실행합니다. `install`이 pnpm 캐시를 채우고, 변경된
패키지마다 `lint / <package>` job에서 포맷·린트·타입을 검사합니다. 포맷 검사는 선택된
패키지 중 하나에서만 실행합니다. 린트가 통과하면 `build / <package>`와
`test / <package>`가 병렬로 실행됩니다. 각 job은 pnpm 캐시에서 의존성을 오프라인으로
복원합니다. Public Docs는 jsdom 테스트를 실행하고 React 빌드에서는 package export도
검사합니다.

lint·build·test job은 `.turbo/cache`를 저장하고 복원합니다. 같은 커밋에서 먼저 끝난
job의 캐시를 우선 복원하고, 이전 실행 결과도 Turbo가 입력 해시를 확인해 재사용합니다.
공통 린트·타입 설정과 React 테마 테스트가 참조하는 Vite CSS도 캐시 입력에 포함합니다.

`packages/react/tests/**`만 바뀌면 React 패키지만 검증합니다. React 구현·패키지 설정이나
공통 설정이 바뀌면 전체를 검증합니다. React 테마 테스트가 읽는 Vite CSS도 변경 범위에
포함합니다. `README.md`,
`AGENTS.md`, PR 템플릿, 블록의 `*_PATTERNS.md`만 바뀐 PR은 CI를 실행하지 않습니다.
화면에 사용되는 `.mdx`는 제외하지 않습니다. 머지 후 `main` push에서는 중복 실행하지
않으며, Actions의 수동 실행은 모든 패키지의 린트·타입·빌드·jsdom 테스트를 검증합니다.
Chromium 테스트는 PR·수동 CI와 게시 워크플로에서 실행하지 않습니다.

## 배포

`packages/react/package.json`의 버전을 올리고 같은 버전의 `v<version>` 태그로 GitHub
Release를 게시하십시오. 게시 워크플로는 품질 게이트와 패키지 export 검사를 통과한
뒤 `@opnay/city-ds-react`만 비공개 GitHub Package로 배포합니다. CI 인증에는 저장소의
`GITHUB_TOKEN`을 사용하므로 별도 배포 secret은 필요하지 않습니다.
