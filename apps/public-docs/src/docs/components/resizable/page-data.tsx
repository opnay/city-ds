import ResizableWorkspaceExample from './examples/workspace';
import workspaceSource from './examples/workspace.tsx?raw';
import ResizableControlledExample from './examples/controlled';
import controlledSource from './examples/controlled.tsx?raw';
import type { ComponentPageData } from '../../types';
import type { PreviewOptionProps } from '../../preview-playgrounds/types';

function Preview({ orientation }: PreviewOptionProps) {
  return (
    <ResizableWorkspaceExample
      orientation={orientation === 'vertical' ? 'vertical' : 'horizontal'}
    />
  );
}

export const pageData = {
  featuredExampleId: 'resizable-workspace',
  widePreviewIds: ['resizable-workspace', 'resizable-controlled'],
  api: [
    {
      name: 'Resizable.Root orientation',
      type: "'horizontal' | 'vertical'",
      defaultValue: "'horizontal'",
      description: '두 패널을 좌우 또는 상하로 배치합니다.',
    },
    {
      name: 'Resizable.Root size / defaultSize',
      type: 'number',
      defaultValue: '50',
      description:
        '핸들을 제외한 가용 공간 중 첫 번째 패널의 비율(%)입니다. size는 controlled 값입니다.',
    },
    {
      name: 'Resizable.Root minSize / maxSize / step',
      type: 'number',
      defaultValue: '10 / 90 / 5',
      description: '첫 번째 패널의 최소·최대 비율과 방향키의 이동 간격(%p)입니다.',
    },
    {
      name: 'Resizable.Root onSizeChange / onSizeChangeEnd',
      type: '(size: number) => void',
      description: '조절 중 변경 및 완료된 크기를 각각 전달합니다. 저장은 소비 앱에서 처리합니다.',
    },
    {
      name: 'Resizable.Root disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: '현재 크기를 유지하며 조절을 비활성화합니다.',
    },
    {
      name: 'Resizable.Panel',
      type: 'div props + render',
      description: '조절 대상입니다. 첫 번째 Panel, Handle, 두 번째 Panel 순으로 배치합니다.',
    },
    {
      name: 'Resizable.Handle',
      type: 'div props + render',
      description:
        '드래그와 키보드 조절이 가능한 구분선입니다. 접근성 이름과 첫 패널의 aria-controls를 지정합니다.',
    },
  ],
  examples: [
    {
      Component: Preview,
      configurable: true,
      coverage: [
        { axis: 'orientation', values: ['horizontal', 'vertical'] },
        { axis: 'control', values: ['uncontrolled'] },
      ],
      description: '프로젝트 사이드바와 본문의 너비 또는 높이를 조절합니다.',
      id: 'resizable-workspace',
      filename: 'workspace.tsx',
      source: workspaceSource,
      title: '작업 공간',
    },
    {
      Component: ResizableControlledExample,
      coverage: [{ axis: 'control', values: ['controlled'] }],
      description: '앱에서 현재 크기와 조절 완료 값을 관리합니다.',
      id: 'resizable-controlled',
      filename: 'controlled.tsx',
      source: controlledSource,
      title: 'Controlled 크기',
    },
  ],
  optionAxes: [
    { name: 'orientation', defaultValue: 'horizontal', values: ['horizontal', 'vertical'] },
    { name: 'control', defaultValue: 'uncontrolled', values: ['controlled', 'uncontrolled'] },
  ],
  previewOptionAxes: [
    { name: 'orientation', defaultValue: 'horizontal', values: ['horizontal', 'vertical'] },
  ],
} satisfies ComponentPageData;
