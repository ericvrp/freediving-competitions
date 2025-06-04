"use client";

import { useCallback, useEffect } from "react";
import {
  addEdge,
  Background,
  Controls,
  ReactFlow,
  useEdgesState,
  useNodesState,
  Node,
  Edge,
  Position,
  Connection,
  useReactFlow,
  ReactFlowProvider,
  NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useTheme } from "next-themes";

import { DaySchedule } from "@/types/DaySchedule";
import { timeIntervalInSecondsToString } from "@/lib/freediving";
import NodeDefault from "./dayschedule-node-default";

//
const nodeTypes: NodeTypes = {
  // absolute: NodeDefault,
  // relative: NodeDefault,
};

//
const getNodesAndEdges = (daySchedule: DaySchedule) => {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Map events by id for quick lookup
  const eventMap = new Map<string, (typeof daySchedule.events)[0]>();
  daySchedule.events.forEach((event) => {
    eventMap.set(event.id, event);
  });

  // Helper to compute absolute offset from OT (root absolute event)
  const computeOffset = (
    event: (typeof daySchedule.events)[0],
    visited = new Set<string>()
  ): number => {
    if (visited.has(event.id)) {
      console.warn(`Cycle detected at event ${event.id}`);
      return 0;
    }
    visited.add(event.id);

    if (event.when.type === "absolute") {
      return 0;
    } else {
      const parent = eventMap.get(event.when.relativeToEvent);
      if (!parent) {
        console.warn(
          `Missing relativeToEvent ${event.when.relativeToEvent} for event ${event.id}`
        );
        return 0;
      }
      return event.when.offsetMinutes + computeOffset(parent, visited);
    }
  };

  // Compute offsets for all events
  const offsets = new Map<string, number>();
  daySchedule.events.forEach((event) => {
    offsets.set(event.id, computeOffset(event));
  });

  // Create nodes with position based on offset
  const scale = 20; // pixels per minute (adjusted from 40)
  daySchedule.events.forEach((event) => {
    const offset = offsets.get(event.id) ?? 0;
    // Adjust position so edge length is offset * scale regardless of node size
    nodes.push({
      id: event.id,
      type: event.when.type,
      data: { label: event.name, comments: event.comments },
      position: { x: offset * scale, y: 0 },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: { color: event.when.type === "absolute" ? "red" : "" },
    });
  });

  // Create edges for relative events
  // Group edges by target to sort by offset ascending
  const edgesByTarget = new Map<string, { source: string; offset: number }[]>();
  daySchedule.events.forEach((event) => {
    if (event.when.type === "relative") {
      const target = event.when.relativeToEvent;
      const source = event.id;
      const offset = event.when.offsetMinutes;
      if (!edgesByTarget.has(target)) {
        edgesByTarget.set(target, []);
      }
      edgesByTarget.get(target)!.push({ source, offset });
    }
  });

  // Sort edges by offset ascending (more negative first)
  edgesByTarget.forEach((sources, target) => {
    sources.sort((a, b) => a.offset - b.offset);

    // Adjust y positions of source nodes to be stacked above each other centered on target node y
    const targetNode = nodes.find((node) => node.id === target);
    if (targetNode) {
      const baseY = targetNode.position.y;
      const spacing = 160; // vertical spacing between nodes (4 times 40)
      const totalHeight = (sources.length - 1) * spacing;
      sources.forEach(({ source }, index) => {
        const node = nodes.find((n) => n.id === source);
        if (node) {
          node.position.y = baseY - totalHeight / 2 + index * spacing;
        }
      });
    }

    sources.forEach(({ source, offset }) => {
      edges.push({
        id: `e${source}-${target}`,
        source,
        target,
        label: timeIntervalInSecondsToString(-offset * 60), // `${-offset} min`,
        animated: true,
      });
    });
  });

  return { nodes, edges };
};

//
export const DayScheduleFlow = ({
  daySchedule,
  children,
}: Readonly<{
  daySchedule: DaySchedule;
  children?: React.ReactNode;
}>) => {
  return (
    <ReactFlowProvider>
      <DayScheduleFlowComponent daySchedule={daySchedule}>
        {children}
      </DayScheduleFlowComponent>
    </ReactFlowProvider>
  );
};

// inside ReactFlowProvider so we can use useReactFlow()
const DayScheduleFlowComponent = ({
  daySchedule,
  children,
}: Readonly<{
  daySchedule: DaySchedule;
  children?: React.ReactNode;
}>) => {
  console.log(
    `1) ${daySchedule.events.length} events for day schedule: ${daySchedule.name}`
  );

  const { resolvedTheme } = useTheme();
  const { fitView } = useReactFlow();

  const [nodes, setNodes, onNodesChange] = useNodesState([] as Node[]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([] as Edge[]);

  const onConnect = useCallback(
    (edgeParams: Edge | Connection) =>
      setEdges((existingEdges: Edge[]) =>
        addEdge({ ...edgeParams, animated: true }, existingEdges)
      ),
    [setEdges]
  );

  useEffect(() => {
    // XXX why is this not called when daySchedule changes?
    console.log(
      `2) ${daySchedule.events.length} events for day schedule: ${daySchedule.name}`
    );

    const { nodes, edges } = getNodesAndEdges(daySchedule);
    // console.log("daySchedule:", JSON.stringify(daySchedule, null, 2));
    // console.log("nodes:", JSON.stringify(nodes, null, 2));
    // console.log("edges:", JSON.stringify(edges, null, 2));
    // console.log("----------------------------------------");

    setNodes(nodes);
    setEdges(edges);

    fitView();
  }, [daySchedule, setNodes, setEdges, fitView]);

  return (
    <ReactFlow
      nodeTypes={nodeTypes}
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      colorMode={resolvedTheme === "dark" ? "dark" : "light"}
      className="-m-4"
      fitView
    >
      <Background />
      <Controls showInteractive={false} />
      {children}
    </ReactFlow>
  );
};
