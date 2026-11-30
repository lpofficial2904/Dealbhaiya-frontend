import { useEffect, useState } from "react";
import { getNearbyOrigin, subscribeNearbyOrigin } from "../nearby";

export default function useNearbyLocation() {
  const [origin, setOrigin] = useState(null);
  useEffect(() => {
    const update = () => setOrigin(getNearbyOrigin());
    const unsubscribe = subscribeNearbyOrigin(update);
    update();
    return unsubscribe;
  }, []);
  return origin;
}
