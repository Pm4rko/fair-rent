"use client";
import { assessChallenge } from "@/domain/challenge/assess";
import { computeChallengeDeadline } from "@/domain/deadline/deadline";
import { services } from "@/services";
import { useFlow } from "@/state/FlowProvider";

/** Derived challenge facts shared by screens 07–10; everything is recomputed from the flow state. */
export function useChallenge() {
  const { state, dispatch, ready } = useFlow();
  const today = services.clock.today();
  const rent = state.rent;
  const deadline = rent?.handover ? computeChallengeDeadline(rent.handover, today) : null;
  const assessment = rent
    ? assessChallenge({ netRent: rent.netRent, previousRent: state.previousRent, hardship: state.hardship })
    : null;
  const canPrepare = deadline?.status === "running" && assessment !== null && assessment.verdict !== "eher-nicht";
  return { state, dispatch, ready, today, rent, deadline, assessment, canPrepare };
}
