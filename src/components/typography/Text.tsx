import type { CSSProperties, FC, ReactNode } from "react";
import { color, type TypeStyle } from "../../styles/tokens";

type TextProps = {
  t: TypeStyle;
  children: ReactNode;
  color?: string;
  upper?: boolean;
  italic?: boolean;
  style?: CSSProperties;
};

/** Every piece of text in the film goes through <Text>, bound to a type token. */
export const Text: FC<TextProps> = ({ t, children, color: c = color.white, upper, italic, style }) => (
  <div
    style={{
      fontFamily: t.family,
      fontSize: t.size,
      fontWeight: t.weight,
      fontStretch: `${t.stretch}%`,
      lineHeight: t.lh,
      letterSpacing: t.track,
      color: c,
      textTransform: upper ? "uppercase" : undefined,
      fontStyle: italic ? "italic" : undefined,
      fontKerning: "normal",
      fontFeatureSettings: '"ss01","kern"',
      WebkitFontSmoothing: "antialiased",
      ...style,
    }}
  >
    {children}
  </div>
);
