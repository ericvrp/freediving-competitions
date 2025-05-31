"use client";

import { useCallback } from "react";
import { useTheme } from "next-themes";
import { ReactFlowProvider } from "@xyflow/react";
import {
  ReactFlow,
  // MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Node,
  Edge,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

//
const initialNodes: Node[] = [
  { id: "1", position: { x: 0, y: 0 }, data: { label: "First Node" } },
  { id: "2", position: { x: 0, y: 100 }, data: { label: "Second Node" } },
];

const initialEdges: Edge[] = [
  {
    id: "e1-2",
    source: "1",
    target: "2",
    animated: true,
    // label: "Edge from 1 to 2",
  },
];

//
const FlowTest = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: any) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const { resolvedTheme } = useTheme();

  return (
    <div className="w-screen h-screen">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        colorMode={resolvedTheme === "dark" ? "dark" : "light"}
        fitView
      >
        {/* <MiniMap /> */}
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
};

export default function ReactFlowPage() {
  return (
    <ReactFlowProvider>
      <FlowTest />
    </ReactFlowProvider>
  );
}
