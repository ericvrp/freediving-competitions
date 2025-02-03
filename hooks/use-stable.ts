import { useState, useEffect } from "react";

export const useStable = () => {
  const [isStable, setIsStable] = useState(false);

  useEffect(() => {
    setIsStable(true);
  }, []);

  return isStable;
};
