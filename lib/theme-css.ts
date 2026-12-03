import type { SiteConfigPayload } from "@/types/portfolio";

const HEADING_FONT_VAR_MAP: Record<string, string> = {
  playfair: "var(--font-playfair)",
  "plus-jakarta": "var(--font-plus-jakarta)",
  inter: "var(--font-inter)",
  "space-grotesk": "var(--font-space-grotesk)",
  "dm-sans": "var(--font-dm-sans)",
};

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

function safeHex(val?: string): string | null {
  if (!val) return null;
  const t = val.trim();
  return HEX_RE.test(t) ? t : null;
}

function safeCssText(val?: string): string | null {
  if (!val) return null;
  const cleaned = val.trim().replace(/[{};<>]/g, "");
  return cleaned || null;
}

/**
 * Builds an opt-in stylesheet for customized Appearance Studio tokens and
 * per-section responsive Page Builder rules without modifying default rendering
 * when values remain unset.
 */
export function buildCustomThemeCss(config: SiteConfigPayload): string {
  const rules: string[] = [];
  const { appearance, sections } = config;
  const ext = appearance.extendedColors;
  const typo = appearance.typography;
  const btn = appearance.buttonOptions;
  const card = appearance.cardOptions;
  const layout = appearance.layoutOptions;
  const bg = appearance.backgroundOptions;

  // Global extended color overrides (only emitted when explicitly customized)
  const bgHex = safeHex(ext?.backgroundColor);
  if (bgHex) {
    rules.push(`.cms-shell-root { background-color: ${bgHex} !important; }`);
  }
  const textHex = safeHex(ext?.textColor);
  if (textHex) {
    rules.push(`.cms-shell-root main p, .cms-shell-root main li { color: ${textHex}; }`);
  }
  const headingHex = safeHex(ext?.headingColor);
  if (headingHex) {
    rules.push(
      `.cms-shell-root main h1, .cms-shell-root main h2, .cms-shell-root main h3 { color: ${headingHex} !important; -webkit-text-fill-color: ${headingHex}; }`
    );
  }
  const mutedHex = safeHex(ext?.mutedTextColor);
  if (mutedHex) {
    rules.push(`.cms-shell-root main .text-zinc-400 { color: ${mutedHex}; }`);
  }
  const cardBgHex = safeHex(ext?.cardBackground);
  const cardBorderHex = safeHex(card?.borderColor) || safeHex(ext?.borderColor);
  const cardRadius =
    typeof card?.borderRadiusPx === "number" ? `${card.borderRadiusPx}px` : null;
  const cardShadowMap: Record<string, string> = {
    none: "none",
    soft: "0 12px 30px rgba(0, 0, 0, 0.28)",
    strong: "0 22px 52px rgba(0, 0, 0, 0.55)",
  };
  const cardPadMap: Record<string, string> = {
    compact: "1rem",
    spacious: "2.25rem",
  };
  if (
    cardBgHex ||
    cardBorderHex ||
    cardRadius ||
    card?.shadow ||
    (card?.paddingScale && card.paddingScale !== "normal")
  ) {
    const props: string[] = [];
    if (cardBgHex) props.push(`background-color: ${cardBgHex} !important;`);
    if (cardBorderHex) props.push(`border-color: ${cardBorderHex} !important;`);
    if (cardRadius) props.push(`border-radius: ${cardRadius} !important;`);
    if (card?.shadow && cardShadowMap[card.shadow]) {
      props.push(`box-shadow: ${cardShadowMap[card.shadow]} !important;`);
    }
    if (card?.paddingScale && cardPadMap[card.paddingScale]) {
      props.push(`padding: ${cardPadMap[card.paddingScale]} !important;`);
    }
    rules.push(`.cms-shell-root main article { ${props.join(" ")} }`);
  }
  if (card?.hoverAnimation === "none") {
    rules.push(`.cms-shell-root main article:hover { transform: none !important; }`);
  } else if (card?.hoverAnimation === "subtle") {
    rules.push(
      `.cms-shell-root main article:hover { transform: translateY(-2px) !important; }`
    );
  } else if (card?.hoverAnimation === "lift") {
    rules.push(
      `.cms-shell-root main article:hover { transform: translateY(-6px) !important; }`
    );
  }

  // Global background gradient / image overlay on shell
  if (bg?.type === "gradient" && safeCssText(bg.gradient)) {
    rules.push(`.cms-shell-root { background-image: ${safeCssText(bg.gradient)} !important; }`);
  } else if (bg?.type === "image" && safeCssText(bg.imageUrl)) {
    const pos = safeCssText(bg.position) || "center center";
    const size = safeCssText(bg.scale) || "cover";
    const rep = bg.repeat || "no-repeat";
    rules.push(
      `.cms-shell-root { background-image: url("${safeCssText(bg.imageUrl)}") !important; background-position: ${pos}; background-size: ${size}; background-repeat: ${rep}; }`
    );
  }
  if (bg?.overlayOpacity && bg.overlayOpacity > 0) {
    const oColor = safeHex(bg.overlayColor) || "#000000";
    const opacity = Math.max(0, Math.min(1, bg.overlayOpacity / 100)).toFixed(2);
    rules.push(
      `.cms-shell-overlay { background-color: ${oColor}; opacity: ${opacity}; ${
        bg.blur ? `backdrop-filter: blur(${Math.min(32, bg.blur)}px);` : ""
      } }`
    );
  }

  // Global Typography overrides
  if (typo) {
    if (typo.headingFont && typo.headingFont !== "playfair") {
      const fVar = HEADING_FONT_VAR_MAP[typo.headingFont] || "var(--font-plus-jakarta)";
      rules.push(`.cms-shell-root .font-editorial { font-family: ${fVar}, sans-serif !important; }`);
    }
    if (typo.headingWeight) {
      rules.push(
        `.cms-shell-root main h1, .cms-shell-root main h2 { font-weight: ${typo.headingWeight}; }`
      );
    }
    if (typo.bodySizeScale && typo.bodySizeScale !== 100) {
      rules.push(
        `.cms-shell-root main { font-size: ${Number(typo.bodySizeScale)}%; }`
      );
    }
    if (typo.headingSizeScale && typo.headingSizeScale !== 100) {
      rules.push(
        `.cms-shell-root main h2 { font-size: calc(clamp(1.875rem, 3vw, 2.75rem) * ${
          Number(typo.headingSizeScale) / 100
        }); }`
      );
    }
    if (typo.lineHeight && typo.lineHeight !== "normal") {
      const lh = typo.lineHeight === "compact" ? "1.45" : "1.9";
      rules.push(`.cms-shell-root main p { line-height: ${lh}; }`);
    }
    if (typo.letterSpacing && typo.letterSpacing !== "normal") {
      const ls = typo.letterSpacing === "tight" ? "-0.02em" : "0.03em";
      rules.push(`.cms-shell-root main h2, .cms-shell-root main h3 { letter-spacing: ${ls}; }`);
    }
    if (typo.textAlign && typo.textAlign !== "inherit") {
      rules.push(`.cms-shell-root main section { text-align: ${typo.textAlign}; }`);
    }
  }

  // Button overrides
  const btnBg = safeHex(ext?.buttonBgColor);
  const btnText = safeHex(ext?.buttonTextColor);
  const btnHover = safeHex(ext?.buttonHoverColor) || safeHex(ext?.hoverColor);
  const btnBorder = safeHex(btn?.borderColor);
  const btnShadowMap: Record<string, string> = {
    none: "none",
    soft: "0 6px 20px rgba(0, 0, 0, 0.25)",
    strong: "0 14px 36px rgba(139, 92, 246, 0.4)",
  };
  const btnSizePadMap: Record<string, { py: string; fs: string }> = {
    sm: { py: "0.45rem", fs: "0.75rem" },
    lg: { py: "0.85rem", fs: "0.95rem" },
  };
  if (
    btnBg ||
    btnText ||
    btnBorder ||
    typeof btn?.borderRadiusPx === "number" ||
    btn?.paddingX ||
    btn?.shadow ||
    (btn?.size && btn.size !== "md")
  ) {
    const props: string[] = [];
    if (btnBg) props.push(`background-color: ${btnBg} !important;`);
    if (btnText) props.push(`color: ${btnText} !important;`);
    if (btnBorder) props.push(`border-color: ${btnBorder} !important; border-width: 1px;`);
    if (typeof btn?.borderRadiusPx === "number") props.push(`border-radius: ${btn.borderRadiusPx}px !important;`);
    if (btn?.paddingX) props.push(`padding-inline: ${btn.paddingX}px !important;`);
    if (btn?.shadow && btnShadowMap[btn.shadow]) {
      props.push(`box-shadow: ${btnShadowMap[btn.shadow]} !important;`);
    }
    if (btn?.size && btnSizePadMap[btn.size]) {
      props.push(
        `padding-block: ${btnSizePadMap[btn.size].py} !important; font-size: ${btnSizePadMap[btn.size].fs} !important;`
      );
    }
    rules.push(`.cms-shell-root main button[type="submit"], .cms-shell-root main a.silver-glow-btn, .cms-shell-root main button.silver-glow-btn { ${props.join(" ")} }`);
  }
  if (btn?.hoverEffect === "none") {
    rules.push(`.cms-shell-root main button:hover, .cms-shell-root main a.silver-glow-btn:hover { transform: none !important; }`);
  } else if (btn?.hoverEffect === "lift") {
    rules.push(`.cms-shell-root main button:hover, .cms-shell-root main a.silver-glow-btn:hover { transform: translateY(-2px) !important; }`);
  } else if (btn?.hoverEffect === "glow") {
    rules.push(`.cms-shell-root main button:hover, .cms-shell-root main a.silver-glow-btn:hover { box-shadow: 0 0 24px rgba(139, 92, 246, 0.55) !important; }`);
  }
  if (btnHover) {
    rules.push(
      `.cms-shell-root main button:hover, .cms-shell-root main a.glass-nav-pill:hover { border-color: ${btnHover} !important; }`
    );
  }

  // Container width & alignment overrides
  if (layout?.containerWidth && layout.containerWidth !== "1680px") {
    rules.push(
      `.cms-shell-root main section > div { max-width: ${layout.containerWidth} !important; }`
    );
  }
  if (layout?.contentAlign && layout.contentAlign !== "inherit") {
    rules.push(
      `.cms-shell-root main section { text-align: ${layout.contentAlign}; }`
    );
  }

  // Per-section customization & Desktop/Tablet/Mobile responsive rules
  for (const sec of sections) {
    const domId = sec.key === "hero" ? "home" : sec.key;
    const secSelector = `#${domId}`;

    const directProps: string[] = [];
    if (safeCssText(sec.paddingY)) {
      directProps.push(`padding-block: ${safeCssText(sec.paddingY)} !important;`);
    }
    if (safeCssText(sec.minHeight)) {
      directProps.push(`min-height: ${safeCssText(sec.minHeight)} !important;`);
    }
    if (sec.contentAlign && sec.contentAlign !== "inherit") {
      directProps.push(`text-align: ${sec.contentAlign} !important;`);
    }
    if (sec.backdropBlur && sec.backdropBlur > 0) {
      directProps.push(`backdrop-filter: blur(${Math.min(32, sec.backdropBlur)}px);`);
    }
    if (directProps.length > 0) {
      rules.push(`${secSelector} { ${directProps.join(" ")} }`);
    }

    if (sec.containerWidth && sec.containerWidth !== "default") {
      const wMap: Record<string, string> = {
        narrow: "960px",
        wide: "1440px",
        full: "100%",
      };
      if (wMap[sec.containerWidth]) {
        rules.push(`${secSelector} > div { max-width: ${wMap[sec.containerWidth]} !important; }`);
      }
    }

    if (safeHex(sec.headingColor)) {
      const hCol = safeHex(sec.headingColor)!;
      rules.push(
        `${secSelector} h2, ${secSelector} h1 { color: ${hCol} !important; -webkit-text-fill-color: ${hCol} !important; }`
      );
    }
    if (safeHex(sec.textColor)) {
      rules.push(`${secSelector} p { color: ${safeHex(sec.textColor)} !important; }`);
    }
    if (sec.headingSizeScale && sec.headingSizeScale !== 100) {
      rules.push(
        `${secSelector} h2 { font-size: calc(clamp(1.875rem, 3vw, 2.75rem) * ${
          sec.headingSizeScale / 100
        }) !important; }`
      );
    }
    if (sec.bodySizeScale && sec.bodySizeScale !== 100) {
      rules.push(`${secSelector} p { font-size: ${sec.bodySizeScale}% !important; }`);
    }

    const pushDeviceRule = (
      mediaQuery: string,
      dev?: NonNullable<typeof sec.responsive>["desktop"]
    ) => {
      if (!dev) return;
      const dProps: string[] = [];
      if (safeCssText(dev.paddingY)) dProps.push(`padding-block: ${safeCssText(dev.paddingY)} !important;`);
      if (dev.align && dev.align !== "inherit") dProps.push(`text-align: ${dev.align} !important;`);
      if (safeHex(dev.background)) dProps.push(`background-color: ${safeHex(dev.background)} !important;`);
      const inner: string[] = [];
      if (dProps.length > 0) inner.push(`${secSelector} { ${dProps.join(" ")} }`);
      if (dev.headingScale && dev.headingScale !== 100) {
        inner.push(
          `${secSelector} h2 { font-size: calc(clamp(1.75rem, 3vw, 2.75rem) * ${
            dev.headingScale / 100
          }) !important; }`
        );
      }
      if (dev.bodyScale && dev.bodyScale !== 100) {
        inner.push(`${secSelector} p { font-size: ${dev.bodyScale}% !important; }`);
      }
      if (dev.imagePosition && safeCssText(dev.imagePosition)) {
        inner.push(`${secSelector} img { object-position: ${safeCssText(dev.imagePosition)} !important; }`);
      }
      if (inner.length > 0) {
        rules.push(`${mediaQuery} { ${inner.join(" ")} }`);
      }
    };

    pushDeviceRule("@media (min-width: 1024px)", sec.responsive?.desktop);
    pushDeviceRule(
      "@media (min-width: 768px) and (max-width: 1023px)",
      sec.responsive?.tablet
    );
    pushDeviceRule("@media (max-width: 767px)", sec.responsive?.mobile);
  }

  return rules.join("\n");
}
