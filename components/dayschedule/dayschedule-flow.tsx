"use client";

import { useCallback } from "react";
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
import { DayScheduleHelpDialog } from "./dayschedule-help-dialog";
import { SelectGeneric } from "../select-generic";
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
  // return <pre>{JSON.stringify(daySchedule, null, 2)}</pre>;
};
