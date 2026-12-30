import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  LeadText,
  Caret,
} from "./result.styles";

/** 문장을 단어 단위로 흘려 보내 SSE로 답이 써지는 듯한 느낌을 준다. */
export function StreamingLead({
  text,
  onDone,
  animate = true,
}: {
  text: string;
  onDone?: () => void;
  animate?: boolean;
}) {
  const reduce = useReducedMotion() || !animate;
  const words = useMemo(
    () => text.split(/(\s+)/).filter((w) => w.length > 0),
    [text],
  );
  const [shown, setShown] = useState(reduce ? words.length : 0);

  useEffect(() => {
    if (reduce) {
      setShown(words.length);
      onDone?.();
      return;
    }
    setShown(0);
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= words.length) {
        clearInterval(timer);
        onDone?.();
      }
    }, 38);
    return () => clearInterval(timer);
    // onDone은 최초 완료 신호만 필요하다.
  }, [words, reduce]);

  const done = shown >= words.length;
  return (
    <LeadText aria-label={text}>
      <span aria-hidden="true">{words.slice(0, shown).join("")}</span>
      {!done && (
        <Caret
          aria-hidden="true"
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ duration: 0.9, repeat: Infinity }}
        />
      )}
    </LeadText>
  );
}
