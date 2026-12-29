import { FileText, Folder } from 'lucide-react';
import { useState } from 'react';
import {
  TreeView,
  type TreeViewItem,
  type TreeViewSelectionMode,
} from '@opnay/city-ds-react/tree-view';

const items: TreeViewItem[] = [
  {
    id: 'src',
    label: 'src',
    icon: <Folder size={16} />,
    children: [
      { id: 'app', label: 'App.tsx', icon: <FileText size={16} /> },
      {
        id: 'components',
        label: 'components',
        icon: <Folder size={16} />,
        children: [{ id: 'button', label: 'Button.tsx', icon: <FileText size={16} /> }],
      },
    ],
  },
  { id: 'readme', label: 'README.md', icon: <FileText size={16} /> },
  { id: 'locked', label: 'registry.json', icon: <FileText size={16} />, disabled: true },
];

export default function FilesExample({
  density = 'comfortable',
  selectionMode = 'single',
}: {
  density?: 'comfortable' | 'compact';
  selectionMode?: TreeViewSelectionMode;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>(['app']);
  const [activated, setActivated] = useState('없음');

  return (
    <div className="w-full max-w-sm space-y-2">
      <TreeView.Root
        aria-label="프로젝트 파일"
        items={items}
        density={density}
        selectionMode={selectionMode}
        defaultExpandedIds={['src']}
        selectedIds={selectedIds}
        onSelectedIdsChange={setSelectedIds}
        onItemActivate={(item) => setActivated(item.label)}
      />
      <p className="city-text-caption text-city-muted-foreground" role="status">
        선택: {selectionMode === 'none' ? '사용하지 않음' : selectedIds.join(', ') || '없음'} ·
        열기: {activated}
      </p>
    </div>
  );
}
