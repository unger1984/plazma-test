import { create } from "zustand";

import type { BuyerRequest, ProcessingStage } from "../model/request";

export const INITIAL_STAGE: ProcessingStage = "matching";

type RequestLoad =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; request: BuyerRequest };

type RequestStore = {
  stage: ProcessingStage;
  load: RequestLoad;
  attempt: number;
  setStage: (stage: ProcessingStage) => void;
  setLoad: (load: RequestLoad) => void;
  retry: () => void;
};

export const useRequestStore = create<RequestStore>((set) => ({
  stage: INITIAL_STAGE,
  load: { status: "loading" },
  attempt: 0,
  setStage: (stage) => set({ stage }),
  setLoad: (load) => set({ load }),
  retry: () =>
    set((state) => ({
      attempt: state.attempt + 1,
      load: { status: "loading" },
    })),
}));
