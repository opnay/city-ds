import {
  Canvas,
  type CanvasGrid,
  type CanvasOverlayOrientation,
  type CanvasOverlayPosition,
} from '@opnay/city-ds-react/canvas';
import { Button } from '@opnay/city-ds-react/button';
import { Panel } from '@opnay/city-ds-react/panel';
import { Grid2X2, Grip, Minus } from 'lucide-react';
import { useState } from 'react';

export default function WorkspaceExample({
  position = 'bottom-start',
  orientation = 'horizontal',
}: {
  position?: CanvasOverlayPosition;
  orientation?: CanvasOverlayOrientation;
}) {
  const [mode, setMode] = useState<CanvasGrid>('dots');

  return (
    <Canvas.Root
      render={<section />}
      aria-label="편집 작업 공간"
      className="w-full"
      style={{ height: 320 }}
    >
      <Canvas.Viewport>
        <Canvas.Background grid={mode} />
        <div className="absolute inset-0 grid place-items-center">
          <Canvas.Panel className="grid gap-2">
            <Panel.Root>
              <Panel.Header>
                <span className="city-text-supporting font-medium">작업 영역</span>
              </Panel.Header>
              <Panel.Body className="city-text-caption text-city-muted-foreground">
                여기에 편집기 콘텐츠를 배치해요.
              </Panel.Body>
            </Panel.Root>
          </Canvas.Panel>
        </div>
        <Canvas.Overlay
          position={position}
          orientation={orientation}
          render={<Canvas.Panel className="gap-1 p-1" />}
        >
          <Button
            iconOnly
            variant={mode === 'dots' ? 'secondary' : 'ghost'}
            aria-label="점 격자"
            aria-pressed={mode === 'dots'}
            onClick={() => setMode('dots')}
          >
            <Grip size={16} aria-hidden="true" />
          </Button>
          <Button
            iconOnly
            variant={mode === 'lines' ? 'secondary' : 'ghost'}
            aria-label="선 격자"
            aria-pressed={mode === 'lines'}
            onClick={() => setMode('lines')}
          >
            <Grid2X2 size={16} aria-hidden="true" />
          </Button>
          <Button
            iconOnly
            variant={mode === 'none' ? 'secondary' : 'ghost'}
            aria-label="격자 숨기기"
            aria-pressed={mode === 'none'}
            onClick={() => setMode('none')}
          >
            <Minus size={16} aria-hidden="true" />
          </Button>
        </Canvas.Overlay>
      </Canvas.Viewport>
    </Canvas.Root>
  );
}
