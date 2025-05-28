"use client";

import { useCallback, useEffect } from "react";
import {
  addEdge,
  Background,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  Node,
  Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { DaySchedule } from "@/types/DaySchedule";
import { useTheme } from "next-themes";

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
const getNodesAndEdges = (daySchedule: DaySchedule) => {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  return { nodes, edges };
};

//
export const DayScheduleFlow = ({
  daySchedule,
}: {
  daySchedule: DaySchedule;
}) => {
  const { resolvedTheme } = useTheme();

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: any) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  useEffect(() => {
    console.log("daySchedule:", JSON.stringify(daySchedule, null, 2));
    const { nodes: computedNodes, edges: computedEdges } =
      getNodesAndEdges(daySchedule);
    console.log("computedNodes:", JSON.stringify(computedNodes, null, 2));
    console.log("computedEdges:", JSON.stringify(computedEdges, null, 2));
    console.log("----------------------------------------");

    // setNodes(computedNodes);
    // setEdges(computedEdges);
  }, [daySchedule, nodes, edges]);

  return (
    <ReactFlowProvider>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        colorMode={resolvedTheme === "dark" ? "dark" : "light"}
        fitView
      >
        <Controls />
        <Background />
      </ReactFlow>
    </ReactFlowProvider>
  );
};
