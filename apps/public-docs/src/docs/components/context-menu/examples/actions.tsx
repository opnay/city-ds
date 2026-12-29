import { useState } from 'react';
import { Ellipsis, FileText } from 'lucide-react';
import { Button } from '@opnay/city-ds-react/button';
import { ContextMenu } from '@opnay/city-ds-react/context-menu';
import { Menu } from '@opnay/city-ds-react/menu';

const actions = [
  { label: '이름 변경', variant: 'default' },
  { label: '복제', variant: 'default' },
  { label: '삭제', variant: 'destructive' },
] as const;

export default function ContextMenuActionsExample({
  density = 'comfortable',
}: {
  density?: 'comfortable' | 'compact';
}) {
  const [lastAction, setLastAction] = useState('없음');

  return (
    <div className="w-full max-w-sm space-y-2">
      <div className="flex items-center gap-2">
        <ContextMenu.Root density={density}>
          <ContextMenu.Trigger
            aria-label="프로젝트 파일"
            className="flex min-w-0 flex-1 items-center gap-3 rounded-city-md border border-dashed border-city-border p-4 outline-none focus-visible:ring-2 focus-visible:ring-city-ring"
            role="group"
            tabIndex={0}
          >
            <FileText aria-hidden="true" size={20} />
            <div className="min-w-0">
              <p className="city-text-supporting font-medium">project.txt</p>
              <p className="city-text-caption text-city-muted-foreground">
                우클릭 또는 길게 누르기
              </p>
            </div>
          </ContextMenu.Trigger>
          <ContextMenu.Portal>
            <ContextMenu.Positioner>
              <ContextMenu.Popup aria-label="파일 명령">
                {actions.map(({ label, variant }) => (
                  <ContextMenu.Item
                    key={label}
                    onClick={() => setLastAction(label)}
                    variant={variant}
                  >
                    {label}
                  </ContextMenu.Item>
                ))}
              </ContextMenu.Popup>
            </ContextMenu.Positioner>
          </ContextMenu.Portal>
        </ContextMenu.Root>
        <Menu.Root density={density}>
          <Menu.Trigger
            aria-label="파일 작업 더 보기"
            render={<Button variant="outline" size="md" />}
          >
            <Ellipsis aria-hidden="true" size={16} />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner>
              <Menu.Popup aria-label="파일 명령">
                {actions.map(({ label, variant }) => (
                  <Menu.Item key={label} onClick={() => setLastAction(label)} variant={variant}>
                    {label}
                  </Menu.Item>
                ))}
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>
      <p className="city-text-caption text-city-muted-foreground" role="status">
        마지막 명령: {lastAction}
      </p>
    </div>
  );
}
