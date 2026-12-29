import { useId, useState, type CSSProperties } from 'react';
import {
  addEdge,
  Background,
  BackgroundVariant,
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  Handle,
  MarkerType,
  MiniMap,
  NodeResizer,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodeConnections,
  useNodesState,
  useReactFlow,
  useViewport,
  type Connection,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/base.css';
import './workflow.css';
import { Canvas } from '@opnay/city-ds-react/canvas';
import { Graph } from '@opnay/city-ds-react/graph';
import { Button } from '@opnay/city-ds-react/button';
import { Field } from '@opnay/city-ds-react/field';
import { Input } from '@opnay/city-ds-react/input';
import { Panel } from '@opnay/city-ds-react/panel';
import { Toolbar } from '@opnay/city-ds-react/toolbar';
import { Maximize, Hand, Minus, Network, Plus, Zap } from 'lucide-react';

type WorkflowNode = Node<{ title: string; description?: string }, 'city'>;
type WorkflowEdge = Edge<{ label?: string }, 'city'>;

const GRID_SIZE = 20;
const SNAP_GRID: [number, number] = [GRID_SIZE, GRID_SIZE];

const initialNodes: WorkflowNode[] = [
  {
    id: 'start',
    type: 'city',
    position: { x: 0, y: 0 },
    width: 112,
    height: 40,
    data: { title: '입력' },
    ariaLabel: '입력 노드',
  },
  {
    id: 'process',
    type: 'city',
    position: { x: GRID_SIZE * 11, y: 0 },
    width: 164,
    height: 92,
    data: { title: '처리', description: '요청 검증' },
    ariaLabel: '처리 노드',
  },
  {
    id: 'finish',
    type: 'city',
    position: { x: GRID_SIZE * 22, y: 0 },
    width: 112,
    height: 40,
    data: { title: '완료' },
    ariaLabel: '완료 노드',
  },
];

const marker = { type: MarkerType.ArrowClosed, color: 'var(--city-graph-edge-color)' };

const initialEdges: WorkflowEdge[] = [
  {
    id: 'start-process',
    type: 'city',
    source: 'start',
    target: 'process',
    data: { label: '요청' },
    markerEnd: marker,
    ariaLabel: '입력에서 처리로 연결',
  },
];

function WorkflowCard({ data, selected, dragging }: NodeProps<WorkflowNode>) {
  const inputConnections = useNodeConnections({ handleType: 'target' });
  const outputConnections = useNodeConnections({ handleType: 'source' });
  return (
    <Graph.Node selected={selected} dragging={dragging} className="size-full">
      <Graph.NodeHeader>
        <Zap size={14} aria-hidden="true" />
        <span className="min-w-0 truncate">{data.title}</span>
      </Graph.NodeHeader>
      {data.description && <Graph.NodeBody>{data.description}</Graph.NodeBody>}
      <Graph.Port
        connected={inputConnections.length > 0}
        render={<Handle type="target" position={Position.Left} />}
      />
      <Graph.Port
        connected={outputConnections.length > 0}
        render={<Handle type="source" position={Position.Right} />}
      />
      <NodeResizer
        isVisible={selected}
        minWidth={data.description ? 144 : 96}
        minHeight={data.description ? 80 : 40}
        handleClassName="city-graph-resize-handle"
        lineClassName="city-graph-resize-line"
      />
    </Graph.Node>
  );
}

function WorkflowConnection({
  id,
  data,
  selected = false,
  markerEnd,
  interactionWidth = 20,
  ...position
}: EdgeProps<WorkflowEdge>) {
  const [path, labelX, labelY] = getBezierPath(position);
  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        {...(markerEnd === undefined ? {} : { markerEnd })}
        interactionWidth={interactionWidth}
        className={selected ? 'city-graph-edge city-graph-edge-selected' : 'city-graph-edge'}
      />
      {data?.label && (
        <EdgeLabelRenderer>
          <Graph.EdgeLabel
            selected={selected}
            className="pointer-events-none absolute"
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          >
            {data.label}
          </Graph.EdgeLabel>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const nodeTypes = { city: WorkflowCard };
const edgeTypes = { city: WorkflowConnection };

function WorkflowEditor({ minimap }: { minimap: boolean }) {
  const id = useId();
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [panMode, setPanMode] = useState(false);
  const { zoom } = useViewport();
  const flow = useReactFlow<WorkflowNode, WorkflowEdge>();
  const selectedNodes = nodes.filter((node) => node.selected);
  const [firstSelected, secondSelected] = selectedNodes;
  const selectedNode = selectedNodes.length === 1 ? firstSelected : undefined;

  function connect(connection: Connection) {
    setEdges((current) =>
      addEdge(
        {
          ...connection,
          type: 'city',
          markerEnd: marker,
          id: `${connection.source}-${connection.target}`,
        },
        current,
      ),
    );
  }

  return (
    <div className="grid w-full gap-3">
      <Canvas.Root aria-label="워크플로 편집기" render={<section />} style={{ height: 360 }}>
        <Canvas.Viewport>
          <ReactFlow<WorkflowNode, WorkflowEdge>
            id={id}
            className="city-workflow-example"
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={connect}
            nodesDraggable={!panMode}
            nodesConnectable={!panMode}
            elementsSelectable={!panMode}
            panOnDrag={panMode}
            selectionOnDrag={!panMode}
            multiSelectionKeyCode="Shift"
            zoomOnScroll={false}
            minZoom={0.3}
            maxZoom={1.8}
            snapToGrid
            snapGrid={SNAP_GRID}
            fitView
            fitViewOptions={{ padding: 0.18 }}
            attributionPosition="bottom-left"
            style={
              {
                '--xy-background-color': 'transparent',
                '--xy-selection-background-color': 'var(--city-canvas-selection-fill)',
                '--xy-selection-border': '1px solid var(--city-color-ring)',
                '--xy-connectionline-stroke': 'var(--city-graph-edge-selected-color)',
                '--xy-attribution-background-color': 'var(--city-color-surface-raised)',
                color: 'var(--city-color-foreground)',
              } as CSSProperties
            }
          >
            <Background
              color="var(--city-canvas-grid-color)"
              gap={GRID_SIZE}
              size={1.25}
              variant={BackgroundVariant.Dots}
            />
            {minimap && (
              <MiniMap
                ariaLabel="워크플로 미니맵"
                pannable
                zoomable
                width={112}
                height={72}
                className="rounded-city-md border border-city-border"
                bgColor="var(--city-color-surface-raised)"
                maskColor="var(--city-canvas-selection-fill)"
                maskStrokeColor="var(--city-color-ring)"
                nodeColor="var(--city-color-muted)"
                nodeStrokeColor="var(--city-color-muted-foreground)"
              />
            )}
          </ReactFlow>
          <Canvas.Overlay position="top-start">
            <Toolbar.Root
              aria-label="캔버스 도구"
              className="bg-city-surface-raised shadow-city-popup"
            >
              <Toolbar.Button
                aria-label="이동 도구"
                aria-pressed={panMode}
                variant={panMode ? 'secondary' : 'ghost'}
                onClick={() => setPanMode((value) => !value)}
              >
                <Hand size={16} aria-hidden="true" />
              </Toolbar.Button>
              <Toolbar.Separator />
              <Toolbar.Button
                aria-label="축소"
                disabled={zoom <= 0.3}
                onClick={() => {
                  void flow.zoomOut();
                }}
              >
                <Minus size={16} aria-hidden="true" />
              </Toolbar.Button>
              <output className="city-text-caption px-1 tabular-nums" aria-label="확대 비율">
                {Math.round(zoom * 100)}%
              </output>
              <Toolbar.Button
                aria-label="확대"
                disabled={zoom >= 1.8}
                onClick={() => {
                  void flow.zoomIn();
                }}
              >
                <Plus size={16} aria-hidden="true" />
              </Toolbar.Button>
              <Toolbar.Button
                aria-label="전체 보기"
                onClick={() => {
                  void flow.fitView({ padding: 0.18 });
                }}
              >
                <Maximize size={16} aria-hidden="true" />
              </Toolbar.Button>
            </Toolbar.Root>
          </Canvas.Overlay>
        </Canvas.Viewport>
      </Canvas.Root>
      <Canvas.Panel>
        <Panel.Root className="gap-3">
          <Panel.Header
            actions={
              <span role="status" aria-label="선택 상태" className="city-text-caption">
                {selectedNodes.length}개 노드 선택
              </span>
            }
          >
            <span className="city-text-supporting font-medium">속성</span>
          </Panel.Header>
          <Panel.Body>
            {selectedNode ? (
              <Field.Root>
                <Field.Label>노드 이름</Field.Label>
                <Input
                  value={selectedNode.data.title}
                  onValueChange={(title) =>
                    setNodes((current) =>
                      current.map((node) =>
                        node.id === selectedNode.id
                          ? { ...node, ariaLabel: `${title} 노드`, data: { ...node.data, title } }
                          : node,
                      ),
                    )
                  }
                />
              </Field.Root>
            ) : selectedNodes.length === 2 && firstSelected && secondSelected ? (
              <Button
                variant="outline"
                onClick={() =>
                  connect({
                    source: firstSelected.id,
                    target: secondSelected.id,
                    sourceHandle: null,
                    targetHandle: null,
                  })
                }
              >
                <Network size={16} aria-hidden="true" />
                {firstSelected.data.title}에서 {secondSelected.data.title}로 연결
              </Button>
            ) : (
              <p className="city-text-caption text-city-muted-foreground">
                노드를 선택해 속성을 편집하거나 두 노드를 선택해 연결해요.
              </p>
            )}
          </Panel.Body>
        </Panel.Root>
      </Canvas.Panel>
    </div>
  );
}

export default function WorkflowExample({ minimap = true }: { minimap?: boolean }) {
  return (
    <ReactFlowProvider>
      <WorkflowEditor minimap={minimap} />
    </ReactFlowProvider>
  );
}
