"use client";

import { useEffect } from "react";

export function ReadingMode() {
  useEffect(() => {
    document.documentElement.dataset.reading = "true";
    return () => {
      delete document.documentElement.dataset.reading;
    };
  }, []);

  return null;
}
