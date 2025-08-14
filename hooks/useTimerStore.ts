import { create } from "zustand";

type Timer = {
  isRunning: boolean;
  seconds: number;
  interval: number | null;
};

type TimerState = {
  timers: Record<string, Timer>;
  getTimer: (id: string) => Timer;
  start: (id: string) => void;
  finish: (id: string) => void;
  reset: (id: string) => void;
};

export const useTimerStore = create<TimerState>((set, get) => ({
  timers: {},
  getTimer: (id) => {
    const timers = get().timers;
    if (!timers[id]) {
      set((state) => ({
        timers: {
          ...state.timers,
          [id]: { isRunning: false, seconds: 0, interval: null },
        },
      }));
      return { isRunning: false, seconds: 0, interval: null };
    }
    return timers[id];
  },
  start: (id) => {
    const timers = get().timers;
    const timer = timers[id] || {
      isRunning: false,
      seconds: 0,
      interval: null,
    };
    if (timer.interval !== null) return;
    const intervalId = setInterval(() => {
      set((state) => ({
        timers: {
          ...state.timers,
          [id]: {
            ...state.timers[id],
            seconds: state.timers[id].seconds + 1,
          },
        },
      }));
    }, 1000);
    set((state) => ({
      timers: {
        ...state.timers,
        [id]: {
          ...timer,
          isRunning: true,
          interval: intervalId as unknown as number,
        },
      },
    }));
  },
  finish: (id) => {
    const timers = get().timers;
    const timer = timers[id];
    if (timer && timer.interval !== null) {
      clearInterval(timer.interval);
    }
    set((state) => ({
      timers: {
        ...state.timers,
        [id]: {
          ...state.timers[id],
          isRunning: false,
          interval: null,
        },
      },
    }));
  },
  reset: (id) => {
    const timers = get().timers;
    const timer = timers[id];
    if (timer && timer.interval !== null) {
      clearInterval(timer.interval);
    }
    set((state) => ({
      timers: {
        ...state.timers,
        [id]: { isRunning: false, seconds: 0, interval: null },
      },
    }));
  },
}));
