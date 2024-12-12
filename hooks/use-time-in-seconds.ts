import { useState, useEffect } from "react";

const useTimeInSeconds = () => {
  const [seconds, setSeconds] = useState(Math.floor(Date.now() / 1000));

  useEffect(() => {
    const intervalId = setInterval(() => {
      setSeconds(Math.floor(Date.now() / 1000));
    }, 1000);

    // Cleanup interval on component unmount
    return () => clearInterval(intervalId);
  }, []);

  return seconds;
};

export default useTimeInSeconds;
