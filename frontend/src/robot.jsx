import React, { useId } from "react";
export function Bot({ violet = false }) {
  const id = useId().replace(/:/g, ""),
    c = violet ? "#8444ef" : "#256aff",
    l = violet ? "#c09afa" : "#77d3ff",
    d = violet ? "#5022ac" : "#1644b4",
    eye = violet ? "#dba9ff" : "#60ecff",
    g = (n) => "url(#" + id + n + ")";
  return (
    <svg aria-hidden="true" viewBox="0 0 180 178" width="100%">
      <defs>
        {[
          [l, c, d],
          ["#fff", "#edf3ff", "#b4c7ee"],
          ["#27395d", "#0d1935", "#101530"],
        ].map(([a, b, e], i) => (
          <linearGradient id={id + i} key={i} x1="0" x2=".45" y2="1">
            <stop stopColor={a} />
            <stop offset=".56" stopColor={b} />
            <stop offset="1" stopColor={e} />
          </linearGradient>
        ))}
      </defs>
      <ellipse fill={c} opacity=".11" cx="90" cy="168" rx="41" ry="5" />
      <g transform={violet ? "translate(180 0) scale(-1 1)" : ""}>
        <path d="M82 35L73 13" stroke={d} strokeWidth="5" />
        <circle cx="73" cy="12" r="9" fill={g(0)} />
        <circle cx="70" cy="9" r="3" fill="white" opacity=".8" />
        <g transform="rotate(-8 90 115)">
          <rect
            x="33"
            y="105"
            rx="12"
            width="23"
            height="38"
            fill={g(0)}
            transform="rotate(25 44 124)"
          />
          <rect
            x="133"
            y="92"
            rx="12"
            width="23"
            height="40"
            fill={g(0)}
            transform="rotate(39 144 112)"
          />
          <path
            fill={g(1)}
            stroke="#c2d4f8"
            d="M51 98H128Q135 155 95 157Q51 158 51 98Z"
          />
          <rect x="75" y="118" width="36" height="19" rx="9" fill={g(0)} />
          <path
            d="M86 127h14m-7-6v12"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
        <g transform="rotate(6 90 70)">
          <rect x="17" y="54" width="145" height="43" rx="16" fill={g(0)} />
          <rect x="27" y="26" width="126" height="88" rx="37" fill={g(0)} />
          <rect x="30" y="28" width="120" height="81" rx="35" fill={g(1)} />
          <rect x="41" y="39" width="101" height="60" rx="26" fill={g(2)} />
          <path
            d="M52 58Q57 45 77 45"
            stroke="#536485"
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {violet ? (
            <path
              d="M60 69q8-17 16 0m29 0q8-17 16 0"
              fill="none"
              stroke={eye}
              strokeWidth="6"
              strokeLinecap="round"
            />
          ) : (
            <g fill={eye}>
              <rect x="64" y="56" width="12" height="22" rx="6" />
              <rect x="109" y="56" width="12" height="22" rx="6" />
            </g>
          )}
          <path
            d="M84 78q8 9 16 0"
            fill="none"
            stroke={eye}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M57 81h8m53 0h8"
            stroke="#ffa4c6"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}
