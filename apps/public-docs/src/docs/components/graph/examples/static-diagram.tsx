import { useId } from 'react';
import { Canvas } from '@opnay/city-ds-react/canvas';
import { Graph } from '@opnay/city-ds-react/graph';

function Connection({ selected = false }: { selected?: boolean }) {
  const markerId = useId();
  return (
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
            <path d="M 0 0 L 6 3 L 0 6 Z" fill="var(--city-graph-edge-color)" />
          </marker>
        </defs>
        <Graph.Edge d="M 0 20 H 55" selected={selected} markerEnd={`url(#${markerId})`} />
      </svg>
      {selected && (
        <Graph.EdgeLabel
          selected
          className="absolute start-1/2 top-0 -translate-x-1/2 -translate-y-1/2"
        >
          요청
        </Graph.EdgeLabel>
      )}
    </div>
  );
}

export default function StaticDiagramExample() {
  return (
    <Canvas.Root
      render={<figure />}
      aria-label="입력에서 처리, 출력으로 연결된 다이어그램"
      style={{ width: '100%' }}
    >
      <Canvas.Viewport
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 7rem) 2rem minmax(0, 10.25rem) 2rem minmax(0, 7rem)',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '1rem',
        }}
      >
        <Canvas.Background grid="lines" />
        <Graph.Node selected>
          <Graph.NodeHeader>입력</Graph.NodeHeader>
          <Graph.Port
            connected
            aria-hidden="true"
            className="absolute end-0 top-1/2 translate-x-1/2 -translate-y-1/2"
          />
        </Graph.Node>
        <Connection selected />
        <Graph.Node>
          <Graph.NodeHeader>처리</Graph.NodeHeader>
          <Graph.NodeBody>요청 검증</Graph.NodeBody>
          <Graph.Port
            connected
            aria-hidden="true"
            className="absolute start-0 top-1/2 -translate-x-1/2 -translate-y-1/2"
          />
          <Graph.Port
            connected
            aria-hidden="true"
            className="absolute end-0 top-1/2 translate-x-1/2 -translate-y-1/2"
          />
        </Graph.Node>
        <Connection />
        <Graph.Node>
          <Graph.NodeHeader>출력</Graph.NodeHeader>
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
