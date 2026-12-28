"use client";

import { useEffect, useState } from "react";

export interface DevicePosition {
  lat: number;
  lng: number;
}

/**
 * Where this phone is, so a search finds the shop the presenter is standing in.
 * Asked once, when the search screen opens. "off" (refused, unsupported, or no fix) is
 * normal: the search still works from a rough area. Never stored; sent only with a search.
 */
export function useDevicePosition(): { state: "asking" | "on" | "off"; at: DevicePosition | null } {
  const [state, setState] = useState<"asking" | "on" | "off">("asking");
  const [at, setAt] = useState<DevicePosition | null>(null);

  useEffect(() => {
    let live = true;
    const off = () => {
      if (live) setState("off");
    };
    if (!("geolocation" in navigator)) {
      queueMicrotask(off);
    } else {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (!live) return;
          setAt({ lat: coords.latitude, lng: coords.longitude });
          setState("on");
        },
        off,
        { enableHighAccuracy: true, timeout: 10_000, maximumAge: 120_000 },
      );
    }
    return () => {
      live = false;
    };
  }, []);

  return { state, at };
}
