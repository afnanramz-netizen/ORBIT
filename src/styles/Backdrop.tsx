import type { FC, ReactNode } from "react";
import { color } from "./tokens";

/** The ground of every screen: deep navy lifting to space black, with a faint blue bloom top-left. */
export const Backdrop: FC<{ children?: ReactNode; bloom?: boolean }> = ({ children, bloom = true }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      background: `radial-gradient(130% 100% at 18% -10%, ${color.navy900} 0%, ${color.void} 52%, ${color.space} 100%)`,
    }}
  >
    {bloom ? (
      <div
        style={{
          position: "absolute",
          left: -300,
          top: -380,
          width: 1100,
          height: 900,
          background: "radial-gradient(closest-side, rgba(77,163,255,0.14), rgba(77,163,255,0))",
        }}
      />
    ) : null}
    {children}
  </div>
);
