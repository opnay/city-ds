import { Ellipsis, FileText, Folder } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@opnay/city-ds-react/button';
import { ContextMenu } from '@opnay/city-ds-react/context-menu';
import { Menu } from '@opnay/city-ds-react/menu';
import { TreeView, type TreeViewItem } from '@opnay/city-ds-react/tree-view';

const items: TreeViewItem[] = [
  {
    id: 'folder',
    label: '문서 폴더',
    icon: <Folder size={16} />,
    children: [{ id: 'file', label: '회의록', icon: <FileText size={16} /> }],
  },
  { id: 'memo', label: '메모', icon: <FileText size={16} /> },
];

const commands = (item: TreeViewItem) =>
  item.children?.length ? ['새 파일', '폴더 이름 변경'] : ['파일 이름 변경', '복제'];

export default function ContextExample() {
  const treeRef = useRef<HTMLDivElement>(null);
  const [selectedIds, setSelectedIds] = useState(['folder']);
  const [lastAction, setLastAction] = useState('없음');
  const selected = [...items, ...(items[0]?.children ?? [])].find(
    (item) => item.id === selectedIds[0],
  );
  const run = (item: TreeViewItem, action: string) => setLastAction(`${item.label}: ${action}`);

  return (
    <div className="w-full max-w-sm space-y-2">
      <TreeView.Root
        ref={treeRef}
        aria-label="문서 탐색"
        items={items}
        defaultExpandedIds={['folder']}
        selectedIds={selectedIds}
        onSelectedIdsChange={setSelectedIds}
        renderItem={(item, state, row) => (
          <ContextMenu.Root disabled={state.disabled}>
            <ContextMenu.Trigger render={row} />
            <ContextMenu.Portal>
              <ContextMenu.Positioner>
                <ContextMenu.Popup aria-label={`${item.label} 명령`} finalFocus={treeRef}>
                  {commands(item).map((action) => (
                    <ContextMenu.Item key={action} onClick={() => run(item, action)}>
                      {action}
                    </ContextMenu.Item>
                  ))}
                </ContextMenu.Popup>
              </ContextMenu.Positioner>
            </ContextMenu.Portal>
          </ContextMenu.Root>
        )}
      />
      {selected && (
        <Menu.Root>
          <Menu.Trigger
            aria-label={`${selected.label} 작업 더 보기`}
            render={<Button variant="outline" size="sm" />}
          >
            {selected.label} 작업 <Ellipsis size={16} aria-hidden="true" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner>
              <Menu.Popup aria-label={`${selected.label} 명령`}>
                {commands(selected).map((action) => (
                  <Menu.Item key={action} onClick={() => run(selected, action)}>
                    {action}
                  </Menu.Item>
                ))}
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      )}
      <p className="city-text-caption text-city-muted-foreground" role="status">
        마지막 명령: {lastAction}
      </p>
    </div>
  );
}
