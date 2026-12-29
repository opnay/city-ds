import actionsSource from './examples/actions.tsx?raw';
import ContextMenuActionsExample from './examples/actions';
import canvasSource from './examples/canvas.tsx?raw';
import CanvasContextMenuExample from './examples/canvas';
import type { ComponentPageData } from '../../types';

export const pageData = {
  featuredExampleId: 'context-menu-actions',
  api: [
    {
      name: 'Root.density',
      type: "'comfortable' | 'compact'",
      description: 'Menu와 동일한 밀도를 사용하며 상위 DensityProvider에서 상속할 수 있습니다.',
    },
    {
      name: 'Root.open / onOpenChange',
      type: 'boolean / callback',
      description: '열림 상태를 제어합니다.',
    },
    {
      name: 'Trigger.render',
      type: 'ReactElement | render function',
      description: '기본 div 대신 우클릭 또는 길게 누를 영역을 합성합니다.',
    },
    {
      name: 'Positioner.anchor',
      type: 'Element | VirtualElement | ref | callback',
      description: '별도의 기준 요소를 지정합니다. 기본적으로 포인터 위치에 메뉴를 표시합니다.',
    },
    {
      name: 'Item / LinkItem.variant',
      type: "'default' | 'destructive'",
      defaultValue: "'default'",
      description: '되돌리기 어려운 명령을 파괴적 항목으로 구분합니다.',
    },
    {
      name: 'Popup.finalFocus',
      type: 'boolean | ref | callback',
      description: '닫힌 뒤 포커스를 이동할 요소를 지정합니다.',
    },
  ],
  widePreviewIds: ['context-menu-canvas'],
  examples: [
    {
      Component: ContextMenuActionsExample,
      configurable: true,
      coverage: [
        { axis: 'density', values: ['comfortable', 'compact'] },
        { axis: 'scope', values: ['single'] },
        { axis: 'variant', values: ['default', 'destructive'] },
      ],
      description:
        '파일 영역을 우클릭하거나 길게 누르세요. 더 보기 버튼에서도 같은 명령을 실행할 수 있습니다.',
      id: 'context-menu-actions',
      filename: 'actions.tsx',
      source: actionsSource,
      title: '파일 명령',
    },
    {
      Component: CanvasContextMenuExample,
      coverage: [{ axis: 'scope', values: ['nested'] }],
      description:
        '캔버스의 빈 영역과 각 노드에서 서로 다른 명령을 엽니다. 각 대상의 더 보기 버튼도 같은 명령을 제공합니다.',
      id: 'context-menu-canvas',
      filename: 'canvas.tsx',
      source: canvasSource,
      title: '캔버스와 노드의 독립 문맥',
    },
  ],
  optionAxes: [
    { name: 'scope', values: ['single', 'nested'] },
    {
      control: 'segmented',
      name: 'density',
      defaultValue: 'comfortable',
      values: ['comfortable', 'compact'],
    },
    { name: 'variant', defaultValue: 'default', values: ['default', 'destructive'] },
  ],
  previewOptionAxes: [
    {
      control: 'segmented',
      name: 'density',
      defaultValue: 'comfortable',
      values: ['comfortable', 'compact'],
    },
  ],
} satisfies ComponentPageData;
