"use client";

import { useEffect } from "react";
import { useQuest } from "@/components/QuestProvider";
import type { CitySlug } from "@/lib/menuTypes";

export default function QuestCityTracker({ city }: { city: CitySlug }) {
  const { award } = useQuest();

  useEffect(() => {
    award({ type: "visit_city", city });
  }, [award, city]);

  return null;
}
