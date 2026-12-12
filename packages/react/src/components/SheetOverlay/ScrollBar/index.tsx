import React, { useContext, useEffect, useRef } from "react";
import WorkbookContext from "../../../context";
import "./index.css";

type Props = {
  axis: "x" | "y";
};

const ScrollBar: React.FC<Props> = ({ axis }) => {
  const { context, refs, setContext } = useContext(WorkbookContext);
  const lastDomScrollTimeRef = useRef(0);
  const lastDomScrollPosRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const el = axis === "x" ? refs.scrollbarX.current : refs.scrollbarY.current;
    if (!el) return;
    const targetPos = axis === "x" ? context.scrollLeft : context.scrollTop;

    // Never fight the browser's native scrollbar while DOM scroll events are active
    if (
      lastDomScrollPosRef.current === targetPos ||
      Date.now() - lastDomScrollTimeRef.current < 250
    ) {
      return;
    }

    const currentPos = axis === "x" ? el.scrollLeft : el.scrollTop;
    if (Math.abs(currentPos - targetPos) > 0.5) {
      if (axis === "x") {
        el.scrollLeft = targetPos;
      } else {
        el.scrollTop = targetPos;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [axis === "x" ? context.scrollLeft : context.scrollTop]);

  return (
    <div
      ref={axis === "x" ? refs.scrollbarX : refs.scrollbarY}
      style={
        axis === "x"
          ? {
              left: context.rowHeaderWidth,
              width: `calc(100% - ${context.rowHeaderWidth}px)`,
            }
          : { height: "100%" }
      }
      className={`luckysheet-scrollbars luckysheet-scrollbar-ltr luckysheet-scrollbar-${axis}`}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onScroll={() => {
        const el =
          axis === "x" ? refs.scrollbarX.current : refs.scrollbarY.current;
        if (!el) return;
        const nextPos = axis === "x" ? el.scrollLeft : el.scrollTop;
        lastDomScrollTimeRef.current = Date.now();
        lastDomScrollPosRef.current = nextPos;

        if (rafIdRef.current !== null) return;
        rafIdRef.current = requestAnimationFrame(() => {
          rafIdRef.current = null;
          const currentEl =
            axis === "x" ? refs.scrollbarX.current : refs.scrollbarY.current;
          if (!currentEl) return;
          const latestPos =
            axis === "x" ? currentEl.scrollLeft : currentEl.scrollTop;
          lastDomScrollTimeRef.current = Date.now();
          lastDomScrollPosRef.current = latestPos;
          setContext(
            (draftCtx) => {
              if (axis === "x") {
                draftCtx.scrollLeft = latestPos;
              } else {
                draftCtx.scrollTop = latestPos;
              }
            },
            { noHistory: true }
          );
        });
      }}
    >
      <div
        style={
          axis === "x"
            ? { width: context.ch_width, height: 10 }
            : { width: 10, height: context.rh_height }
        }
      />
    </div>
  );
};

export default ScrollBar;
