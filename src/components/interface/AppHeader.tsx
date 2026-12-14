import type { FC } from "react";
import { color, layout, line } from "../../styles/tokens";
import { Wordmark } from "../typography/OrbitMark";
import { Bell, Search } from "./icons";
import { GlassPanel } from "./GlassPanel";
import { NavPill } from "./NavPill";

export const NAV_ITEMS = ["Home", "Solar System", "Planets", "Missions", "Tracking", "Discoveries"];

/** The persistent ORBIT app chrome: mark, navigation capsule, utilities. `opacity` lets scenes fade it. */
export const AppHeader: FC<{ active: number; opacity?: number }> = ({ active, opacity = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 140, opacity, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 190, background: "linear-gradient(180deg, rgba(2,4,10,0.62) 0%, rgba(2,4,10,0.28) 55%, rgba(2,4,10,0) 100%)" }} />
    <div style={{ position: "absolute", left: layout.margin, top: 64 }}>
      <Wordmark size={60} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 54, display: "flex", justifyContent: "center" }}>
      <NavPill items={NAV_ITEMS} active={active} />
    </div>
    <div style={{ position: "absolute", right: layout.margin, top: 58, display: "flex", gap: 12, alignItems: "center" }}>
      {[<Search key="s" />, <Bell key="b" />].map((ic, i) => (
        <GlassPanel key={i} tone="deep" radius={999} padding={0} style={{ width: 52, height: 52, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 52 }}>{ic}</div>
          {i === 1 ? <div style={{ position: "absolute", top: 12, right: 13, width: 8, height: 8, borderRadius: 8, background: color.amber, boxShadow: "0 0 10px rgba(242,180,98,0.9)" }} /> : null}
        </GlassPanel>
      ))}
      <div style={{ width: 52, height: 52, borderRadius: 52, background: "radial-gradient(circle at 35% 30%, #C9D2DE, #4a5a78 70%, #1a2540)", boxShadow: `inset 0 0 0 1px ${line.firm}` }} />
    </div>
  </div>
);
