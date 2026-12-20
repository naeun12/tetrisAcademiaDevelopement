/** @format */

import React, { useEffect, useRef } from "react";
import { background, board } from "../render.js";

export default function Preview({ S }) {
  const ref = useRef(null);

  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || !S) return;

    c.clearRect(0, 0, 300, 440);

    background(c, 300, 440, S, 0);

    const b = Array.from({ length: 24 }, (_, y) =>
      Array.from({ length: 10 }, (_, x) => (y > 21 && x < 7 ? x + 1 : 0)),
    );

    board(
      c,
      {
        b,
        cur: { t: 2, r: 0, x: 3, y: 9 },
      },
      50,
      20,
      20,
      S,
    );
  }, [
    S?.theme,
    S?.palette,
    S?.colors,
    S?.style,
    S?.ghost,
    S?.grid,
    S?.board,
    S?.border,
    S?.glow,
    S?.anim,
  ]);

  return (
    <canvas ref={ref} width='300' height='440' className='preview-board' />
  );
}
