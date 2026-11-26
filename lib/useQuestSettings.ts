import { useQuery } from "@tanstack/react-query";
import {
  DEFAULT_QUEST_SETTINGS,
  fetchQuestSettings,
  type QuestSettings,
} from "@/lib/questSettings";

export function useQuestSettings(): { settings: QuestSettings; loading: boolean } {
  const { data, isLoading } = useQuery({
    queryKey: ["quest-settings"],
    queryFn: fetchQuestSettings,
    staleTime: 60_000,
  });
  return { settings: data ?? DEFAULT_QUEST_SETTINGS, loading: isLoading };
}
