import { SECOND } from "@/lib/constants";
import { useState, useEffect, ReactNode } from "react";

interface DelayProps {
  children: ReactNode;
  ms?: number;
}

const Delay = ({
  children,
  ms = SECOND / 4,
}: DelayProps): JSX.Element | null => {
  const [show, setShow] = useState<boolean>(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(true);
    }, ms);

    return () => clearTimeout(timer);
  }, [ms]);

  if (!show) return null;

  return <>{children}</>;
};

export default Delay;
