import { useEffect, useLayoutEffect, useRef, useState } from "react";

/*
 * Device frames for the projects page, traced 1:1 from the reference mockups.
 * Coordinates are the reference images' own pixels (MacBook 735x490, iPhone ~740x1300),
 * so the SVG viewBoxes and the screen cut-outs in index.css share one coordinate system.
 * The SVG sits on top with the screen punched out (even-odd), the live site sits under it.
 */

type ScreenProps = {
  /** CSS width the site is rendered at before being scaled into the screen */
  logicalWidth: number;
  title: string;
  src?: string;
  /** Static screenshot shown by default */
  shot?: string;
  shotSet?: string;
  sizes?: string;
  poster?: string;
  alt: string;
  priority?: boolean;
  /** Load the real site in an iframe. Defaults to on only when there is no static shot. */
  live?: boolean;
};

export function DeviceScreen({ logicalWidth, title, src, shot, shotSet, sizes, poster, alt, priority, live }: ScreenProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const showFrame = Boolean(src) && (live ?? !shot);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { if (!showFrame) setLoaded(false); }, [showFrame]);
  const still = shot ?? poster;
  const stillSet = shot ? shotSet : poster ? `${poster.replace(/\.jpg$/, "")}-960.webp 960w, ${poster.replace(/\.jpg$/, "")}-1440.webp 1440w` : undefined;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width) return;
      const s = width / logicalWidth;
      el.style.setProperty("--s", String(s));
      el.style.setProperty("--vh", `${height / s}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [logicalWidth]);

  return (
    <div className="device-screen" ref={ref} style={{ "--vw": `${logicalWidth}px` } as React.CSSProperties}>
      {still && (
        <img
          src={still}
          srcSet={stillSet}
          sizes={sizes ?? "(max-width: 1100px) 80vw, 900px"}
          alt={alt}
          {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
        />
      )}
      {showFrame && (
        <iframe src={src} title={title} loading="lazy" className={loaded ? "is-loaded" : undefined} onLoad={() => setLoaded(true)} />
      )}
    </div>
  );
}

const LID = "M106 43.5H629.5A14 14 0 0 1 643.5 57.5V422.5A5 5 0 0 1 638.5 427.5H97A5 5 0 0 1 92 422.5V57.5A14 14 0 0 1 106 43.5Z";
const LID_1 = "M106.5 44.4H629A13.1 13.1 0 0 1 642.6 57.6V427.5H92.9V57.6A13.1 13.1 0 0 1 106.5 44.4Z";
const LID_2 = "M107 45.4H628.5A12.1 12.1 0 0 1 641.6 57.6V427.5H93.9V57.6A12.1 12.1 0 0 1 107 45.4Z";
const MAC_SCREEN = "M109 55H627A5 5 0 0 1 632 60V398H104V60A5 5 0 0 1 109 55Z";
const BASE = "M71 427.6H664Q684 427.6 684 431V439Q684 445.2 674 445.5H61Q51 445.2 51 439V431Q51 427.6 71 427.6Z";

export function MacBookArt() {
  return (
    <svg className="device-art" viewBox="50 43 635 405" aria-hidden="true" focusable="false">
      <defs>
        {/* vertical light falloff across the aluminium base, sampled from the reference */}
        <linearGradient id="mb-base" x1="0" y1="428" x2="0" y2="445.5" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fefefe" />
          <stop offset=".06" stopColor="#d6d4d5" />
          <stop offset=".12" stopColor="#cecccd" />
          <stop offset=".45" stopColor="#cac8c9" />
          <stop offset=".5" stopColor="#c6c4c5" />
          <stop offset=".63" stopColor="#adabac" />
          <stop offset=".74" stopColor="#878586" />
          <stop offset=".86" stopColor="#4d4b4c" />
          <stop offset="1" stopColor="#5c5a5c" />
        </linearGradient>
        {/* the rounded ends catch more light on the left, fall off on the right */}
        <linearGradient id="mb-base-ends" x1="51" y1="0" x2="684" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity=".5" />
          <stop offset=".03" stopColor="#fff" stopOpacity="0" />
          <stop offset=".6" stopColor="#000" stopOpacity="0" />
          <stop offset=".955" stopColor="#000" stopOpacity=".05" />
          <stop offset=".985" stopColor="#fff" stopOpacity=".45" />
          <stop offset="1" stopColor="#fff" stopOpacity=".15" />
        </linearGradient>
        <linearGradient id="mb-band" x1="92" y1="0" x2="643.5" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5c5b5c" />
          <stop offset=".55" stopColor="#575657" />
          <stop offset=".85" stopColor="#535253" />
          <stop offset="1" stopColor="#59585a" />
        </linearGradient>
        <linearGradient id="mb-band-shade" x1="0" y1="407" x2="0" y2="425" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity=".07" />
          <stop offset=".08" stopColor="#fff" stopOpacity="0" />
          <stop offset=".7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".1" />
        </linearGradient>
        <linearGradient id="mb-scoop" x1="0" y1="429" x2="0" y2="437.5" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#dcdadb" />
          <stop offset=".14" stopColor="#f3f1f2" />
          <stop offset=".85" stopColor="#eeedee" />
          <stop offset="1" stopColor="#d9d7d8" />
        </linearGradient>
        <linearGradient id="mb-foot" x1="0" y1="444" x2="0" y2="447.5" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1e1e1f" />
          <stop offset="1" stopColor="#4a494b" />
        </linearGradient>
        <filter id="mb-ground" x="-10%" y="-400%" width="120%" height="900%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      {/* contact shadow + rubber feet */}
      <ellipse cx="367.5" cy="446" rx="312" ry="2.2" fill="#000" opacity=".22" filter="url(#mb-ground)" />
      <rect x="86" y="443.5" width="39" height="4" rx="1.6" fill="url(#mb-foot)" />
      <rect x="611" y="443.5" width="39" height="4" rx="1.6" fill="url(#mb-foot)" />

      {/* base with the thumb scoop */}
      <path d={BASE} fill="url(#mb-base)" />
      <path d={BASE} fill="url(#mb-base-ends)" />
      <path d="M311.5 429H423.5Q420.5 437.5 411 437.5H324Q314.5 437.5 311.5 429Z" fill="url(#mb-scoop)" />
      <path d="M314.8 436.3Q318.5 437.9 324 437.9H411Q416.6 437.9 420.2 436.3" fill="none" stroke="#bdbbbc" strokeWidth=".6" />

      {/* lid: three tone aluminium edge, black bezel */}
      <path d={`${LID}${MAC_SCREEN}`} fillRule="evenodd" fill="#a3a3a3" />
      <path d={`${LID_1}${MAC_SCREEN}`} fillRule="evenodd" fill="#545454" />
      <path d={`${LID_2}${MAC_SCREEN}`} fillRule="evenodd" fill="#2c2c2c" />
      <rect x="104" y="397.6" width="528" height="9.4" fill="#292929" />

      {/* hinge band */}
      <path d="M92.6 407H642.9V423.1A4.4 4.4 0 0 1 638.5 427.5H97A4.4 4.4 0 0 1 92.6 423.1Z" fill="url(#mb-band)" />
      <rect x="92.6" y="407" width="550.3" height="17" fill="url(#mb-band-shade)" />

      {/* notch + camera */}
      <path d="M336 54.6H400V62.4Q400 66.6 395.8 66.6H340.2Q336 66.6 336 62.4Z" fill="#2e2e2e" />
      <circle cx="368" cy="60.4" r="1.7" fill="#1f1f22" />
      <circle cx="367.6" cy="60" r=".55" fill="#3c3d48" />
    </svg>
  );
}

const BODY = "M190 55H548A112 112 0 0 1 660 167V1134A112 112 0 0 1 548 1246H190A112 112 0 0 1 78 1134V167A112 112 0 0 1 190 55Z";
const PHONE_SCREEN = "M186 79H552A82 82 0 0 1 634 161V1140A82 82 0 0 1 552 1222H186A82 82 0 0 1 104 1140V161A82 82 0 0 1 186 79Z";

function inset(d: number) {
  const x = 78 + d, y = 55 + d, w = 582 - 2 * d, h = 1191 - 2 * d, r = 112 - d;
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}

export function IPhoneArt() {
  return (
    <svg className="device-art" viewBox="68 48 602 1206" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ip-btn-l" x1="73" y1="0" x2="79" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5d999e" />
          <stop offset=".45" stopColor="#2f6468" />
          <stop offset="1" stopColor="#24494c" />
        </linearGradient>
        <linearGradient id="ip-btn-r" x1="659" y1="0" x2="665" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3f7479" />
          <stop offset=".55" stopColor="#7fb6ba" />
          <stop offset="1" stopColor="#5b9499" />
        </linearGradient>
        <linearGradient id="ip-rim" x1="0" y1="55" x2="0" y2="1246" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#a6d3d6" />
          <stop offset=".06" stopColor="#6fadb2" />
          <stop offset=".5" stopColor="#5f9ea3" />
          <stop offset=".94" stopColor="#6aa9ad" />
          <stop offset="1" stopColor="#9ccbce" />
        </linearGradient>
      </defs>

      {/* buttons: action, volume up, volume down (left) and side button (right) */}
      <rect x="73.2" y="303" width="6" height="56" rx="2" fill="url(#ip-btn-l)" />
      <rect x="73.2" y="400" width="6" height="91" rx="2" fill="url(#ip-btn-l)" />
      <rect x="73.2" y="513" width="6" height="91" rx="2" fill="url(#ip-btn-l)" />
      <rect x="658.8" y="430" width="6" height="142" rx="2" fill="url(#ip-btn-r)" />

      {/* titanium band: light outer edge, teal face, dark inner lip */}
      <path d={`${BODY}${PHONE_SCREEN}`} fillRule="evenodd" fill="#9fcdd0" />
      <path d={`${inset(1.4)}${PHONE_SCREEN}`} fillRule="evenodd" fill="url(#ip-rim)" />
      <path d={`${inset(4.6)}${PHONE_SCREEN}`} fillRule="evenodd" fill="#2c5457" />

      {/* antenna lines */}
      <g fill="#3b6c70">
        <rect x="78" y="178" width="6" height="6" />
        <rect x="654" y="178" width="6" height="6" />
        <rect x="78" y="1114" width="6" height="6" />
        <rect x="654" y="1114" width="6" height="6" />
        <rect x="528" y="55" width="6" height="5.5" />
        <rect x="198" y="1240.5" width="6" height="5.5" />
      </g>

      {/* black border glass */}
      <path d={`${inset(6.2)}${PHONE_SCREEN}`} fillRule="evenodd" fill="#0e1010" />
    </svg>
  );
}
