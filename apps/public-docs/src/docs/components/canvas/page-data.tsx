import { CANVAS_OVERLAY_POSITIONS } from '@opnay/city-ds-react/canvas';
import type { PreviewOptionProps } from '../../preview-playgrounds/types';
import WorkspaceExample from './examples/workspace';
import workspaceSource from './examples/workspace.tsx?raw';
import type { ComponentPageData } from '../../types';

function Preview({ position, orientation }: PreviewOptionProps) {
  return (
    <WorkspaceExample
      position={CANVAS_OVERLAY_POSITIONS.find((item) => item === position) ?? 'bottom-start'}
      orientation={orientation === 'vertical' ? 'vertical' : 'horizontal'}
    />
  );
}

export const pageData = {
  featuredExampleId: 'canvas-workspace',
  widePreviewIds: ['canvas-workspace'],
  api: [
    {
      name: 'Canvas.Root',
      type: 'div props + render',
      description: '외부 크기를 소비자가 정하는 작업 공간입니다.',
    },
    {
      name: 'Canvas.Viewport',
      type: 'div props + render',
      description: '편집 대상과 오버레이를 포함하는, 잘리는 영역입니다.',
    },
    {
      name: 'Canvas.Background grid',
      type: "'dots' | 'lines' | 'none'",
      defaultValue: "'dots'",
      description: '시각적인 격자만 제공합니다. 편집 좌표를 변경하지 않습니다.',
    },
    {
      name: 'Canvas.Overlay position',
      type: "'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end'",
      defaultValue: "'top-start'",
      description: 'Viewport를 기준으로 부동 도구, 미니맵 또는 상태 표시를 고정합니다.',
    },
    {
      name: 'Canvas.Overlay orientation',
      type: "'horizontal' | 'vertical'",
      defaultValue: "'horizontal'",
      description: '오버레이의 직접 자식을 가로 또는 세로로 배치합니다. 위치와 별개로 지정합니다.',
    },
    {
      name: 'Canvas.Panel',
      type: 'div props + render',
      description: '부동 도구, 속성 및 미니맵의 공통 표면입니다.',
    },
  ],
  examples: [
    {
      Component: Preview,
      configurable: true,
      coverage: [
        { axis: 'grid', values: ['dots', 'lines', 'none'] },
        { axis: 'position', values: CANVAS_OVERLAY_POSITIONS },
        { axis: 'orientation', values: ['horizontal', 'vertical'] },
      ],
      description:
        '격자와 도구 표면을 조합합니다. 실제 노드 편집은 Graph 예제에서 확인할 수 있습니다.',
      id: 'canvas-workspace',
      filename: 'workspace.tsx',
      source: workspaceSource,
      title: '작업 공간',
    },
  ],
  optionAxes: [
    { name: 'grid', defaultValue: 'dots', values: ['dots', 'lines', 'none'] },
    { name: 'position', defaultValue: 'bottom-start', values: CANVAS_OVERLAY_POSITIONS },
    { name: 'orientation', defaultValue: 'horizontal', values: ['horizontal', 'vertical'] },
  ],
  previewOptionAxes: [
    { name: 'position', defaultValue: 'bottom-start', values: CANVAS_OVERLAY_POSITIONS },
    { name: 'orientation', defaultValue: 'horizontal', values: ['horizontal', 'vertical'] },
  ],
} satisfies ComponentPageData;
