import { MISSIONS, type MissionConfig } from "@/data/missions";
import type { Counters, MissionsState } from "@/lib/game/types";

export function emptyCounters(): Counters {
  return {
    upgradesBought: 0,
    employeesHired: 0,
    lessonsCompleted: 0,
    coinsEarned: 0,
    reportsViewed: 0,
    campaignsLaunched: 0,
    pricesChanged: 0,
    challengesCompleted: 0,
  };
}

/** Local calendar day key, e.g. "2026-12-13". Missions reset when this changes. */
export function dayKey(now: number): string {
  const d = new Date(now);
  if (Number.isNaN(d.getTime())) return "invalid";
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function freshMissions(now: number): MissionsState {
  return { day: dayKey(now), progress: emptyCounters(), claimed: [] };
}

/** Returns a reset mission set if the day changed, otherwise the same object. */
export function refreshMissions(m: MissionsState, now: number): MissionsState {
  return m.day === dayKey(now) ? m : freshMissions(now);
}

export function missionProgress(m: MissionsState, mission: MissionConfig): number {
  return Math.min(mission.target, Math.floor(m.progress[mission.counter] ?? 0));
}

export type MissionStatus = "active" | "ready" | "claimed";

export function missionStatus(m: MissionsState, mission: MissionConfig): MissionStatus {
  if (m.claimed.includes(mission.id)) return "claimed";
  return missionProgress(m, mission) >= mission.target ? "ready" : "active";
}

export function readyMissionCount(m: MissionsState): number {
  return MISSIONS.filter((x) => missionStatus(m, x) === "ready").length;
}
