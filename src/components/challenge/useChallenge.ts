"use client";
import { assessChallenge } from "@/domain/challenge/assess";
import { computeChallengeDeadline } from "@/domain/deadline/deadline";
import { services } from "@/services";
import { useFlow } from "@/state/FlowProvider";
import { hasAddress } from "@/state/flow";

/** Derived challenge facts shared by screens 07–10; everything is recomputed from the flow state. */
export function useChallenge() {
  const { state, dispatch, ready } = useFlow();
  const today = services.clock.today();
  const rent = state.rent;
  const deadline = rent?.handover ? computeChallengeDeadline(rent.handover, today) : null;
  const assessment = rent
    ? assessChallenge({ netRent: rent.netRent, previousRent: state.previousRent, hardship: state.hardship })
    : null;
  // Preparing is open until the deadline has passed, whatever the assessment says: the tenant decides.
  // The petition is addressed to the authority of the flat's place, so it also needs PLZ and Ort.
  const canPrepare = !!deadline && deadline.status !== "expired" && rent !== null && hasAddress(rent);
  return { state, dispatch, ready, today, rent, deadline, assessment, canPrepare };
}
