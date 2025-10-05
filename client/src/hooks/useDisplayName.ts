import { useState, useEffect } from "react";

const DISPLAY_NAME_KEY = "marketplace_display_name";

export function useDisplayName() {
  const [displayName, setDisplayNameState] = useState<string>(() => {
    return localStorage.getItem(DISPLAY_NAME_KEY) || "";
  });

  const setDisplayName = (name: string) => {
    localStorage.setItem(DISPLAY_NAME_KEY, name);
    setDisplayNameState(name);
  };

  return { displayName, setDisplayName };
}
