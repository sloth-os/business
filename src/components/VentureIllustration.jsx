import React from "react";

const palette = {
  cream: "#FFF8E7",
  sand: "#F2E5C9",
  stone: "#E2CEAA",
  edge: "#CEB68F",
  ink: "#3E4936",
  olive: "#747D48",
  leaf: "#959E63",
  lightLeaf: "#B2B982",
  darkLeaf: "#59653D",
  orange: "#DC784B",
  roof: "#C76640",
  roofDark: "#AD5135",
  peach: "#EDAF80",
  bark: "#8B7051",
};

function Tree({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        cx="8"
        cy="3"
        rx="26"
        ry="9"
        fill={palette.olive}
        opacity=".11"
      />
      <path d="M-3 0 0-48 5-48 4 0Z" fill={palette.bark} />
      <path
        d="M2-21-12-38M3-29 15-46"
        fill="none"
        stroke={palette.bark}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="-13" cy="-48" rx="19" ry="24" fill={palette.darkLeaf} />
      <ellipse cx="10" cy="-56" rx="25" ry="27" fill={palette.olive} />
      <ellipse cx="-5" cy="-73" rx="21" ry="23" fill={palette.leaf} />
      <ellipse cx="-16" cy="-60" rx="16" ry="22" fill={palette.leaf} />
      <path
        d="M-19-78C-15-93 1-99 11-87 2-88-8-82-12-70Z"
        fill={palette.lightLeaf}
      />
      <path
        d="M13-77C29-75 38-59 29-43 31-57 25-65 13-68Z"
        fill={palette.darkLeaf}
        opacity=".5"
      />
      <path
        d="m-20-57 4-3m17-20 4-2m11 29 4-3m-22 15 4-2"
        fill="none"
        stroke={palette.cream}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity=".4"
      />
      <circle cx="-11" cy="-72" r="1.5" fill="#C3C68F" />
      <circle cx="20" cy="-57" r="1.2" fill="#B6BA7C" />
    </g>
  );
}

function Parcel({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="m0 0 15-8 17 8-15 8Z" fill="#E8B27B" />
      <path d="M0 0v17l17 9V8Z" fill="#CE925F" />
      <path d="m17 8 15-8v17l-15 9Z" fill="#B98052" />
      <path d="m6-3 17 8 5-3-17-8Z" fill="#F7D8A5" />
      <path d="M23 5v8l5-3V2Z" fill="#ECD0A2" />
      <path d="m4 8 7 3v5l-7-3Z" fill={palette.cream} />
      <path d="m5 10 4 2m-4 0 3 1" stroke={palette.bark} strokeWidth=".6" />
    </g>
  );
}

function Person({
  x,
  y,
  shirt = palette.orange,
  scale = 1,
  flip = false,
  parcel = false,
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}
    >
      <ellipse
        cx="3"
        cy="1"
        rx="10"
        ry="3.4"
        fill={palette.ink}
        opacity=".12"
      />
      <path
        d="m-3-11-2 10m7-10 4 10"
        stroke={palette.ink}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="m-7 0 3 1m8-1 4 1"
        stroke={palette.ink}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M-5-22Q0-26 5-21L6-10Q0-7-6-11Z" fill={shirt} />
      <path
        d="m-5-20-4 9m13-9 5 7 4-2"
        fill="none"
        stroke="#B67C58"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M-1-26v4" stroke="#C58C64" strokeWidth="3" />
      <ellipse cx="0" cy="-29" rx="4.5" ry="5.3" fill="#D5A079" />
      <path d="M-4.5-29c-2-8 11-9 9-1l-3-3-6 1Z" fill={palette.ink} />
      {parcel && (
        <g transform="translate(7 -17)">
          <path d="m0 0 6-3 7 4-6 3Z" fill="#F1C48E" />
          <path d="M0 0v7l7 4V4Z" fill="#D39A65" />
          <path d="m7 4 6-3v7l-6 3Z" fill="#B77D50" />
          <path
            d="m3-1 7 4v4"
            fill="none"
            stroke={palette.cream}
            strokeWidth="1.8"
          />
        </g>
      )}
    </g>
  );
}

