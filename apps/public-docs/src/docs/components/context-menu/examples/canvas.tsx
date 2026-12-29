import { useRef, useState } from 'react';
import { Ellipsis } from 'lucide-react';
import { Button } from '@opnay/city-ds-react/button';
import { Canvas } from '@opnay/city-ds-react/canvas';
import { ContextMenu } from '@opnay/city-ds-react/context-menu';
import { Graph } from '@opnay/city-ds-react/graph';
import { Menu } from '@opnay/city-ds-react/menu';

const canvasActions = ['노드 추가', '화면 맞춤'];
const nodeActions = ['복제', '삭제'];
const targets = {
  canvas: '캔버스',
  input: '입력 노드',
  process: '처리 노드',
} as const;
type Target = keyof typeof targets;

function VisibleActions({
  target,
  actions,
  onAction,
}: {
  target: string;
  actions: string[];
  onAction: (action: string) => void;
}) {
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={`${target} 작업 더 보기`}
        render={<Button variant="ghost" size="sm" iconOnly />}
      >
        <Ellipsis aria-hidden="true" size={16} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner>
          <Menu.Popup aria-label={`${target} 명령`}>
            {actions.map((action) => (
              <Menu.Item key={action} onClick={() => onAction(action)}>
                {action}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

function Node({
  id,
  onAction,
}: {
  id: Exclude<Target, 'canvas'>;
  onAction: (target: Target, action: string) => void;
}) {
  const trigger = useRef<HTMLDivElement>(null);
  const name = targets[id];
  const run = (action: string) => onAction(id, action);

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger
        ref={trigger}
        render={<Graph.Node />}
        className="min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-city-ring"
        role="group"
        aria-label={name}
        tabIndex={0}
      >
        <Graph.NodeHeader>
          <span className="flex-1">{name}</span>
          <VisibleActions target={name} actions={nodeActions} onAction={run} />
        </Graph.NodeHeader>
        <Graph.NodeBody>우클릭 또는 길게 누르기</Graph.NodeBody>
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Positioner>
          <ContextMenu.Popup aria-label={`${name} 명령`} finalFocus={trigger}>
            {nodeActions.map((action) => (
              <ContextMenu.Item key={action} onClick={() => run(action)}>
                {action}
              </ContextMenu.Item>
            ))}
          </ContextMenu.Popup>
        </ContextMenu.Positioner>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}

export default function CanvasContextMenuExample() {
  const trigger = useRef<HTMLDivElement>(null);
  const [lastAction, setLastAction] = useState('없음');
  const run = (target: Target, action: string) => setLastAction(`${targets[target]}: ${action}`);

  return (
    <div className="w-full max-w-lg space-y-2">
      <div className="flex items-center justify-between">
        <span className="city-text-supporting font-medium">작업 공간</span>
        <VisibleActions
          target="캔버스"
          actions={canvasActions}
          onAction={(action) => run('canvas', action)}
        />
      </div>
      <Canvas.Root className="h-48">
        <ContextMenu.Root>
          <ContextMenu.Trigger
            ref={trigger}
            render={<Canvas.Viewport />}
            role="group"
            aria-label="캔버스"
            tabIndex={0}
            className="outline-none focus-visible:ring-2 focus-visible:ring-city-ring focus-visible:ring-inset"
          >
            <Canvas.Background />
            <div
              className="relative grid gap-3 p-4"
              style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
            >
              <Node id="input" onAction={run} />
              <Node id="process" onAction={run} />
            </div>
          </ContextMenu.Trigger>
          <ContextMenu.Portal>
            <ContextMenu.Positioner>
              <ContextMenu.Popup aria-label="캔버스 명령" finalFocus={trigger}>
                {canvasActions.map((action) => (
                  <ContextMenu.Item key={action} onClick={() => run('canvas', action)}>
                    {action}
                  </ContextMenu.Item>
                ))}
              </ContextMenu.Popup>
            </ContextMenu.Positioner>
          </ContextMenu.Portal>
        </ContextMenu.Root>
      </Canvas.Root>
      <p className="city-text-caption text-city-muted-foreground" role="status">
        마지막 명령: {lastAction}
      </p>
    </div>
  );
}
