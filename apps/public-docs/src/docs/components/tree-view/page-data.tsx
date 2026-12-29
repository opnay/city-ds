import FilesExample from './examples/files';
import filesSource from './examples/files.tsx?raw';
import ContextExample from './examples/context';
import contextSource from './examples/context.tsx?raw';
import type { ComponentPageData } from '../../types';

export const pageData = {
  featuredExampleId: 'tree-view-files',
  api: [
    {
      name: 'Root.items',
      type: 'TreeViewItem[]',
      description: '고유 ID, 이름, 선택적 아이콘·자식·비활성 상태를 가진 항목입니다.',
    },
    {
      name: 'Root.expandedIds / defaultExpandedIds',
      type: 'string[]',
      description: '펼친 가지를 제어하거나 초기화합니다. onExpandedIdsChange로 변경을 받습니다.',
    },
    {
      name: 'Root.selectionMode',
      type: "'none' | 'single' | 'multiple'",
      defaultValue: "'single'",
      description: '선택을 사용하지 않거나 단일·다중 선택을 허용합니다.',
    },
    {
      name: 'Root.selectedIds / defaultSelectedIds',
      type: 'string[]',
      description: '선택 항목을 제어하거나 초기화합니다. onSelectedIdsChange로 변경을 받습니다.',
    },
    {
      name: 'Root.onItemActivate',
      type: '(item) => void',
      description:
        'Enter 또는 단일 선택에서 더블 클릭으로 활성화합니다. 선택 없음에서는 클릭으로도 실행합니다.',
    },
    {
      name: 'Root.renderItem',
      type: '(item, state, row) => ReactNode',
      description: '항목의 기본 행을 보존해 ContextMenu 등과 합성합니다.',
    },
    {
      name: 'Root.density',
      type: "'comfortable' | 'compact'",
      description: '행 밀도를 지정하며 DensityProvider에서 상속합니다.',
    },
  ],
  examples: [
    {
      Component: FilesExample,
      configurable: true,
      coverage: [
        { axis: 'density', values: ['comfortable', 'compact'] },
        { axis: 'selectionMode', values: ['none', 'single', 'multiple'] },
      ],
      id: 'tree-view-files',
      filename: 'files.tsx',
      source: filesSource,
      title: '프로젝트 파일',
      description: '파일과 폴더를 탐색하고 펼침·선택·활성화를 구분합니다.',
    },
    {
      Component: ContextExample,
      coverage: [{ axis: 'composition', values: ['context-menu'] }],
      id: 'tree-view-context',
      filename: 'context.tsx',
      source: contextSource,
      title: '대상별 문맥 메뉴',
      description:
        '폴더와 파일에 독립적인 메뉴를 합성하고 선택 항목의 명시적인 작업 버튼을 제공합니다.',
    },
  ],
  optionAxes: [
    {
      name: 'density',
      control: 'segmented',
      defaultValue: 'comfortable',
      values: ['comfortable', 'compact'],
    },
    {
      name: 'selectionMode',
      control: 'segmented',
      defaultValue: 'single',
      values: ['none', 'single', 'multiple'],
    },
    { name: 'composition', values: ['context-menu'] },
  ],
  previewOptionAxes: [
    {
      name: 'density',
      control: 'segmented',
      defaultValue: 'comfortable',
      values: ['comfortable', 'compact'],
    },
    {
      name: 'selectionMode',
      control: 'segmented',
      defaultValue: 'single',
      values: ['none', 'single', 'multiple'],
    },
  ],
} satisfies ComponentPageData;