function Planter({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="2" cy="3" rx="11" ry="4" fill={palette.ink} opacity=".1" />
      <path d="M-8-9-5 3Q0 7 5 3L8-9Z" fill={palette.roof} />
      <ellipse cy="-9" rx="8" ry="3" fill={palette.peach} />
      <ellipse cy="-9" rx="5.5" ry="1.8" fill={palette.bark} />
      <path d="M0-9v-19" stroke={palette.darkLeaf} strokeWidth="1.8" />
      <path
        d="M0-14Q-14-15-11-26 0-25 0-14ZM1-20Q12-30 12-20 8-14 1-15ZM0-24Q-7-34-1-37 6-32 0-24Z"
        fill={palette.leaf}
      />
      <path d="M1-15Q9-24 14-20 14-12 1-11Z" fill={palette.darkLeaf} />
      <path
        d="M-4-6-2 2"
        stroke={palette.peach}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </g>
  );
}

/** A self-contained, transparent isometric scene for Foundry's dashboard hero. */
export default function VentureIllustration({ className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 600 400"
      className={className}
      role="img"
      aria-label="Foundry startup campus: a terracotta-roofed workshop with solar panels, an open storefront, olive trees, and founders testing ideas and shipping their first orders on floating garden islands."
      focusable="false"
      preserveAspectRatio="xMaxYMid meet"
      fill="none"
    >
      <title>A little place for big ideas</title>
      <desc>
        A playful isometric startup neighborhood, from the seedling garden to
        the maker studio and the Foundry shop, connected by a winding cream path
        under an orange sun.
      </desc>

      {/* A quiet skyline. All shading uses solid color, never gradients. */}
      <g aria-hidden="true">
        <circle cx="488" cy="76" r="42" fill="#EAA06D" />
        <circle cx="488" cy="76" r="33" stroke="#F7C49A" strokeWidth=".8" />
        <path
          d="M449 29a61 61 0 0 1 96 59"
          stroke={palette.roof}
          strokeWidth="1"
          strokeDasharray="2 7"
          opacity=".4"
        />
        <path
          d="m532 32 1.5-5 1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5Z"
          fill={palette.orange}
        />
        <path
          d="m382 70 6-3 6 3m9 12 4-2 4 2"
          stroke={palette.bark}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="435" cy="47" r="2" fill={palette.orange} />
        <path
          d="m548 141 4-4m-4 0 4 4"
          stroke={palette.orange}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M187 141c-21 3-28 19-19 29"
          stroke={palette.edge}
          strokeWidth="1.2"
          strokeDasharray="2 5"
          strokeLinecap="round"
        />
        <circle cx="190" cy="140" r="2.2" fill={palette.edge} />

        {/* Floating land, with a thin, warm cut edge. */}
        <ellipse
          cx="342"
          cy="357"
          rx="166"
          ry="17"
          fill={palette.roof}
          opacity=".065"
        />
        <path
          d="M126 247Q117 239 135 229L277 159Q296 150 315 158L533 259Q552 268 537 280L397 354Q380 364 360 356L142 272Q124 265 126 247Z"
          transform="translate(0 13)"
          fill={palette.edge}
        />
        <path
          d="m142 272 218 84q20 8 37-2l140-74v10l-140 75q-17 9-37 1l-218-84Z"
          fill={palette.stone}
        />
        <path
          d="M126 247Q117 239 135 229L277 159Q296 150 315 158L533 259Q552 268 537 280L397 354Q380 364 360 356L142 272Q124 265 126 247Z"
          fill={palette.sand}
        />
        <path
          d="m140 233 142-69q13-6 27-1"
          stroke={palette.cream}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="m395 355 132-70"
          stroke={palette.cream}
          strokeWidth="1.1"
          opacity=".65"
        />
        <path
          d="m218 309 16 6m7 3 5 2m179 29 12-6m6-3 4-2"
          stroke={palette.edge}
          strokeWidth="1"
          strokeLinecap="round"
          opacity=".7"
        />

        {/* Softly turning campus promenade and stepping stones. */}
        <path
          d="M149 252c48-24 71-5 112 19s74 51 119 36 77-46 132-28"
          stroke="#DDCBA7"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M149 251c48-24 71-5 112 19s74 51 119 36 77-46 132-28"
          stroke="#FFF5DE"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="m224 254 9-5m0 10 9-5m1 10 9-5m41 28 9-6m2 12 9-7m2 12 9-7m77-7 6 10m4-14 7 10m4-15 7 10"
          stroke="#DFCEAD"
          strokeWidth="1.4"
        />
        <path
          d="M323 306q16 8 30 5m87-27q13-8 24-9"
          stroke="#EBDDBF"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="m184 221 7-4 7 4-7 4Zm15-8 7-4 7 4-7 4Zm15-8 7-4 7 4-7 4Z"
          fill={palette.cream}
        />
        <path
          d="m471 248 8-4 8 4-8 4Zm16 8 8-4 8 4-8 4Z"
          fill={palette.cream}
        />

        {/* Back garden and little roof terrace studio. */}
        <Tree x={451} y={196} scale={0.65} />
        <path
          d="m191 205 57-27 54 27-56 29Z"
          fill={palette.ink}
          opacity=".09"
        />
        <g transform="translate(194 155)">
          <path d="m0 0 44-22 54 27-44 22Z" fill={palette.cream} />
          <path d="M0 0v45l54 27V27Z" fill="#F8ECD2" />
          <path d="m54 27 44-22v45L54 72Z" fill={palette.stone} />
          <path d="m-4-5 46-23 60 30-46 23Z" fill={palette.orange} />
          <path d="M-4-5v6l60 30v-6Z" fill={palette.roof} />
          <path d="m56 25 46-23v6L56 31Z" fill={palette.roofDark} />
          <path d="m5-5 37-18 47 23-36 18Z" fill="#E79464" />
          <g transform="matrix(1 .5 0 1 0 0)">
            <rect
              x="8"
              y="12"
              width="36"
              height="24"
              rx="1"
              fill={palette.bark}
            />
            <rect x="10" y="14" width="32" height="20" fill={palette.ink} />
            <path
              d="M25 14v20M10 27h32"
              stroke={palette.sand}
              strokeWidth="1.6"
            />
            <path d="M13 17h8m-8 3h5" stroke="#A9B18A" strokeWidth="1.1" />
            <path d="M4 42h46" stroke={palette.stone} strokeWidth="2" />
            <text
              x="26"
              y="8"
              fill={palette.ink}
              fontFamily="Arial, sans-serif"
              fontSize="4.7"
              fontWeight="700"
              letterSpacing="1"
              textAnchor="middle"
            >
              THE STUDIO
            </text>
          </g>
          <path d="m66 31 17-8v24l-17 8Z" fill={palette.olive} />
          <path d="m68 33 13-6v17l-13 6Z" fill="#A8AF82" />
          <path d="m75 30 0 17" stroke={palette.cream} strokeWidth="1" />
        </g>
        <Planter x={229} y={153} scale={0.64} />
        <Tree x={161} y={241} scale={0.83} />

        {/* Workshop cast shadow and cream masonry. */}
        <path
          d="m259 233 92-44 112 61-99 50Z"
          fill={palette.ink}
          opacity=".1"
        />
        <path d="M246 163v70l104 52v-70Z" fill={palette.cream} />
        <path d="m350 215 87-43.5v70L350 285Z" fill="#DFCFAD" />
        <path d="m246 163 52-9 52 61Z" fill="#F6E8CD" />
        <path d="m246 226 104 52v7l-104-52Z" fill="#E8D6B4" />
        <path d="m350 278 87-43.5v7L350 285Z" fill="#C9B38E" />
        <path
          d="m354 220 79-39m-79 83 79-39"
          stroke="#CDBB97"
          strokeWidth=".8"
          opacity=".55"
        />
        <path
          d="m249 222 9 4m-5-8 10 5m70 41 10 5m-8-12 10 5"
          stroke="#DCC7A1"
          strokeWidth="1"
        />

        {/* Side glazing, with tiny workbenches and pendant lights. */}
        <g transform="matrix(1 -.5 0 1 350 215)">
          {[15, 51].map((x) => (
            <g key={x}>
              <rect
                x={x - 2}
                y="16"
                width="27"
                height="31"
                rx="1"
                fill="#BEA982"
              />
              <rect x={x} y="18" width="23" height="26" fill="#59684E" />
              <path d={`M${x + 3} 20h8v8h-8Z`} fill="#8F9E77" />
              <path
                d={`M${x + 6} 37h14m-11 0v6m9-6v6`}
                stroke="#D4C29D"
                strokeWidth="1.4"
              />
              <path
                d={`M${x + 13} 18v7m-3 0h6l-1-2h-4Z`}
                stroke="#E8C995"
                strokeWidth="1"
              />
              <path
                d={`M${x + 11.5} 18v26M${x} 32h23`}
                stroke={palette.sand}
                strokeWidth="1.5"
              />
              <path d={`M${x - 3} 47h29v3h-29Z`} fill={palette.cream} />
            </g>
          ))}
          <rect
            x="33"
            y="55"
            width="28"
            height="8"
            rx="1"
            fill={palette.cream}
          />
          <text
            x="47"
            y="60.5"
            textAnchor="middle"
            fill={palette.olive}
            fontFamily="Arial, sans-serif"
            fontWeight="700"
            fontSize="4"
            letterSpacing=".7"
          >
            IDEAS AT WORK
          </text>
          <path d="M5 4v61m77-60v60" stroke="#F3E7CA" strokeWidth="2.4" />
        </g>

        {/* Terracotta roof, individual standing seams, and a solar array. */}
        <path d="m240 161 92-46 54-10-88 45Z" fill="#E59162" />
        <path d="m298 150 88-45 56 65-92 46Z" fill={palette.roof} />
        <path
          d="m240 161 58-11 52 66v6l-53-65-57 10Z"
          fill={palette.roofDark}
        />
        <path d="m350 216 92-46v6l-92 46Z" fill="#A95135" />
        <path
          d="m298 150 88-45"
          stroke="#F2B587"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="m243 160 88-43" stroke="#F5BB8F" strokeWidth="1.1" />
        <g transform="matrix(1 -.5 1 1.1731 298 150)">
          {[8, 20, 32, 44, 56, 68, 80].map((x) => (
            <path
              key={x}
              d={`M${x} 3v48`}
              stroke={palette.roofDark}
              strokeWidth=".9"
              opacity=".55"
            />
          ))}
          <path d="M17 15h56v27H17Z" fill={palette.roofDark} opacity=".55" />
          <rect
            x="15"
            y="12"
            width="56"
            height="27"
            rx=".8"
            fill="#3F5047"
            stroke="#B9BF9B"
            strokeWidth="1.6"
          />
          <path d="M16 13h54v8H16Z" fill="#637768" />
          <path
            d="M26 13v25m11-25v25m11-25v25m11-25v25M16 21h54M16 30h54"
            stroke="#ADB89A"
            strokeWidth=".7"
          />
          <path
            d="m18 14 9 0-9 7Zm32 18h9l-9 5Z"
            fill="#D7DFC0"
            opacity=".26"
          />
          <path d="M18 41v2m50-2v2" stroke={palette.ink} strokeWidth="1.6" />
        </g>
        <g>
          <path d="m329 139 12-6 13 6-12 6Z" fill={palette.roofDark} />
          <path d="M329 118v21l13 6v-21Z" fill={palette.sand} />
          <path d="m342 124 12-6v21l-12 6Z" fill={palette.stone} />
          <path d="m326 116 15-7 16 8-15 7Z" fill={palette.cream} />
          <path d="m326 116 16 8v4l-16-8Z" fill={palette.roof} />
          <path d="m342 124 15-7v4l-15 7Z" fill={palette.roofDark} />
          <path d="m333 116 8-4 9 4-8 4Z" fill={palette.ink} />
        </g>

        {/* Gable badge, shop windows, signage and an open door. */}
        <g transform="matrix(1 .5 0 1 246 163)">
          <circle cx="52" cy="-12" r="8.8" fill={palette.stone} />
          <circle cx="52" cy="-12" r="6.8" fill={palette.olive} />
          <path
            d="M49-8v-8h7m-7 4h5"
            stroke={palette.cream}
            strokeWidth="1.7"
            strokeLinecap="square"
          />
          <rect x="9" y="6" width="86" height="16" rx="1.3" fill="#E8D8B7" />
          <rect
            x="10"
            y="5"
            width="84"
            height="14"
            rx="1.3"
            fill={palette.cream}
            stroke="#DAC6A3"
            strokeWidth=".8"
          />
          <text
            x="52"
            y="15"
            fill={palette.ink}
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="11.4"
            fontWeight="700"
            letterSpacing="2.2"
            textAnchor="middle"
          >
            FOUNDRY
          </text>
          <rect
            x="9"
            y="31"
            width="43"
            height="28"
            rx=".7"
            fill={palette.bark}
          />
          <rect x="11" y="33" width="39" height="24" fill={palette.ink} />
          <path d="M12 50h37" stroke="#D5C39A" strokeWidth="2" />
          <path d="M14 46h6v4h-6Zm10-3h6v7h-6Zm11 2h10v5H35Z" fill="#D99867" />
          <path
            d="M15 46v-6m3 6v-8m20 7v-5m4 5v-7"
            stroke="#A8AF78"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M31 33v24M11 41h39"
            stroke={palette.sand}
            strokeWidth="1.7"
          />
          <path d="m14 35 9 0-9 10Z" fill="#AEBB96" opacity=".3" />
          <path d="M7 59h47v3H7Z" fill={palette.stone} />
          <rect x="64" y="29" width="27" height="41" fill="#BBA780" />
          <rect x="67" y="31" width="21" height="39" fill={palette.ink} />
          <path d="m68 32 13 4v33l-13 1Z" fill={palette.olive} />
          <path d="m70 35 9 3v18l-9-2Z" fill="#A5AF85" />
          <path d="m72 37 5 2-5 9Z" fill="#CAD0AC" opacity=".65" />
          <circle cx="78" cy="60" r="1" fill={palette.cream} />
          <path d="M70 45h7v6h-7Z" fill={palette.cream} />
          <text
            x="73.5"
            y="49.3"
            textAnchor="middle"
            fontFamily="Arial, sans-serif"
            fontWeight="700"
            fontSize="2.6"
            fill={palette.ink}
          >
            OPEN
          </text>
          <path d="M61 70h33v3H61Z" fill={palette.edge} />
          <path d="M61 70h33l-5 3H56Z" fill={palette.cream} />
          <path d="M5 33v23m92-23v31" stroke="#D2B587" strokeWidth="1.5" />
          <path d="M1 24h102L93 36H-9Z" fill={palette.orange} />
          {[1, 35, 69].map((x) => (
            <path
              key={x}
              d={`M${x} 24h17l-10 12H${x - 10}Z`}
              fill={palette.cream}
            />
          ))}
          <path
            d="M-9 36H93v5q-4 3-8 0-4 3-8 0-4 3-8 0-4 3-8 0-4 3-8 0-4 3-8 0-4 3-8 0-4 3-8 0-4 3-8 0-4 3-8 0-4 3-8 0-4 3-6 0Z"
            fill={palette.roof}
          />
          <path
            d="M-9 36H8v5q-4 3-8 0-4 3-9 0Zm34 0h17v5q-4 3-8 0-4 3-9 0Zm34 0h17v5q-4 3-8 0-4 3-9 0Z"
            fill={palette.sand}
          />
          <path d="M1 24h102" stroke="#F3B78C" strokeWidth="1.1" />
        </g>

        {/* Dispatch yard and a bicycle waiting against the wall. */}
        <path
          d="m425 265 28-14 37 18-28 15Z"
          fill={palette.ink}
          opacity=".08"
        />
        <path d="m425 267 29-14 38 19-29 15Z" fill="#C4AD88" />
        <path
          d="m425 267 38 20v4l-38-20Zm38 20 29-15v4l-29 15Z"
          fill="#AE9470"
        />
        <path
          d="m432 267 28-14m-19 18 28-14m-19 19 28-14m-19 19 28-14"
          stroke="#E9D5B2"
          strokeWidth="3"
        />
        <Parcel x={431} y={254} scale={0.7} />
        <Parcel x={454} y={262} scale={0.64} />
        <Parcel x={444} y={242} scale={0.57} />
        <g transform="translate(396 264)">
          <ellipse
            cx="16"
            cy="10"
            rx="29"
            ry="5"
            fill={palette.ink}
            opacity=".07"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="8"
            ry="9"
            stroke={palette.ink}
            strokeWidth="1.6"
          />
          <ellipse
            cx="31"
            cy="-15"
            rx="8"
            ry="9"
            stroke={palette.ink}
            strokeWidth="1.6"
          />
          <path
            d="m0 0 8-21 10 13L0 0l15-7 9-23 7 15M8-21l17-9m-20 7 6-3m11-5 6-3 3 2"
            stroke={palette.roof}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m5-24 7-3m15-7 5-2"
            stroke={palette.ink}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="m16-9 3 2-1 3" stroke={palette.bark} strokeWidth="1.1" />
          <circle cx="15" cy="-7" r="2" fill={palette.ink} />
        </g>
        <Tree x={492} y={234} scale={1.03} />
        <Planter x={363} y={288} scale={0.75} />

        {/* Founders, a meeting terrace, and a little sidewalk chalkboard. */}
        <Person x={211} y={245} shirt={palette.olive} scale={0.79} flip />
        <Person x={303} y={291} scale={0.88} />
        <Person x={389} y={316} shirt={palette.olive} scale={0.93} parcel />
        <Person x={485} y={286} shirt="#D9A26D" scale={0.77} flip />
        <g transform="translate(274 279)">
          <path d="m-7 15 16-8 11 5-15 9Z" fill={palette.ink} opacity=".1" />
          <path
            d="M-3-10-8 15m16-19 6 16"
            stroke={palette.bark}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path d="m-5-12 15 7v21l-15-7Z" fill={palette.bark} />
          <path d="m-3-9 11 5v16L-3 7Z" fill={palette.ink} />
          <g transform="matrix(1 .47 0 1 -1 -6)">
            <text
              x="3"
              y="4"
              textAnchor="middle"
              fontFamily="Arial, sans-serif"
              fontSize="3.4"
              fontWeight="700"
              fill={palette.cream}
            >
              BIG
            </text>
            <text
              x="3"
              y="8.5"
              textAnchor="middle"
              fontFamily="Arial, sans-serif"
              fontSize="3.2"
              fontWeight="700"
              fill={palette.cream}
            >
              IDEAS
            </text>
            <path d="M0 12h6" stroke={palette.peach} strokeWidth=".8" />
          </g>
        </g>
        <g transform="translate(182 274)">
          <path
            d="m-13 2 26 13m-23-8v8m20-3v8"
            stroke={palette.bark}
            strokeWidth="2"
          />
          <path d="m-16-2 7-4 29 14-7 4Z" fill={palette.orange} />
          <path d="m-15-10 28 14v7l-28-14Z" fill="#D29265" />
          <path d="m-12-8 22 11" stroke={palette.peach} strokeWidth="1" />
        </g>
        <g transform="translate(424 313)">
          <ellipse
            cx="2"
            cy="2"
            rx="20"
            ry="6"
            fill={palette.ink}
            opacity=".08"
          />
          <path
            d="M0-16V0m0-4-10 6m10-6 10 6"
            stroke={palette.bark}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse cy="-17" rx="17" ry="8" fill={palette.stone} />
          <ellipse cy="-19" rx="17" ry="7.5" fill={palette.cream} />
          <path d="m-7-21 7-3 7 4-7 3Z" fill="#D7DEBF" />
          <path d="m-7-21-1-6 8 4v6Z" fill={palette.olive} />
          <path d="m-6-25 5 2" stroke="#C5CEAB" strokeWidth=".7" />
          <ellipse cx="9" cy="-19" rx="2.1" ry="1" fill={palette.roof} />
          <path d="M7-19v-3h4v3" fill={palette.orange} />
          <path d="M11-22q3 0 1 2" stroke={palette.orange} strokeWidth="1" />
        </g>
        <g transform="translate(447 321)">
          <path
            d="m-5-9-2 12m12-7 2 12M-5-17v10l10 5v-10"
            stroke={palette.olive}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="m-7-8 8-4 9 5-8 4Z" fill={palette.leaf} />
        </g>

        {/* Wayfinding and the planted front edge. */}
        <g transform="translate(469 316)">
          <ellipse
            cx="3"
            cy="2"
            rx="10"
            ry="3"
            fill={palette.ink}
            opacity=".08"
          />
          <path d="M0 1v-43" stroke={palette.bark} strokeWidth="3" />
          <path d="m-16-40 30-15 6 3-6 8-30 15Z" fill={palette.cream} />
          <path d="m-12-25 28-14v9l-28 14-5-2Z" fill={palette.olive} />
          <g transform="matrix(1 -.5 0 1 -11 -39)">
            <text
              x="0"
              y="3.5"
              fill={palette.ink}
              fontSize="4.6"
              fontWeight="700"
              letterSpacing="1"
              fontFamily="Arial, sans-serif"
            >
              LAUNCH
            </text>
            <text
              x="4"
              y="18"
              fill={palette.cream}
              fontSize="4.1"
              fontWeight="700"
              letterSpacing=".8"
              fontFamily="Arial, sans-serif"
            >
              GROW
            </text>
          </g>
        </g>
        <Tree x={224} y={313} scale={0.76} />
        <Planter x={257} y={313} scale={0.68} />
        <path d="m288 329 21-10 39 18-22 12Z" fill="#CEBD96" />
        <path d="m288 325 21-10 39 18-22 12Z" fill={palette.cream} />
        <path d="m294 325 15-7 32 15-15 8Z" fill="#A2A775" />
        <path
          d="m302 325 25 12m-18-16 25 12"
          stroke={palette.olive}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${302 + i * 7} ${325 + i * 3.3})`}>
            <path
              d="M0 0v-6m0 3q-7 0-5-5 5 0 5 5m0 1q6-5 7-1-1 4-7 3"
              fill={palette.darkLeaf}
              stroke={palette.darkLeaf}
              strokeWidth=".7"
            />
          </g>
        ))}
        <path
          d="m359 337 2-4 2 4m-1-4v6m42-7 2-5 2 4m-1-3v6m-236-67 2-4 2 4m29 36 2-4 2 4m295-30 2-4 2 4"
          stroke={palette.olive}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="m269 334 5 2m96 11 5-2m128-77 4 2m-313-30 4 2"
          stroke={palette.edge}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="398" cy="334" r="1.5" fill={palette.orange} />
        <circle cx="404" cy="337" r="1" fill={palette.orange} />

        {/* A separate seedling island: the first idea becoming a venture. */}
        <path
          d="M82 306l31-16q9-4 18 0l30 15q10 5 0 11l-31 17q-8 4-16 0l-32-16q-11-5 0-11Z"
          transform="translate(0 8)"
          fill={palette.edge}
        />
        <path
          d="M82 306l31-16q9-4 18 0l30 15q10 5 0 11l-31 17q-8 4-16 0l-32-16q-11-5 0-11Z"
          fill={palette.sand}
        />
        <path
          d="m90 307 27-14q6-3 12 0l23 12"
          stroke={palette.cream}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path d="m100 310 21-11 24 12-21 12Z" fill={palette.stone} />
        <path d="m104 310 17-9 20 10-17 9Z" fill="#9D9E6D" />
        <path
          d="M123 312v-34"
          stroke={palette.darkLeaf}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M122 299q-25-2-21-20 20 0 21 20Z" fill={palette.olive} />
        <path d="M124 290q0-21 20-21 2 18-20 21Z" fill={palette.leaf} />
        <path
          d="m106 284 16 15m17-24-15 15"
          stroke={palette.lightLeaf}
          strokeWidth="1"
        />
        <path d="m139 316 8-4v-12l-8 4Z" fill={palette.cream} />
        <path
          d="M142 314v7m0-16 3-1m-3 4 3-1"
          stroke={palette.bark}
          strokeWidth=".9"
        />
        <path
          d="M164 323q13 8 29 0"
          stroke={palette.bark}
          strokeWidth="1"
          strokeDasharray="2 4"
          strokeLinecap="round"
          opacity=".55"
        />

        {/* A floating satellite tile and a few last quiet points of color. */}
        <path
          d="m528 313 21-11q6-3 12 0l17 8q6 3 0 7l-21 11q-5 3-11 0l-18-9q-5-3 0-6Z"
          transform="translate(0 6)"
          fill={palette.edge}
        />
        <path
          d="m528 313 21-11q6-3 12 0l17 8q6 3 0 7l-21 11q-5 3-11 0l-18-9q-5-3 0-6Z"
          fill={palette.cream}
        />
        <Planter x={553} y={316} scale={0.62} />
        <path
          d="m537 317 5 2m21-13 4 2"
          stroke={palette.stone}
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          d="m516 331 3-1m-14 8 2-1"
          stroke={palette.orange}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="183" cy="189" r="1.8" fill={palette.orange} />
        <circle cx="548" cy="244" r="2" fill={palette.orange} />
        <path d="m276 122 1-4 1 4 4 1-4 1-1 4-1-4-4-1Z" fill={palette.orange} />
      </g>
    </svg>
  );
}
