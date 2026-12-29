import WorkflowExample from './examples/workflow';
import workflowSource from './examples/workflow.tsx?raw';
import workflowStyles from './examples/workflow.css?raw';
import StaticDiagramExample from './examples/static-diagram';
import staticDiagramSource from './examples/static-diagram.tsx?raw';
import { isEnabled, type PreviewOptionProps } from '../../preview-playgrounds/types';
import type { ComponentPageData } from '../../types';

function Preview({ minimap }: PreviewOptionProps) {
  return <WorkflowExample minimap={isEnabled(minimap)} />;
}

export const pageData = {
  featuredExampleId: 'graph-workflow',
  widePreviewIds: ['graph-workflow', 'graph-static'],
  api: [
    {
      name: 'Graph.Node',
      type: 'div props + render',
      description: '노드의 시각적 표면입니다. 크기와 좌표는 외부에서 정합니다.',
    },
    {
      name: 'Graph.Node selected / dragging',
      type: 'boolean',
      defaultValue: 'false',
      description:
        '선택 윤곽과 드래그 중인 표면을 표시합니다. 선택·드래그 동작은 엔진이 담당합니다.',
    },
    {
      name: 'Graph.NodeHeader / NodeBody',
      type: 'div props + render',
      description: 'Header만 사용하면 작은 노드, Body를 추가하면 분리선이 있는 상세 노드가 됩니다.',
    },
    {
      name: 'Graph.Port connected',
      type: 'boolean',
      defaultValue: 'false',
      description: '연결점 외관입니다. 좌표, 연결 제약, 포인터 및 키보드 동작은 엔진이 소유합니다.',
    },
    {
      name: 'Graph.Edge',
      type: 'SVG path props + selected',
      description:
        '소비자가 계산한 d와 markerEnd를 사용해 선을 표시합니다. 연결선 좌표와 클릭 영역을 생성하지 않습니다.',
    },
    {
      name: 'Graph.EdgeLabel',
      type: 'span props + render + selected',
      description: '노드 사이 연결의 이름과 선택 상태를 표시합니다.',
    },
    {
      name: 'city-graph-edge / city-graph-edge-selected',
      type: 'CSS class',
      description: '엔진이 소유하는 SVG 연결 경로의 기본·선택 외관입니다.',
    },
    {
      name: 'city-graph-resize-handle / city-graph-resize-line',
      type: 'CSS class',
      description: '엔진의 크기 조절 핸들과 표시선에 적용합니다.',
    },
  ],
  examples: [
    {
      Component: Preview,
      configurable: true,
      coverage: [
        { axis: 'usage', values: ['interactive'] },
        { axis: 'minimap', values: ['true', 'false'] },
      ],
      description:
        'React Flow가 선택, 연결, 드래그, 크기 및 화면 이동을 처리하며 City DS가 공통 표면을 제공합니다.',
      id: 'graph-workflow',
      files: [
        { filename: 'workflow.tsx', language: 'tsx', source: workflowSource },
        { filename: 'workflow.css', language: 'css', source: workflowStyles },
      ],
      title: '워크플로 편집기',
    },
    {
      Component: StaticDiagramExample,
      coverage: [{ axis: 'usage', values: ['static'] }],
      description: '그래프 엔진 없이 읽기 전용 다이어그램을 조합합니다.',
      id: 'graph-static',
      filename: 'static-diagram.tsx',
      source: staticDiagramSource,
      title: '읽기 전용 다이어그램',
    },
  ],
  optionAxes: [
    { name: 'usage', defaultValue: 'interactive', values: ['interactive', 'static'] },
    { name: 'minimap', control: 'switch', defaultValue: 'true', values: ['true', 'false'] },
  ],
  previewOptionAxes: [
    { name: 'minimap', control: 'switch', defaultValue: 'true', values: ['true', 'false'] },
  ],
} satisfies ComponentPageData;
