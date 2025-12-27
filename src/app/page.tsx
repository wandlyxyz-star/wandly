"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function PredictionDashboard() {
  const router = useRouter();

  useEffect(() => {
    router.push("/market");
  }, [router]);

  return null;
}

