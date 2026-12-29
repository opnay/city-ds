import { useId } from 'react';
import { Resizable, type ResizableOrientation } from '@opnay/city-ds-react/resizable';

export default function ResizableWorkspaceExample({
  orientation = 'horizontal',
}: {
  orientation?: ResizableOrientation;
}) {
  const id = useId();
  return (
    <Resizable.Root
      orientation={orientation}
      defaultSize={35}
      minSize={20}
      maxSize={65}
      className="h-64 w-full rounded-city-md border border-city-border"
    >
      <Resizable.Panel id={id} className="grid content-start gap-2 bg-city-surface-raised p-3">
        <h3 className="city-text-supporting font-medium">프로젝트</h3>
        <ul className="city-text-caption grid gap-2 text-city-muted-foreground">
          <li>대시보드</li>
          <li>디자인 시스템</li>
          <li>작업 기록</li>
        </ul>
      </Resizable.Panel>
      <Resizable.Handle aria-label="프로젝트 영역 크기" aria-controls={id} />
      <Resizable.Panel className="grid content-start gap-2 p-3">
        <h3 className="city-text-supporting font-medium">작업 기록</h3>
        <p className="city-text-caption text-city-muted-foreground">
          두 영역 사이의 구분선을 드래그하거나 방향키로 조절해요.
        </p>
      </Resizable.Panel>
    </Resizable.Root>
  );
}
