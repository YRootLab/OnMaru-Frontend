// @vitest-environment jsdom

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { act, render } from "@testing-library/react";
import { flushSync } from "react-dom";
import { describe, expect, it } from "vitest";

type Update = (value: number) => void;

const LegacyContext = createContext({ plannerRevision: 41, cursorRevision: 0 });
const PlannerContext = createContext({ plannerRevision: 41 });
const CursorContext = createContext({ cursorRevision: 0 });

function LegacyProvider({
  children,
  expose,
}: {
  children: ReactNode;
  expose: (update: Update) => void;
}) {
  const [cursorRevision, setCursorRevision] = useState(0);
  expose(setCursorRevision);
  return (
    <LegacyContext.Provider value={{ plannerRevision: 41, cursorRevision }}>
      {children}
    </LegacyContext.Provider>
  );
}

const stablePlannerValue = { plannerRevision: 41 };

function SplitProvider({
  children,
  expose,
}: {
  children: ReactNode;
  expose: (update: Update) => void;
}) {
  const [cursorRevision, setCursorRevision] = useState(0);
  expose(setCursorRevision);
  return (
    <PlannerContext.Provider value={stablePlannerValue}>
      <CursorContext.Provider value={{ cursorRevision }}>
        {children}
      </CursorContext.Provider>
    </PlannerContext.Provider>
  );
}

describe("collaboration context render fixture", () => {
  it("isolates planner consumers from 100 cursor context updates", () => {
    let beforeRenders = 0;
    let afterRenders = 0;
    let updateBefore: Update = () => undefined;
    let updateAfter: Update = () => undefined;

    const LegacyPlanner = ({ onCommit }: { onCommit: () => void }) => {
      useContext(LegacyContext);
      useEffect(onCommit);
      return null;
    };
    const SplitPlanner = ({ onCommit }: { onCommit: () => void }) => {
      useContext(PlannerContext);
      useEffect(onCommit);
      return null;
    };

    const legacyChild = (
      <LegacyPlanner
        onCommit={() => {
          beforeRenders += 1;
        }}
      />
    );
    const splitChild = (
      <SplitPlanner
        onCommit={() => {
          afterRenders += 1;
        }}
      />
    );
    const legacy = render(
      <LegacyProvider
        expose={(update) => {
          updateBefore = update;
        }}
      >
        {legacyChild}
      </LegacyProvider>,
    );
    const split = render(
      <SplitProvider
        expose={(update) => {
          updateAfter = update;
        }}
      >
        {splitChild}
      </SplitProvider>,
    );

    act(() => {
      for (let sample = 1; sample <= 100; sample += 1) {
        flushSync(() => updateBefore(sample));
        flushSync(() => updateAfter(sample));
      }
    });

    expect(beforeRenders).toBe(101);
    expect(afterRenders).toBe(1);
    legacy.unmount();
    split.unmount();
  });
});
