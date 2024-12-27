"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";

export function PointsCalculator() {
  const [points, setPoints] = useState("");

  const computePointsDetails = (pointValue: number) => {
    const time = `${Math.floor(pointValue / 0.2 / 60)}:${Math.floor(
      (pointValue / 0.2) % 60
    )
      .toString()
      .padStart(2, "0")}`;
    const distance = (pointValue * 2).toFixed(1);
    const depth = pointValue.toFixed(1);

    return (
      <div>
        {time} | {distance} m ⇨ | {depth} m ⇩
      </div>
    );
  };

  return (
    <div className="flex items-center gap-2 w-fit">
      <Input
        placeholder="Points..."
        type="number"
        min={0}
        max={300}
        step={0.1}
        value={points}
        onChange={(e) => setPoints(e.target.value)}
        className="w-32"
      />
      {Number(points) > 0 && computePointsDetails(Number(points))}
    </div>
  );
}
