import { useId } from 'react';
import { Canvas } from '@opnay/city-ds-react/canvas';
import { Graph } from '@opnay/city-ds-react/graph';

export default function StaticDiagramExample() {
  const markerId = useId();

  return (
    <Canvas.Root
      render={<figure />}
      aria-label="입력과 출력이 연결된 다이어그램"
      style={{ width: '100%' }}
    >
      <Canvas.Viewport
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 3.5rem minmax(0, 1fr)',
          alignItems: 'center',
          padding: '1rem',
        }}
      >
        <Canvas.Background grid="lines" />
        <Graph.Node selected>
          <Graph.NodeHeader>입력</Graph.NodeHeader>
          <Graph.NodeBody>요청</Graph.NodeBody>
          <Graph.Port
            connected
            aria-hidden="true"
            className="absolute end-0 top-1/2 translate-x-1/2 -translate-y-1/2"
          />
        </Graph.Node>
        <div className="relative">
          <svg viewBox="0 0 56 40" aria-hidden="true">
            <defs>
              <marker
                id={markerId}
                viewBox="0 0 6 6"
                refX="5"
                refY="3"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 0 L 6 3 L 0 6 Z" fill="var(--city-graph-edge-selected-color)" />
              </marker>
            </defs>
            <Graph.Edge d="M 0 20 H 55" selected markerEnd={`url(#${markerId})`} />
          </svg>
          <Graph.EdgeLabel
            selected
            className="absolute start-1/2 top-0 -translate-x-1/2 -translate-y-1/2"
          >
            연결
          </Graph.EdgeLabel>
        </div>
        <Graph.Node>
          <Graph.NodeHeader>출력</Graph.NodeHeader>
          <Graph.NodeBody>결과</Graph.NodeBody>
          <Graph.Port
            connected
            aria-hidden="true"
            className="absolute start-0 top-1/2 -translate-x-1/2 -translate-y-1/2"
          />
        </Graph.Node>
      </Canvas.Viewport>
    </Canvas.Root>
  );
}
