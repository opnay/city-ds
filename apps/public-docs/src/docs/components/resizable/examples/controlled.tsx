import { useId, useState } from 'react';
import { Resizable } from '@opnay/city-ds-react/resizable';
import { Button } from '@opnay/city-ds-react/button';

export default function ResizableControlledExample() {
  const id = useId();
  const [size, setSize] = useState(40);
  const [committedSize, setCommittedSize] = useState(40);

  function reset() {
    setSize(40);
    setCommittedSize(40);
  }

  return (
    <div className="grid w-full gap-3">
      <div className="flex items-center justify-between gap-2">
        <p role="status" className="city-text-caption text-city-muted-foreground">
          확정된 너비: {Math.round(committedSize)}%
        </p>
        <Button size="sm" variant="outline" onClick={reset}>
          초기 크기
        </Button>
      </div>
      <Resizable.Root
        size={size}
        minSize={25}
        maxSize={75}
        onSizeChange={setSize}
        onSizeChangeEnd={setCommittedSize}
        className="h-40 w-full rounded-city-md border border-city-border"
      >
        <Resizable.Panel id={id} className="bg-city-surface-raised p-3">
          <h3 className="city-text-supporting font-medium">문서</h3>
        </Resizable.Panel>
        <Resizable.Handle aria-label="문서 영역 크기" aria-controls={id} />
        <Resizable.Panel className="p-3">
          <h3 className="city-text-supporting font-medium">미리보기</h3>
        </Resizable.Panel>
      </Resizable.Root>
    </div>
  );
}
