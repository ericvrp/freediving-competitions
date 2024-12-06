"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";

export function PointsCalculator() {
  const [points, setPoints] = useState<number | string>("");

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
        onChange={(e) => {
          const value = e.target.value ? Number(e.target.value) : "";
          setPoints(value);
        }}
        className="w-32"
      />
      {typeof points === "number" && points > 0 && computePointsDetails(points)}
    </div>
  );
}
