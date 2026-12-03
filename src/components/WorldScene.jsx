import React, { useId } from "react";

// Every solid uses the same 30° projection. Landmark coordinates are screen-space
// anchors, so the interactive overlay can remain independent of the illustration.
const ISO = Math.sqrt(3) / 2;
const point = (u, v, z = 0) => [(u - v) * ISO, (u + v) / 2 - z];
const points = (vertices) =>
  vertices.map((v) => point(...v).join(",")).join(" ");
const range = (n) => Array.from({ length: n }, (_, i) => i);

const ISLAND =
  "M237 479C227 421 293 385 354 352C413 321 438 268 522 254C599 241 628 191 726 180C803 169 839 183 901 198C956 210 993 211 1056 238C1135 270 1165 315 1234 331C1304 347 1335 394 1330 443C1325 480 1371 495 1390 532C1415 581 1374 611 1321 632C1272 653 1269 687 1288 724C1312 770 1363 782 1325 827C1284 876 1167 887 1088 916C1007 946 939 926 865 918C788 909 742 933 670 913C607 896 571 891 511 879C433 864 377 840 335 800C292 760 302 716 260 685C215 651 214 617 222 573C228 541 247 514 237 479Z";

const WATER =
  "M1218 569C1283 553 1371 578 1420 627C1470 678 1460 736 1419 786C1375 841 1305 868 1248 892C1178 923 1123 944 1030 938C965 934 915 919 878 905C945 905 1009 872 1020 835C1032 793 1003 782 1046 750C1090 716 1141 719 1174 693C1215 661 1180 600 1218 569Z";

function colors(night) {
  return {
    ink: night ? "#173b39" : "#315144",
    darkest: "#1c3f36",
    land: night ? "#567b6b" : "#a9bc94",
    lawn: night ? "#60816d" : "#bbcba1",
    lawnLight: night ? "#789479" : "#c8d4ad",
    edge: night ? "#45695e" : "#78977a",
    rock: night ? "#2a4b45" : "#466858",
    road: night ? "#a2af94" : "#ecdfc1",
    roadEdge: night ? "#8d9b84" : "#c6c5a1",
    cream: night ? "#ced1b3" : "#fff1d2",
    wall: night ? "#9db09b" : "#ecd6af",
    wallShade: night ? "#728d7f" : "#c2bb95",
    stone: night ? "#a1b09a" : "#d8d0b1",
    roof: night ? "#a87361" : "#d09168",
    roofLight: night ? "#bd8e73" : "#e4ab7e",
    roofShade: night ? "#755852" : "#a9654e",
    sage: night ? "#73948b" : "#8daa90",
    sageLight: night ? "#96afa0" : "#c2d2af",
    sageShade: night ? "#4f756d" : "#668570",
    wood: night ? "#8a8d71" : "#b49b70",
    woodLight: night ? "#b0ae89" : "#d5bb8a",
    woodShade: night ? "#596e5c" : "#897d59",
    pine: night ? "#254f46" : "#38664c",
    leaf: night ? "#39715c" : "#5a8659",
    leafLight: night ? "#609373" : "#88a66e",
    trunk: night ? "#536956" : "#817e57",
    amber: "#efbb6c",
    window: night ? "#f8d38c" : "#5c8580",
    water: night ? "#28676a" : "#408b83",
    waterLight: night ? "#61978d" : "#87bab0",
    foam: night ? "#7eaca1" : "#c2d9bb",
    shadow: "#193b34",
    terracotta: night ? "#cc8b70" : "#c67852",
  };
}

function IsoBox({ x = 0, y = 0, w, d, h, top, front, side, stroke }) {
  const a = [-w / 2, -d / 2];
  const b = [w / 2, -d / 2];
  const c = [w / 2, d / 2];
  const e = [-w / 2, d / 2];
  return (
    <g
      transform={`translate(${x} ${y})`}
      stroke={stroke}
      strokeLinejoin="round"
    >
      <polygon
        points={points([
          [...e, h],
          [...c, h],
          [...c, 0],
          [...e, 0],
        ])}
        fill={front}
      />
      <polygon
        points={points([
          [...c, h],
          [...b, h],
          [...b, 0],
          [...c, 0],
        ])}
        fill={side}
      />
      <polygon
        points={points([
          [...a, h],
          [...b, h],
          [...c, h],
          [...e, h],
        ])}
        fill={top}
      />
    </g>
  );
}

function CastShadow({ x = 0, y = 0, w = 100, d = 70, h = 70, opacity = 0.15 }) {
  const a = point(-w / 2, d / 2);
  const b = point(w / 2, -d / 2);
  const c = point(w / 2, d / 2);
  return (
    <polygon
      transform={`translate(${x} ${y})`}
      points={[
        a,
        c,
        b,
        [b[0] + h * 0.86, b[1] + h * 0.47],
        [c[0] + h * 0.9, c[1] + h * 0.48],
        [a[0] + h * 0.86, a[1] + h * 0.47],
      ]
        .map((v) => v.join(","))
        .join(" ")}
      fill="#193b34"
      opacity={opacity}
    />
  );
}

function Facade({ w, d, face = "front", children }) {
  return (
    <g
      transform={
        face === "front"
          ? `matrix(${ISO} .5 0 1 ${(-d * ISO) / 2} ${d / 4})`
          : `matrix(${-ISO} .5 0 1 ${(w * ISO) / 2} ${w / 4})`
      }
    >
      {children}
    </g>
  );
}

function Window({
  x,
  y,
  width = 13,
  height = 21,
  lit = false,
  ctx,
  cross = true,
}) {
  const { p, id } = ctx;
  return (
    <g>
      <rect
        x={x - 1.5}
        y={y - 1.5}
        width={width + 3}
        height={height + 3}
        rx="1"
        fill={p.wallShade}
      />
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx=".8"
        fill={lit ? `url(#${id}-window)` : p.window}
      />
      {!lit && (
        <path
          d={`M${x + 2} ${y + height - 3}v-${height - 7}h${width - 4}`}
          fill="none"
          stroke="#b7d1c0"
          strokeWidth="1.2"
          opacity=".65"
        />
      )}
      {lit && (
        <rect
          x={x + 2}
          y={y + 2}
          width={width - 4}
          height="3"
          fill="#fff1b6"
          opacity=".65"
        />
      )}
      {cross && (
        <path
          d={`M${x + width / 2} ${y}v${height}M${x} ${y + height * 0.45}h${width}`}
          fill="none"
          stroke={p.woodShade}
          strokeWidth="1.5"
        />
      )}
      <path
        d={`M${x - 2} ${y + height + 1}h${width + 4}`}
        stroke={p.cream}
        strokeWidth="2.5"
      />
    </g>
  );
}

function Windows({
  w,
  d,
  h,
  columns = 3,
  rows = 1,
  face = "front",
  ctx,
  lit = false,
}) {
  const span = face === "front" ? w : d;
  return (
    <Facade w={w} d={d} face={face}>
      {range(rows).flatMap((row) =>
        range(columns).map((col) => (
          <Window
            key={`${row}-${col}`}
            x={-span / 2 + (span / (columns + 1)) * (col + 1) - 6.5}
            y={-h + 18 + row * 31}
            ctx={ctx}
            lit={lit || (ctx.night && (col + row) % 3 !== 2)}
          />
        )),
      )}
    </Facade>
  );
}

function GableRoof({
  w,
  d,
  h,
  rise = 25,
  ctx,
  metal = false,
  panels = false,
  skylight = false,
}) {
  const { p } = ctx;
  const a = w / 2 + 7;
  const b = d / 2 + 7;
  const roofPoint = (u, v) => [u, v, h + rise * (1 - Math.abs(v) / b)];
  const panelPoints = (u, v, pw, pd) =>
    points([
      roofPoint(u, v),
      roofPoint(u + pw, v),
      roofPoint(u + pw, v + pd),
      roofPoint(u, v + pd),
    ]);
  return (
    <g strokeLinejoin="round">
      <polygon
        points={points([
          [a - 3, -b, h],
          [a - 3, b, h],
          [a - 3, 0, h + rise],
        ])}
        fill={p.wallShade}
      />
      <polygon
        points={points([
          [-a, -b, h],
          [a, -b, h],
          [a, 0, h + rise],
          [-a, 0, h + rise],
        ])}
        fill={metal ? p.sageLight : p.roofLight}
      />
      <polygon
        points={points([
          [-a, 0, h + rise],
          [a, 0, h + rise],
          [a, b, h],
          [-a, b, h],
        ])}
        fill={metal ? p.sage : p.roof}
      />
      {range(Math.ceil(w / 13)).map((i) => {
        const u = -a + 7 + i * 13;
        return (
          <polyline
            key={i}
            points={points([
              [u, -b, h],
              [u, 0, h + rise],
              [u, b, h],
            ])}
            fill="none"
            stroke={metal ? p.sageShade : p.roofShade}
            strokeWidth={metal ? 1.2 : 0.8}
            opacity={metal ? 0.5 : 0.38}
          />
        );
      })}
      {!metal &&
        range(3).map((i) => (
          <polyline
            key={i}
            points={points([
              roofPoint(-a, ((i + 1) * b) / 4),
              roofPoint(a, ((i + 1) * b) / 4),
            ])}
            fill="none"
            stroke={p.roofLight}
            strokeWidth="1"
            opacity=".5"
          />
        ))}
      <polyline
        points={points([
          [-a, b, h - 3],
          [a, b, h - 3],
          [a, -b, h - 3],
        ])}
        fill="none"
        stroke={metal ? p.sageShade : p.roofShade}
        strokeWidth="4"
      />
      <path
        d={`M${point(-a - 1, 0, h + rise + 1)}L${point(a + 1, 0, h + rise + 1)}`}
        fill="none"
        stroke={metal ? p.sageLight : p.roofLight}
        strokeWidth="3.4"
      />
      {panels && (
        <g>
          <polygon
            points={panelPoints(-a + 17, 7, w * 0.5, b * 0.66)}
            fill={p.cream}
          />
          <polygon
            points={panelPoints(-a + 19, 9, w * 0.5 - 4, b * 0.66 - 4)}
            fill={ctx.night ? "#365d69" : "#3e646c"}
          />
          {range(5).map((i) => (
            <polyline
              key={i}
              points={points([
                roofPoint(-a + 19 + (i * (w * 0.5 - 4)) / 4, 9),
                roofPoint(-a + 19 + (i * (w * 0.5 - 4)) / 4, b * 0.66 + 5),
              ])}
              fill="none"
              stroke="#91b7ae"
              strokeWidth=".8"
              opacity=".8"
            />
          ))}
          <polyline
            points={points([
              roofPoint(-a + 19, b * 0.34 + 5),
              roofPoint(-a + 15 + w * 0.5, b * 0.34 + 5),
            ])}
            fill="none"
            stroke="#91b7ae"
            strokeWidth=".8"
          />
          <polygon
            points={panelPoints(-a + 20, 10, w * 0.5 - 6, 4)}
            fill="#d6ece1"
            opacity=".25"
          />
        </g>
      )}
      {skylight && (
        <g>
          <polygon
            points={panelPoints(a - 48, 7, 30, b * 0.64)}
            fill={p.cream}
            stroke={p.sageShade}
            strokeWidth="1"
          />
          <polygon
            points={panelPoints(a - 45, 10, 24, b * 0.64 - 6)}
            fill={ctx.night ? "#f4ca82" : "#88bab0"}
          />
          <polyline
            points={points([
              roofPoint(a - 33, 10),
              roofPoint(a - 33, b * 0.64 + 4),
            ])}
            fill="none"
            stroke={p.cream}
            strokeWidth="2"
          />
          <polygon
            points={panelPoints(a - 43, 11, 6, b * 0.64 - 9)}
            fill="#fff1d2"
            opacity=".4"
          />
        </g>
      )}
    </g>
  );
}

function Tree({ x, y, size = 1, kind = "round", ctx }) {
  const { p } = ctx;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="m-10 1 28-9 38 25-23 11Z" fill={p.shadow} opacity=".13" />
      <ellipse cy="1" rx="17" ry="6" fill={p.pine} opacity=".2" />
      <path d="M-3 0-2-38 3-38 4 0Z" fill={p.trunk} />
      {kind === "pine" ? (
        <g>
          <path
            d="M0-86 23-42 12-42 29-17Q0-4-28-18l16-25h-11Z"
            fill={p.pine}
          />
          <path d="M0-86 0-13Q-17-14-28-18l16-25h-11Z" fill={p.leaf} />
          <path
            d="M0-86-9-47-23-42ZM-2-48-9-25-28-18Z"
            fill={p.leafLight}
            opacity=".6"
          />
          <path
            d="m-18-46 18 6 16-4M-16-28 16-20"
            fill="none"
            stroke={p.pine}
            strokeWidth="1.1"
            opacity=".45"
          />
        </g>
      ) : kind === "cypress" ? (
        <g>
          <path
            d="M0-94C-13-76-21-43-16-22-12-9 9-7 15-24 21-47 10-79 0-94Z"
            fill={p.pine}
          />
          <path d="M0-94C-13-76-21-43-16-22-12-12-4-11 0-14Z" fill={p.leaf} />
          <path
            d="M-3-74-10-35M-3-54-7-26"
            stroke={p.leafLight}
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".4"
          />
        </g>
      ) : (
        <g>
          <path
            d="M0-18c-31 1-42-19-30-37-7-17 9-33 25-29 18-11 38 2 35 20 18 13 11 41-10 43Z"
            fill={p.pine}
          />
          <ellipse cx="-12" cy="-51" rx="24" ry="27" fill={p.leaf} />
          <ellipse cx="5" cy="-66" rx="25" ry="25" fill={p.leaf} />
          <path
            d="M-27-59c-3-18 15-31 30-26-16 6-22 14-24 28ZM3-86c17-2 27 9 26 20-6-9-11-12-23-12Z"
            fill={p.leafLight}
          />
          <path
            d="M-7-22q8-10 9-26M-7-31l-12-10"
            fill="none"
            stroke={p.trunk}
            strokeWidth="2.2"
          />
          <path
            d="m-22-63 4-3m12-12 4-2m15 13 4 1m-34 17 3-1"
            stroke={p.cream}
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity=".35"
          />
        </g>
      )}
    </g>
  );
}

function Bush({ x, y, size = 1, flowers = false, ctx }) {
  const { p } = ctx;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cy="1" rx="22" ry="7" fill={p.shadow} opacity=".12" />
      <path
        d="M-24-4C-29-16-17-22-9-18-7-31 12-31 15-19 28-21 33-7 22-2 7 6-11 4-24-4Z"
        fill={p.leaf}
      />
      <path
        d="M-23-9c-3-8 7-14 15-9-2-11 10-16 17-8-13 0-8 11-16 11-7-3-12-1-16 6Z"
        fill={p.leafLight}
      />
      {flowers &&
        [
          [-15, -12],
          [0, -18],
          [12, -10],
          [5, -6],
        ].map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r="2.4"
            fill={i % 2 ? p.cream : p.amber}
          />
        ))}
    </g>
  );
}

function Person({ x, y, shirt, size = 1, flip = false, carry = false, ctx }) {
  const skin = Math.round(x + y) % 3 === 0 ? "#a97050" : "#d3a17b";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`}>
      <ellipse
        cx="4"
        cy="1"
        rx="8"
        ry="2.8"
        fill={ctx.p.shadow}
        opacity=".18"
      />
      <path
        d="m-2-8-2 8m6-8 3 8"
        stroke={ctx.p.ink}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M-4-18Q0-21 4-18L5-8Q0-5-5-9Z"
        fill={shirt || ctx.p.terracotta}
      />
      <path
        d="m-4-16-3 7m11-7 3 6 3-1"
        stroke={skin}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <circle cy="-23" r="3.8" fill={skin} />
      <path d="M-3.8-23c-1-6 9-7 8 0l-3-2-4 1Z" fill={ctx.p.ink} />
      {carry && (
        <g transform="translate(7 -8)">
          <path d="m-2-5 5-3 7 4-5 3Z" fill={ctx.p.woodLight} />
          <path d="M-2-5v6l7 4v-6Z" fill={ctx.p.wood} />
          <path d="m5-1 5-3v6L5 5Z" fill={ctx.p.woodShade} />
          <path
            d="m1-6 6 4v4"
            stroke={ctx.p.cream}
            strokeWidth="1.3"
            fill="none"
          />
        </g>
      )}
    </g>
  );
}

function Parcel({ x, y, size = 1, ctx, marked = false }) {
  const { p } = ctx;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <IsoBox
        w={17}
        d={14}
        h={13}
        top={p.woodLight}
        front={p.wood}
        side={p.woodShade}
      />
      <polyline
        points={points([
          [-1, -7, 13],
          [-1, 7, 13],
          [-1, 7, 0],
        ])}
        fill="none"
        stroke={p.cream}
        strokeWidth="2.5"
      />
      <Facade w={17} d={14}>
        <rect x="-6" y="-9" width="4.5" height="3.3" fill={p.cream} />
        <path d="M-5-8h2m-2 1h1" stroke={p.woodShade} strokeWidth=".6" />
        {marked && (
          <path
            d="m3-7 2 2 3-4"
            stroke={p.cream}
            strokeWidth="1.4"
            fill="none"
          />
        )}
      </Facade>
    </g>
  );
}

function Lamp({ x, y, size = 1, ctx }) {
  const { p, id, night } = ctx;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {night && (
        <ellipse
          cy="1"
          rx="32"
          ry="16"
          fill={`url(#${id}-pool)`}
          opacity=".8"
        />
      )}
      <path d="m-3 0 18 9 8-4-20-8Z" fill={p.shadow} opacity=".15" />
      <ellipse cy="1" rx="4" ry="2" fill={p.woodShade} />
      <path d="M0 0v-38" stroke={p.ink} strokeWidth="2.7" />
      <path
        d="M-5-42 0-45 6-42v9l-6 3-5-3Z"
        fill={night ? "#ffdb91" : "#eadcb1"}
        stroke={p.ink}
        strokeWidth="1.4"
      />
      <path d="m-6-42 6-6 7 6Z" fill={p.sageShade} />
      <path d="M0-42v11" stroke={p.ink} strokeWidth="1.2" />
      {night && <circle cy="-37" r="21" fill={`url(#${id}-light)`} />}
    </g>
  );
}

function Bench({ x, y, size = 1, ctx }) {
  const { p } = ctx;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path
        d="m-15-4 24 13M-9-7 15 6M-13-10 11 3"
        stroke={p.wood}
        strokeWidth="3.4"
      />
      <path
        d="m-13-10 1 10m24 3v10m-22-11 1 7m24-3v6"
        stroke={p.ink}
        strokeWidth="2"
      />
      <path d="m-12-4 24 13" stroke={p.woodLight} strokeWidth="3" />
      <path d="m-13-12 25 13" stroke={p.woodLight} strokeWidth="2.8" />
    </g>
  );
}

function Bicycle({ x, y, ctx }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse
        cx="-10"
        cy="-2"
        rx="7"
        ry="7.8"
        stroke={ctx.p.ink}
        strokeWidth="1.6"
      />
      <ellipse
        cx="13"
        cy="-2"
        rx="7"
        ry="7.8"
        stroke={ctx.p.ink}
        strokeWidth="1.6"
      />
      <path
        d="m-10-2 6-12 7 12h-13l14-11 9 11M2-13l-2-3m10 3 1-5 4-1"
        stroke={ctx.p.terracotta}
        strokeWidth="1.7"
      />
      <path d="M-8-15h7M10-19h5" stroke={ctx.p.ink} strokeWidth="2" />
    </g>
  );
}

function Van({ x, y, size = 1, ctx, color }) {
  const { p } = ctx;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx="8" cy="11" rx="37" ry="13" fill={p.shadow} opacity=".2" />
      <path d="m-30-16 21-12 42 21-21 13Z" fill={p.cream} />
      <path d="M-30-16 12 6v18l-42-22Z" fill={color || p.terracotta} />
      <path d="M12 6 33-7v17L12 24Z" fill={p.wallShade} />
      <path d="m-30-16 21-12v15l-21 12Z" fill={p.sageLight} />
      <path
        d="m-25-13 13-7v9l-13 7Zm4 1 4-2"
        fill={p.window}
        stroke={p.cream}
        strokeWidth="1.3"
      />
      <path d="m16 5 13-8v9l-13 8Z" fill={p.window} />
      <path d="M-21-8 6 6v6L-21-2Z" fill={p.cream} opacity=".92" />
      <path
        d="m-13-2 7 4m-5-5 7 4"
        stroke={color || p.terracotta}
        strokeWidth="1.4"
      />
      <path
        d="M-18 1v9M4 13v9"
        stroke={p.ink}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M-18 3v5M4 15v5"
        stroke={p.stone}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="m15 16 4-2m7-4 4-2" stroke={p.cream} strokeWidth="2.5" />
      {ctx.night && (
        <path
          d="m29 9 53 5-8 15-53-15Z"
          fill={`url(#${ctx.id}-headlight)`}
          opacity=".3"
        />
      )}
    </g>
  );
}

function Flag({ x, y, height = 42, ctx, launch = false }) {
  const { p } = ctx;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0v-${height}`} stroke={p.woodShade} strokeWidth="2" />
      <circle cy={-height - 1} r="2" fill={p.amber} />
      <g className="world-flag">
        <path
          d={`M1 ${-height + 2}c11-7 17 8 29 1l-4 17c-12 6-15-6-25-1Z`}
          fill={launch ? p.terracotta : p.sageLight}
        />
        <path d={`m9 ${-height + 8} 8 4-8 4Z`} fill={p.cream} opacity=".9" />
      </g>
    </g>
  );
}

function Signpost({ x, y, ctx }) {
  const { p } = ctx;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0v-37" stroke={p.woodShade} strokeWidth="3" />
      <path
        d="m-16-34 27-5 6 5-6 5-27 5Zm2 14 25 3 5 6-6 3-24-4Z"
        fill={p.sageShade}
        stroke={p.cream}
        strokeWidth=".8"
      />
      <path d="m-11-31 18-3m-15 18 14 2" stroke={p.cream} strokeWidth="1.3" />
    </g>
  );
}

function Awning({ w = 66, d = 24, h = 42, depth = 28, ctx, color }) {
  const { p } = ctx;
  const segment = w / 8;
  return (
    <g>
      {range(8).map((i) => {
        const u = -w / 2 + segment * i;
        const fill = i % 2 ? p.cream : color || p.terracotta;
        return (
          <g key={i}>
            <polygon
              points={points([
                [u, d / 2, h + 6],
                [u + segment, d / 2, h + 6],
                [u + segment, d / 2 + depth, h],
                [u, d / 2 + depth, h],
              ])}
              fill={fill}
            />
            <polygon
              points={points([
                [u, d / 2 + depth, h],
                [u + segment, d / 2 + depth, h],
                [u + segment, d / 2 + depth, h - 6],
                [u, d / 2 + depth, h - 6],
              ])}
              fill={fill}
            />
          </g>
        );
      })}
      <polyline
        points={points([
          [-w / 2 - 1, d / 2 + depth, 0],
          [-w / 2 - 1, d / 2 + depth, h],
          [w / 2 + 1, d / 2 + depth, h],
          [w / 2 + 1, d / 2 + depth, 0],
        ])}
        fill="none"
        stroke={p.woodShade}
        strokeWidth="2"
      />
    </g>
  );
}

function Stall({ x, y, ctx, color, fruit = false }) {
  const { p } = ctx;
  return (
    <g transform={`translate(${x} ${y})`}>
      <CastShadow w={49} d={28} h={40} />
      <IsoBox
        w={43}
        d={24}
        h={17}
        top={p.woodLight}
        front={p.wood}
        side={p.woodShade}
      />
      <Facade w={43} d={24}>
        <path
          d="M-19-13H19M-19-7H19M-9-15v14M6-15v14"
          stroke={p.woodShade}
          strokeWidth="1"
        />
      </Facade>
      <path
        d={`M${point(-24, -13, 0)}v-43M${point(24, -13, 0)}v-43`}
        stroke={p.woodShade}
        strokeWidth="2"
      />
      <Awning w={52} d={-25} h={41} depth={33} ctx={ctx} color={color} />
      {range(6).map((i) => {
        const [cx, cy] = point(-16 + i * 6, 5, 20);
        return fruit ? (
          <g key={i}>
            <circle
              cx={cx}
              cy={cy}
              r="3.3"
              fill={i % 2 ? p.amber : p.terracotta}
            />
            <circle
              cx={cx - 1.5}
              cy={cy - 3}
              r="2.5"
              fill={i % 2 ? "#e6c578" : "#df9a71"}
            />
          </g>
        ) : (
          <polygon
            key={i}
            points={points([
              [-17 + i * 6, -5, 18],
              [-13 + i * 6, -5, 18],
              [-13 + i * 6, 7, 18],
              [-17 + i * 6, 7, 18],
            ])}
            fill={i % 2 ? p.sageShade : p.cream}
          />
        );
      })}
    </g>
  );
}

function Landmark({ name, x, y, ctx, children, rx = 110, ry = 54 }) {
  const active = ctx.selected === name;
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={`world-landmark world-${name}${active ? " world-landmark-selected" : ""}`}
      data-landmark={name}
      data-center-x={x}
      data-center-y={y}
    >
      {active && (
        <g className="world-selection">
          <ellipse
            cy="35"
            rx={rx + 13}
            ry={ry + 7}
            fill={`url(#${ctx.id}-selection)`}
          />
          <ellipse
            cy="35"
            rx={rx}
            ry={ry}
            fill="none"
            stroke={ctx.p.amber}
            strokeWidth="2.6"
            opacity=".8"
            filter={`url(#${ctx.id}-selected-glow)`}
          />
          <path
            d={`M-${rx + 9} 35h13M${rx - 4} 35h13M0 ${28 - ry}v12M0 ${30 + ry}v12`}
            stroke={ctx.p.cream}
            strokeWidth="2"
            opacity=".85"
          />
        </g>
      )}
      {children}
    </g>
  );
}

function Market({ ctx }) {
  const { p, id, night } = ctx;
  return (
    <Landmark name="market" x={450} y={510} rx={135} ry={67} ctx={ctx}>
      <g transform="translate(-53 -65)">
        <CastShadow w={99} d={65} h={65} />
        <IsoBox
          y="4"
          w={110}
          d={77}
          h={7}
          top={p.road}
          front={p.roadEdge}
          side={p.woodShade}
        />
        <IsoBox
          w={96}
          d={62}
          h={54}
          top={p.wall}
          front={p.wall}
          side={p.wallShade}
        />
        <Windows w={96} d={62} h={54} columns={2} face="side" ctx={ctx} />
        <Facade w={96} d={62}>
          <rect x="-35" y="-39" width="33" height="36" fill={p.ink} />
          <Window x={10} y={-37} width={24} height={25} lit={night} ctx={ctx} />
          <path
            d="M-33-36h29v31"
            fill="none"
            stroke={p.woodLight}
            strokeWidth="2"
          />
          <path d="M-21-30v24" stroke={p.cream} strokeWidth="1.2" />
          <circle cx="-9" cy="-17" r="1.2" fill={p.amber} />
        </Facade>
        <GableRoof w={96} d={62} h={57} rise={27} ctx={ctx} />
        <Awning w={72} d={62} h={39} depth={22} ctx={ctx} color={p.sageShade} />
        <Facade w={96} d={62}>
          <rect
            x="-23"
            y="-54"
            width="46"
            height="10"
            rx="1"
            fill={p.woodShade}
          />
          <text
            x="0"
            y="-47"
            fontSize="6.4"
            fill={p.cream}
            textAnchor="middle"
            letterSpacing="1.2"
            fontFamily="sans-serif"
          >
            COMMONS
          </text>
        </Facade>
        <g transform="translate(8 -91)">
          <IsoBox
            w={12}
            d={13}
            h={19}
            top={p.cream}
            front={p.wall}
            side={p.wallShade}
          />
          <path d="m-11-19 12-7 11 7-12 6Z" fill={p.roofShade} />
        </g>
      </g>
      <Stall x={-79} y={34} color={p.terracotta} fruit ctx={ctx} />
      <Stall x={75} y={-4} color={p.sageShade} ctx={ctx} />
      <g transform="translate(4 22)">
        <ellipse cy="8" rx="31" ry="15" fill={p.shadow} opacity=".14" />
        <ellipse cy="2" rx="30" ry="15" fill={p.woodShade} />
        <path d="M-30-3v6c0 18 60 18 60 0v-6Z" fill={p.stone} />
        <ellipse cy="-3" rx="30" ry="15" fill={p.cream} />
        <ellipse cy="-3" rx="25" ry="11.5" fill={p.water} />
        <ellipse
          cy="-2"
          rx="19"
          ry="8"
          fill="none"
          stroke={p.waterLight}
          strokeWidth="1"
        />
        <path d="M-3-6v-26h6v26Z" fill={p.stone} />
        <ellipse cy="-28" rx="14" ry="5.8" fill={p.cream} />
        <ellipse cy="-29" rx="11" ry="4" fill={p.waterLight} />
        <path
          d="M0-36v7m-8-2c-9 1-12 8-13 17m29-17c9 1 12 8 13 17"
          stroke={p.foam}
          strokeWidth="1.6"
          fill="none"
          opacity=".85"
        />
        <g className="world-fountain">
          <path
            d="M-16-17v5m33-7v5M0-40v-3"
            stroke={p.foam}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      </g>
      <g transform="translate(18 82)">
        <Stall x={0} y={0} color={p.amber} fruit ctx={ctx} />
        <Parcel x={35} y={8} ctx={ctx} />
        <Parcel x={44} y={-2} size={0.8} ctx={ctx} />
      </g>
      <Bush x={-122} y={-16} size={0.8} flowers ctx={ctx} />
      <Bush x={105} y={41} size={0.8} ctx={ctx} />
      <Bench x={-28} y={63} size={0.85} ctx={ctx} />
      <Person x={-27} y={1} shirt={p.cream} size={0.8} ctx={ctx} />
      <Person x={45} y={18} shirt={p.terracotta} size={0.85} flip ctx={ctx} />
      <Person x={-66} y={70} shirt={p.sageShade} ctx={ctx} />
      <Person x={22} y={-14} shirt={p.amber} size={0.8} ctx={ctx} />
      <Person x={-85} y={-7} shirt={p.cream} size={0.8} ctx={ctx} />
      <Person x={68} y={55} shirt={p.sageLight} size={0.8} carry ctx={ctx} />
      <Lamp x={-102} y={69} ctx={ctx} />
      <Lamp x={89} y={-36} size={0.86} ctx={ctx} />
      <Bicycle x={-127} y={33} ctx={ctx} />
      <path
        d="M-104-25Q-8-5 89-39"
        stroke={p.woodShade}
        strokeWidth="1"
        fill="none"
      />
      {range(10).map((i) => (
        <path
          key={i}
          d={`m${-92 + i * 18} ${-22 + Math.sin(i / 3) * 8 - i * 1.3} 10 1-6 12Z`}
          fill={i % 3 === 0 ? p.amber : i % 3 === 1 ? p.terracotta : p.cream}
        />
      ))}
      {night && (
        <ellipse
          cx="5"
          cy="-22"
          rx="96"
          ry="33"
          fill={`url(#${id}-pool)`}
          opacity=".13"
        />
      )}
    </Landmark>
  );
}

function CityHall({ ctx }) {
  const { p, night } = ctx;
  const w = 145;
  const d = 91;
  return (
    <Landmark name="government" x={850} y={310} rx={131} ry={62} ctx={ctx}>
      <g transform="translate(0 66)">
        <CastShadow w={160} d={106} h={130} opacity={0.18} />
        {range(4).map((i) => (
          <IsoBox
            key={i}
            x={-i * 2.3}
            y={12 - i * 3}
            w={175 - i * 9}
            d={121 - i * 9}
            h={4}
            top={p.cream}
            front={p.stone}
            side={p.wallShade}
          />
        ))}
        <IsoBox
          w={w}
          d={d}
          h={90}
          top={p.wall}
          front={p.wall}
          side={p.wallShade}
        />
        <Windows
          w={w}
          d={d}
          h={90}
          columns={3}
          rows={2}
          face="side"
          ctx={ctx}
        />
        <Facade w={w} d={d}>
          <path d="M-29-5v-45a29 29 0 0 1 58 0v45Z" fill={p.sageShade} />
          <path
            d="M-18-5v-38a18 18 0 0 1 36 0v38Z"
            fill={night ? "#f5ce8e" : p.ink}
          />
          <path d="M0-62v57M-16-35h32" stroke={p.woodLight} strokeWidth="2" />
          {[-61, -39, 38, 60].map((x) => (
            <g key={x}>
              <rect
                x={x - 4}
                y="-72"
                width="8"
                height="65"
                rx="1"
                fill={p.cream}
              />
              <rect x={x - 6} y="-73" width="12" height="5" fill={p.stone} />
              <rect x={x - 6} y="-10" width="12" height="5" fill={p.cream} />
              <path
                d={`M${x - 1}-66v53`}
                stroke={p.wallShade}
                strokeWidth="1"
              />
            </g>
          ))}
          <rect x="-77" y="-86" width="154" height="13" fill={p.cream} />
          <text
            x="0"
            y="-77"
            fill={p.woodShade}
            fontSize="7.2"
            textAnchor="middle"
            letterSpacing="1.9"
            fontFamily="sans-serif"
          >
            CIVIC HALL
          </text>
        </Facade>
        <GableRoof w={151} d={98} h={94} rise={30} metal ctx={ctx} />
        <Facade w={w} d={d}>
          <path
            d="M-72-91 0-121 72-91Z"
            fill={p.cream}
            stroke={p.stone}
            strokeWidth="2"
          />
          <circle cy="-104" r="8" fill={p.amber} />
          <path
            d="m-4-104 3 3 5-6"
            fill="none"
            stroke={p.woodShade}
            strokeWidth="1.6"
          />
        </Facade>
        <g transform="translate(5 -114)">
          <IsoBox
            w={35}
            d={33}
            h={42}
            top={p.cream}
            front={p.cream}
            side={p.stone}
          />
          <Facade w={35} d={33}>
            <circle cy="-25" r="11" fill={p.woodShade} />
            <circle cy="-25" r="9" fill={night ? "#ffe2a2" : p.cream} />
            <path
              d="M0-32v7l5 3"
              stroke={p.ink}
              strokeWidth="1.3"
              fill="none"
            />
            {[0, 1, 2, 3].map((i) => (
              <circle
                key={i}
                cx={i % 2 ? (i === 1 ? 7 : -7) : 0}
                cy={i % 2 ? -25 : i === 0 ? -32 : -18}
                r=".8"
                fill={p.woodShade}
              />
            ))}
          </Facade>
          <Facade w={35} d={33} face="side">
            <Window
              x={-5}
              y={-32}
              width={10}
              height={22}
              lit={night}
              ctx={ctx}
            />
          </Facade>
          <GableRoof w={37} d={35} h={44} rise={22} metal ctx={ctx} />
          <Flag x={0} y={-66} height={29} ctx={ctx} />
        </g>
        <path d="M-95 47 43 116 69 100-69 31Z" fill={p.cream} opacity=".6" />
        <Bush x={-115} y={14} size={0.75} flowers ctx={ctx} />
        <Bush x={105} y={23} size={0.85} flowers ctx={ctx} />
        <Lamp x={-95} y={60} size={0.9} ctx={ctx} />
        <Lamp x={66} y={94} size={0.9} ctx={ctx} />
        <Person x={-29} y={70} shirt={p.sageShade} size={0.8} ctx={ctx} />
        <Person x={5} y={91} shirt={p.cream} size={0.85} ctx={ctx} />
        <Person x={-79} y={29} shirt={p.terracotta} size={0.8} ctx={ctx} />
        <g transform="translate(122 55)">
          <IsoBox
            w={25}
            d={20}
            h={24}
            top={p.sageLight}
            front={p.sageShade}
            side={p.ink}
          />
          <Facade w={25} d={20}>
            <rect x="-9" y="-20" width="18" height="13" fill={p.cream} />
            <path d="M-6-16H6M-6-12H2" stroke={p.sageShade} strokeWidth="1" />
          </Facade>
          <GableRoof w={28} d={23} h={25} rise={9} ctx={ctx} metal />
        </g>
      </g>
    </Landmark>
  );
}

function Workshop({ ctx }) {
  const { p, night, launched, stage, id } = ctx;
  const w = 154;
  const d = 96;
  const busy = stage > 0 || launched;
  return (
    <Landmark name="workshop" x={760} y={590} rx={146} ry={73} ctx={ctx}>
      <g
        transform="translate(4 55)"
        data-development={stage}
        data-launched={launched}
      >
        <CastShadow w={176} d={110} h={98} opacity={0.18} />
        <IsoBox
          y={5}
          w={176}
          d={117}
          h={8}
          top={p.stone}
          front={p.woodShade}
          side={p.sageShade}
        />
        <g transform="translate(101 -7)">
          <IsoBox
            w={60}
            d={75}
            h={44}
            top={p.cream}
            front={p.wall}
            side={p.wallShade}
          />
          <Windows
            w={60}
            d={75}
            h={44}
            columns={3}
            face="side"
            lit={busy && night}
            ctx={ctx}
          />
          <IsoBox
            y={-44}
            w={66}
            d={81}
            h={5}
            top={p.sageLight}
            front={p.sageShade}
            side={p.sageShade}
          />
          <IsoBox
            x={9}
            y={-47}
            w={22}
            d={19}
            h={12}
            top={p.stone}
            front={p.wallShade}
            side={p.sageShade}
          />
          <path
            d="m2-61 15 7m-18-4 15 7m-18-4 15 7"
            stroke={p.sageShade}
            strokeWidth="1.6"
          />
          <path
            d="M34 0v-42l-9-5M40 0v-39l-9-5"
            stroke={p.woodShade}
            strokeWidth="3"
            fill="none"
          />
        </g>
        <IsoBox
          w={w}
          d={d}
          h={74}
          top={p.wall}
          front={p.wall}
          side={p.wallShade}
        />
        <Windows
          w={w}
          d={d}
          h={74}
          columns={4}
          face="side"
          lit={busy && night}
          ctx={ctx}
        />
        <Facade w={w} d={d}>
          <rect
            x="-16"
            y="-49"
            width="51"
            height="47"
            rx="2"
            fill={busy || night ? "#6a7056" : p.ink}
          />
          {busy && (
            <rect
              x="-13"
              y="-46"
              width="45"
              height="42"
              fill={`url(#${id}-workshop-interior)`}
            />
          )}
          <path
            d="M-12-6v-13h40v13M-7-17v-15h20v15"
            stroke={p.woodLight}
            strokeWidth="2.6"
            fill="none"
          />
          <path
            d="M-7-32H8v-9H-2v6M20-17v-16h8"
            stroke={p.sageShade}
            strokeWidth="3.8"
            fill="none"
          />
          <circle cx="19" cy="-25" r="4" fill={p.amber} />
          <rect x="-17" y="-53" width="54" height="7" fill={p.woodLight} />
          <path d="M-15-50h50" stroke={p.woodShade} strokeWidth="1" />
          <Window x={-63} y={-48} width={28} height={26} lit={busy} ctx={ctx} />
          <Window
            x={49}
            y={-46}
            width={17}
            height={27}
            lit={busy && night}
            ctx={ctx}
          />
          <rect
            x="-51"
            y="-70"
            width="99"
            height="12"
            rx="1.4"
            fill={p.sageShade}
          />
          <text
            x="-2"
            y="-61"
            fontSize="8"
            fill={p.cream}
            textAnchor="middle"
            letterSpacing="1.7"
            fontFamily="sans-serif"
          >
            THE WORKSHOP
          </text>
          <path
            d="m-69-65 3 3 7-7"
            stroke={p.amber}
            strokeWidth="2"
            fill="none"
          />
        </Facade>
        <GableRoof
          w={w}
          d={d}
          h={78}
          rise={33}
          panels={stage > 0}
          skylight
          ctx={ctx}
        />
        <g transform="translate(52 -101)">
          <IsoBox
            w={17}
            d={14}
            h={34}
            top={p.wallShade}
            front={p.cream}
            side={p.wallShade}
          />
          <IsoBox
            y={-34}
            w={21}
            d={18}
            h={4}
            top={p.stone}
            front={p.sageShade}
            side={p.sageShade}
          />
          <g className="world-steam" opacity={night ? 0.13 : 0.24}>
            <path
              d="M-1-40c-9-9 8-13 0-22s4-14 0-23"
              stroke={p.cream}
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </g>
        <Awning w={94} d={d} h={46} depth={24} ctx={ctx} color={p.sageShade} />
        <Facade w={w} d={d}>
          <path d="M-40-28h71" stroke={p.woodShade} strokeWidth=".7" />
          {range(busy ? 4 : 2).map((i) => (
            <g key={i}>
              <path
                d={`M${-31 + i * 20}-29v5`}
                stroke={p.woodShade}
                strokeWidth=".8"
              />
              <circle
                cx={-31 + i * 20}
                cy="-22"
                r="2.2"
                fill={busy || night ? "#ffe3a0" : p.cream}
              />
            </g>
          ))}
        </Facade>
        {night && busy && (
          <ellipse
            cx="-20"
            cy="47"
            rx="48"
            ry="23"
            fill={`url(#${id}-pool)`}
            opacity=".65"
          />
        )}
        <g transform="translate(-92 35)">
          <IsoBox
            w={31}
            d={17}
            h={17}
            top={p.woodLight}
            front={p.wood}
            side={p.woodShade}
          />
          <path
            d="M-19-12v-17l18 9v16"
            stroke={p.woodShade}
            strokeWidth="2"
            fill="none"
          />
          <Parcel x={1} y={-17} size={0.7} ctx={ctx} />
          <path d="m6-16 8 4" stroke={p.cream} strokeWidth="2" />
        </g>
        <Parcel x={60} y={53} ctx={ctx} marked={launched} />
        <Parcel x={76} y={44} size={0.8} ctx={ctx} marked={launched} />
        {range(stage + (launched ? 3 : 0)).map((i) => (
          <Parcel
            key={i}
            x={87 + (i % 3) * 14}
            y={53 + Math.floor(i / 3) * 10}
            size={0.85}
            ctx={ctx}
            marked={launched}
          />
        ))}
        <Person x={-14} y={64} shirt={p.terracotta} size={0.85} ctx={ctx} />
        <Person
          x={74}
          y={12}
          shirt={p.cream}
          size={0.8}
          carry={busy}
          ctx={ctx}
        />
        {busy && (
          <Person x={-91} y={61} shirt={p.amber} size={0.9} carry ctx={ctx} />
        )}
        {launched && (
          <g>
            <Flag x={-110} y={16} height={56} ctx={ctx} launch />
            <Facade w={w} d={d}>
              <path d="M-56-90Q0-80 58-90v15Q0-65-56-75Z" fill={p.terracotta} />
              <text
                x="1"
                y="-77"
                fontSize="8.5"
                fontWeight="700"
                fill={p.cream}
                textAnchor="middle"
                letterSpacing="2"
                fontFamily="sans-serif"
              >
                NOW OPEN
              </text>
            </Facade>
            <path
              d="M-110-35Q-12 14 97-2"
              fill="none"
              stroke={p.woodShade}
              strokeWidth=".9"
            />
            {range(9).map((i) => (
              <path
                key={i}
                d={`m${-95 + i * 22} ${-26 + Math.sin(i / 3) * 22 + i * 1.1} 10 4-8 9Z`}
                fill={i % 2 ? p.cream : p.amber}
              />
            ))}
          </g>
        )}
        <Lamp x={-114} y={72} ctx={ctx} />
        <Bicycle x={123} y={28} ctx={ctx} />
        <Bush x={-116} y={-25} size={0.7} flowers ctx={ctx} />
      </g>
    </Landmark>
  );
}

function Bank({ ctx }) {
  const { p, night } = ctx;
  const w = 128;
  const d = 91;
  return (
    <Landmark name="bank" x={1160} y={470} rx={128} ry={62} ctx={ctx}>
      <g transform="translate(-4 70)">
        <CastShadow w={145} d={104} h={120} opacity={0.17} />
        {range(4).map((i) => (
          <IsoBox
            key={i}
            x={-i * 1.5}
            y={10 - i * 3}
            w={158 - i * 8}
            d={119 - i * 8}
            h={4}
            top={p.cream}
            front={p.stone}
            side={p.wallShade}
          />
        ))}
        <IsoBox
          w={w}
          d={d}
          h={102}
          top={p.wall}
          front={p.wall}
          side={p.stone}
        />
        <Facade w={w} d={d} face="side">
          {[-29, 0, 28].map((x) => (
            <g key={x}>
              <path
                d={`M${x - 8}-21v-40a8 8 0 0 1 16 0v40Z`}
                fill={night ? "#ffd899" : p.window}
              />
              <path
                d={`M${x}-70v48M${x - 8}-46h16`}
                stroke={p.sageShade}
                strokeWidth="2"
              />
              <rect x={x - 11} y="-19" width="22" height="3" fill={p.cream} />
            </g>
          ))}
          <path d="M-48-85H48M-48-12H48" stroke={p.cream} strokeWidth="3" />
        </Facade>
        <Facade w={w} d={d}>
          <rect
            x="-28"
            y="-62"
            width="56"
            height="57"
            rx="1"
            fill={p.sageShade}
          />
          <path
            d="M-16-5v-35a16 16 0 0 1 32 0v35Z"
            fill={night ? "#f2c37d" : p.ink}
          />
          <path d="M0-55v49" stroke={p.woodLight} strokeWidth="1.7" />
          {[-54, -33, 33, 54].map((x) => (
            <g key={x}>
              <rect x={x - 4.5} y="-75" width="9" height="65" fill={p.cream} />
              <rect x={x - 6.5} y="-78" width="13" height="5" fill={p.cream} />
              <rect x={x - 6} y="-12" width="12" height="5" fill={p.stone} />
              <path d={`M${x}-69v52`} stroke={p.wallShade} strokeWidth="1.1" />
            </g>
          ))}
          <rect x="-68" y="-95" width="136" height="16" fill={p.cream} />
          <text
            x="0"
            y="-84"
            fill={p.sageShade}
            fontSize="8.4"
            fontWeight="700"
            textAnchor="middle"
            letterSpacing="2.2"
            fontFamily="sans-serif"
          >
            CAPITAL
          </text>
          <path d="M-66-100H66" stroke={p.stone} strokeWidth="4" />
        </Facade>
        <IsoBox
          y={-102}
          w={139}
          d={102}
          h={8}
          top={p.sageLight}
          front={p.sageShade}
          side={p.sageShade}
        />
        <IsoBox
          y={-111}
          w={115}
          d={80}
          h={8}
          top={p.sage}
          front={p.sageLight}
          side={p.sageShade}
        />
        <g transform="translate(2 -126)">
          <ellipse cy="1" rx="31" ry="16" fill={p.sageShade} />
          <path
            d="M-29-2C-28-26-19-41 0-43 20-41 29-26 29-2 10 12-12 12-29-2Z"
            fill={p.sage}
          />
          <path d="M0-43C-19-40-28-25-29-2-19 5-6 7 0 7Z" fill={p.sageLight} />
          <path
            d="M0-42C-12-23-11-8-10 5M0-42C13-24 15-9 15 5M-28-5Q0 9 28-5"
            stroke={p.sageShade}
            strokeWidth="1.2"
            fill="none"
          />
          <path d="M0-44v-11" stroke={p.woodShade} strokeWidth="2" />
          <circle cy="-57" r="3.6" fill={p.amber} />
        </g>
        <Facade w={w} d={d}>
          <circle
            cy="-119"
            r="12"
            fill={p.amber}
            stroke={p.cream}
            strokeWidth="2"
          />
          <path
            d="M-5-118h10m-8-4h6m-8 9h10M-3-122v9m6-9v9"
            stroke={p.woodShade}
            strokeWidth="1.4"
            fill="none"
          />
        </Facade>
        <Bush x={-108} y={4} size={0.75} ctx={ctx} />
        <Bush x={101} y={45} size={0.8} ctx={ctx} />
        <Lamp x={-90} y={53} ctx={ctx} />
        <Lamp x={62} y={91} ctx={ctx} />
        <Person x={-31} y={65} shirt={p.sageShade} size={0.85} ctx={ctx} />
        <Person x={5} y={80} shirt={p.terracotta} size={0.9} ctx={ctx} />
        <Person x={72} y={25} shirt={p.cream} size={0.8} ctx={ctx} />
        <Bench x={97} y={67} size={0.8} ctx={ctx} />
      </g>
    </Landmark>
  );
}

function Pier({ x, y, w = 160, d = 50, ctx }) {
  const { p, night } = ctx;
  return (
    <g transform={`translate(${x} ${y})`}>
      <polygon
        points={points([
          [-w / 2, -d / 2, 0],
          [w / 2 + 35, -d / 2, 0],
          [w / 2 + 35, d / 2 + 25, 0],
          [-w / 2, d / 2 + 25, 0],
        ])}
        fill={p.ink}
        opacity=".17"
      />
      {[-w / 2 + 7, 0, w / 2 - 7].map((u) =>
        [-d / 2 + 3, d / 2 - 3].map((v) => {
          const [px, py] = point(u, v);
          return (
            <g key={`${u}-${v}`}>
              <path
                d={`M${px} ${py - 4}v24`}
                stroke={p.woodShade}
                strokeWidth="7"
              />
              <path
                d={`M${px - 1} ${py + 4}v14`}
                stroke={p.woodLight}
                strokeWidth="1"
                opacity=".65"
              />
              <ellipse
                cx={px + 5}
                cy={py + 24}
                rx="12"
                ry="3"
                fill="none"
                stroke={p.waterLight}
                opacity=".35"
              />
            </g>
          );
        }),
      )}
      <IsoBox
        w={w}
        d={d}
        h={7}
        top={p.woodLight}
        front={p.wood}
        side={p.woodShade}
      />
      {range(Math.floor(w / 6)).map((i) => (
        <polyline
          key={i}
          points={points([
            [-w / 2 + 3 + i * 6, -d / 2, 7.5],
            [-w / 2 + 3 + i * 6, d / 2, 7.5],
          ])}
          stroke={p.woodShade}
          strokeWidth=".8"
          fill="none"
          opacity=".65"
        />
      ))}
      {[-w / 2 + 5, w / 2 - 5].map((u) =>
        [-d / 2 + 2, d / 2 - 2].map((v) => {
          const [px, py] = point(u, v, 7);
          return (
            <g key={`${u}-${v}`}>
              <path
                d={`M${px} ${py}v-12`}
                stroke={p.woodShade}
                strokeWidth="4"
              />
              <ellipse cx={px} cy={py - 13} rx="3.5" ry="2" fill={p.cream} />
              {night && (
                <circle
                  cx={px}
                  cy={py - 13}
                  r="11"
                  fill={`url(#${ctx.id}-light)`}
                />
              )}
            </g>
          );
        }),
      )}
    </g>
  );
}

function Boat({ x, y, size = 1, ctx, cargo = false }) {
  const { p } = ctx;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className="world-boat-wake">
        <path
          d="M-55 1q49 42 112-3M-51 9q43 36 105 1"
          fill="none"
          stroke={p.foam}
          strokeWidth="1.5"
          opacity=".45"
        />
      </g>
      <g className="world-bob">
        <path
          d="M-54-6-14-28 58 5 25 31C-1 36-32 15-54-6Z"
          fill={p.ink}
          opacity=".2"
          transform="translate(5 10)"
        />
        <path d="M-54-9-14-30 58 3 28 24C2 31-34 9-54-9Z" fill={p.cream} />
        <path
          d="M-54-9c17 22 55 47 82 33L58 3l-5 15-24 20C3 44-40 16-54-9Z"
          fill={p.terracotta}
        />
        <path d="M-45-7-12-24 47 4 24 19C3 25-28 7-45-7Z" fill={p.woodLight} />
        <path
          d="m-41 1 64 29 27-20"
          stroke={p.cream}
          strokeWidth="2.4"
          fill="none"
        />
        <g transform="translate(-11 -6)">
          <IsoBox
            w={28}
            d={27}
            h={27}
            top={p.cream}
            front={p.wall}
            side={p.sageShade}
          />
          <Facade w={28} d={27}>
            <Window
              x={-9}
              y={-22}
              width={18}
              height={12}
              lit={ctx.night}
              ctx={ctx}
              cross={false}
            />
          </Facade>
          <Facade w={28} d={27} face="side">
            <rect x="-10" y="-22" width="19" height="10" fill={p.window} />
          </Facade>
          <IsoBox
            y={-27}
            w={34}
            d={33}
            h={4}
            top={p.sageLight}
            front={p.sageShade}
            side={p.sageShade}
          />
        </g>
        <path d="M-8-36v-28" stroke={p.woodShade} strokeWidth="2" />
        <path d="m-7-63 17 5-17 6Z" fill={p.amber} />
        {cargo && (
          <g>
            <Parcel x={23} y={8} size={0.9} marked ctx={ctx} />
            <Parcel x={36} y={4} size={0.75} marked ctx={ctx} />
          </g>
        )}
        <path
          d="m-36-3 6 4m60 15 5-3"
          stroke={p.ink}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="m-36-4 6 4m60 14 5-3"
          stroke={p.cream}
          strokeWidth="1"
          strokeLinecap="round"
        />
        {ctx.night && (
          <circle cx="-8" cy="-57" r="18" fill={`url(#${ctx.id}-light)`} />
        )}
      </g>
    </g>
  );
}

function Dock({ ctx }) {
  const { p, launched, stage } = ctx;
  return (
    <Landmark name="dock" x={1120} y={740} rx={138} ry={65} ctx={ctx}>
      <Pier x={57} y={90} w={194} d={63} ctx={ctx} />
      <Pier x={128} y={40} w={59} d={93} ctx={ctx} />
      <g transform="translate(-24 22)">
        <CastShadow w={117} d={79} h={77} opacity={0.18} />
        <IsoBox
          y={4}
          w={128}
          d={90}
          h={7}
          top={p.stone}
          front={p.woodShade}
          side={p.woodShade}
        />
        <IsoBox
          w={115}
          d={77}
          h={54}
          top={p.wall}
          front={p.wall}
          side={p.wallShade}
        />
        <Windows w={115} d={77} h={54} columns={3} face="side" ctx={ctx} />
        <Facade w={115} d={77}>
          <rect x="-41" y="-38" width="44" height="36" fill={p.ink} />
          <path
            d="M-37-34h36m-36 6h36m-36 6h36"
            stroke={p.wood}
            strokeWidth="2.5"
            opacity={launched ? 0.18 : 0.75}
          />
          <rect x="-40" y="-41" width="44" height="5" fill={p.woodLight} />
          <Window
            x={19}
            y={-35}
            width={22}
            height={20}
            lit={ctx.night}
            ctx={ctx}
          />
          <rect
            x="-43"
            y="-57"
            width="86"
            height="11"
            rx="1"
            fill={p.sageShade}
          />
          <text
            x="0"
            y="-49"
            fontSize="6.6"
            fill={p.cream}
            textAnchor="middle"
            letterSpacing="1.1"
            fontFamily="sans-serif"
          >
            DISPATCH &amp; CO.
          </text>
        </Facade>
        <GableRoof w={115} d={77} h={58} rise={26} skylight ctx={ctx} />
        <Flag x={51} y={-70} height={31} ctx={ctx} launch={launched} />
      </g>
      <g transform="translate(111 23)">
        <ellipse cy="10" rx="20" ry="9" fill={p.shadow} opacity=".2" />
        <IsoBox
          w={26}
          d={25}
          h={9}
          top={p.woodLight}
          front={p.wood}
          side={p.woodShade}
        />
        <path d="M-3-8v-99h8v104Z" fill={p.wood} />
        <path d="M-3-106 46-133 50-124 5-96Z" fill={p.woodLight} />
        <path
          d="M1-99 44-126M1-80l35-44M1-48 7-83"
          fill="none"
          stroke={p.woodShade}
          strokeWidth="2"
        />
        <path d="M47-127v55" stroke={p.ink} strokeWidth="1.5" />
        <path
          d="M47-73v6c0 7-9 7-9 2"
          stroke={p.ink}
          strokeWidth="3"
          fill="none"
        />
        <path
          d="m-3-93-15 8v22l15-7Z"
          fill={p.sageShade}
          stroke={p.cream}
          strokeWidth="1"
        />
        <path d="m-13-81 7-4v9l-7 4Z" fill={p.window} />
        <circle cx="2" cy="-110" r="4" fill={p.amber} />
      </g>
      <g transform="translate(40 63)">
        <Parcel x={0} y={0} ctx={ctx} marked={launched} />
        <Parcel x={15} y={8} ctx={ctx} marked={launched} />
        <Parcel x={14} y={-7} size={0.9} ctx={ctx} marked={launched} />
        <Parcel x={27} y={0} ctx={ctx} marked={launched} />
        {(launched || stage > 1) &&
          range(5).map((i) => (
            <Parcel
              key={i}
              x={45 + (i % 3) * 15}
              y={5 + Math.floor(i / 3) * 11}
              size={0.85}
              ctx={ctx}
              marked
            />
          ))}
      </g>
      <Person
        x={2}
        y={71}
        shirt={p.amber}
        size={0.9}
        carry={launched}
        ctx={ctx}
      />
      <Person x={99} y={87} shirt={p.sageLight} size={0.85} carry ctx={ctx} />
      <Person x={-67} y={78} shirt={p.cream} size={0.8} ctx={ctx} />
      <path
        d="M-66 74q-17 9-6 17t-8 18"
        fill="none"
        stroke={p.woodShade}
        strokeWidth="2.4"
      />
      <ellipse
        cx="-83"
        cy="107"
        rx="9"
        ry="4"
        fill="none"
        stroke={p.woodShade}
        strokeWidth="2.4"
      />
      <Lamp x={-92} y={49} ctx={ctx} />
      <Lamp x={57} y={125} size={0.9} ctx={ctx} />
      <g transform="translate(168 97)">
        <path d="M0-24v26M-7-17H7" stroke={p.woodShade} strokeWidth="3" />
        <ellipse cy="3" rx="10" ry="5" fill={p.terracotta} />
        <circle cy="-25" r="4" fill={p.cream} />
        {ctx.night && <circle cy="-25" r="22" fill={`url(#${ctx.id}-light)`} />}
      </g>
    </Landmark>
  );
}

function Headquarters({ ctx }) {
  const { p, night, launched, week } = ctx;
  const w = 127;
  const d = 88;
  return (
    <Landmark name="hq" x={600} y={780} rx={130} ry={62} ctx={ctx}>
      <g transform="translate(3 49)">
        <CastShadow w={146} d={104} h={109} opacity={0.18} />
        <IsoBox
          y={5}
          w={151}
          d={115}
          h={9}
          top={p.road}
          front={p.stone}
          side={p.woodShade}
        />
        <g transform="translate(-86 14)">
          <IsoBox
            w={53}
            d={69}
            h={5}
            top={p.woodLight}
            front={p.wood}
            side={p.woodShade}
          />
          {range(7).map((i) => (
            <polyline
              key={i}
              points={points([
                [-25 + i * 8, -33, 5],
                [-25 + i * 8, 33, 5],
              ])}
              fill="none"
              stroke={p.woodShade}
              strokeWidth=".8"
              opacity=".6"
            />
          ))}
          <path
            d="M-30 0v-27m0 4 43 22M13 1v28"
            stroke={p.woodShade}
            strokeWidth="1.8"
            fill="none"
          />
          <g transform="translate(-2 -1)">
            <IsoBox
              w={20}
              d={21}
              h={16}
              top={p.cream}
              front={p.stone}
              side={p.wallShade}
            />
            <path d="M-2-20v5m-8-6 5 3" stroke={p.sageShade} strokeWidth="2" />
            <rect
              x="-3"
              y="-21"
              width="7"
              height="3"
              rx="1"
              fill={p.sageShade}
            />
          </g>
          <Bench x={-17} y={22} size={0.7} ctx={ctx} />
        </g>
        <IsoBox
          w={w}
          d={d}
          h={83}
          top={p.cream}
          front={p.cream}
          side={p.wall}
        />
        <Facade w={w} d={d}>
          <rect
            x="-18"
            y="-40"
            width="30"
            height="38"
            fill={night ? "#f3cf91" : p.window}
          />
          <path d="M-3-39v35M-17-20H11" stroke={p.sageShade} strokeWidth="2" />
          <Window
            x={-52}
            y={-40}
            width={22}
            height={25}
            lit={night}
            ctx={ctx}
          />
          <Window x={27} y={-40} width={22} height={25} lit={night} ctx={ctx} />
          <Window
            x={-48}
            y={-73}
            width={23}
            height={18}
            lit={night}
            ctx={ctx}
          />
          <Window x={-9} y={-73} width={23} height={18} lit={night} ctx={ctx} />
          <Window x={30} y={-73} width={20} height={18} lit={night} ctx={ctx} />
          <path d="M-66-49H66" stroke={p.stone} strokeWidth="3.5" />
        </Facade>
        <Windows
          w={w}
          d={d}
          h={83}
          columns={3}
          rows={2}
          face="side"
          ctx={ctx}
        />
        <GableRoof
          w={w}
          d={d}
          h={88}
          rise={29}
          metal
          panels={week >= 5}
          skylight
          ctx={ctx}
        />
        <g transform="translate(45 -95)">
          <IsoBox
            w={16}
            d={16}
            h={27}
            top={p.cream}
            front={p.stone}
            side={p.wallShade}
          />
          <IsoBox
            y={-27}
            w={22}
            d={22}
            h={4}
            top={p.sageLight}
            front={p.sageShade}
            side={p.sageShade}
          />
        </g>
        <Facade w={w} d={d}>
          <rect
            x="-50"
            y="-53"
            width="100"
            height="13"
            rx="1.5"
            fill={p.sageShade}
          />
          <text
            x="0"
            y="-43"
            fontSize="8.6"
            fill={p.cream}
            textAnchor="middle"
            letterSpacing="2.1"
            fontFamily="sans-serif"
          >
            F O U N D R Y
          </text>
        </Facade>
        <Awning w={76} d={d} h={36} depth={19} color={p.sageShade} ctx={ctx} />
        <Flag x={-46} y={-110} height={35} launch={launched} ctx={ctx} />
        <g transform="translate(-71 57)">
          <IsoBox
            w={20}
            d={18}
            h={15}
            top={p.woodShade}
            front={p.terracotta}
            side={p.roofShade}
          />
          <Bush x={0} y={-13} size={0.55} flowers ctx={ctx} />
        </g>
        <g transform="translate(55 69)">
          <IsoBox
            w={20}
            d={18}
            h={15}
            top={p.woodShade}
            front={p.terracotta}
            side={p.roofShade}
          />
          <Bush x={0} y={-13} size={0.55} flowers ctx={ctx} />
        </g>
        <Bicycle x={84} y={40} ctx={ctx} />
        {week > 3 && <Bicycle x={103} y={30} ctx={ctx} />}
        <Person x={-13} y={71} shirt={p.terracotta} size={0.9} ctx={ctx} />
        <Person x={-82} y={39} shirt={p.cream} size={0.85} ctx={ctx} />
        {week >= 6 && (
          <Person x={42} y={84} shirt={p.amber} size={0.9} ctx={ctx} />
        )}
        <Lamp x={-102} y={65} ctx={ctx} />
        <Lamp x={78} y={82} ctx={ctx} />
        {night && (
          <ellipse
            cx="-30"
            cy="45"
            rx="55"
            ry="29"
            fill={`url(#${ctx.id}-pool)`}
            opacity=".4"
          />
        )}
      </g>
    </Landmark>
  );
}

function Greenhouse({ x, y, ctx }) {
  const { p } = ctx;
  return (
    <g transform={`translate(${x} ${y})`}>
      <CastShadow w={67} d={43} h={39} />
      <IsoBox
        w={72}
        d={47}
        h={5}
        top={p.cream}
        front={p.stone}
        side={p.woodShade}
      />
      <IsoBox
        y={-5}
        w={65}
        d={40}
        h={28}
        top={p.waterLight}
        front={p.waterLight}
        side={p.sage}
      />
      <GableRoof w={65} d={40} h={34} rise={20} metal ctx={ctx} />
      <Facade w={65} d={40}>
        <path
          d="M-30-7v-24h60v24M-15-31v24M0-31v24M15-31v24"
          stroke={p.cream}
          strokeWidth="1.5"
          fill="none"
        />
        <path
          d="M-28-8v-8m15 8v-15m15 15v-11m14 11v-17m13 17v-13"
          stroke={p.leaf}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M-32-6H32" stroke={p.cream} strokeWidth="4" />
      </Facade>
      <Facade w={65} d={40} face="side">
        <path
          d="M-17-8v-23M0-8v-23M17-8v-23M-19-20h38"
          stroke={p.cream}
          strokeWidth="1.5"
          fill="none"
        />
      </Facade>
      <Bush x={45} y={16} size={0.5} ctx={ctx} />
      <Parcel x={-43} y={1} size={0.7} ctx={ctx} />
    </g>
  );
}

function Bridge({ ctx }) {
  const { p } = ctx;
  return (
    <g transform="translate(983 767)">
      <path d="M-43-25-54-3 43 46 58 21Z" fill={p.ink} opacity=".13" />
      <path d="M-47-19 43 26v13l-11-6c1-28-54-48-61-31l-18-8Z" fill={p.stone} />
      <path d="M-47-19-19-35 70 10 43 26Z" fill={p.road} />
      <path
        d="m-41-16 85 42M-17-32 85 42"
        fill="none"
        stroke={p.cream}
        strokeWidth="3"
      />
      {range(7).map((i) => (
        <path
          key={i}
          d={`m${-38 + i * 13} ${-14 + i * 6.5}v-13m24-2v-13`}
          stroke={p.woodShade}
          strokeWidth="2"
        />
      ))}
      <path
        d="M-40-29 44 13M-16-45 68-3"
        stroke={p.woodLight}
        strokeWidth="3"
      />
      <Person x={4} y={-1} shirt={p.terracotta} size={0.85} carry ctx={ctx} />
    </g>
  );
}

function WorldDefinitions({ ctx }) {
  const { p, id, night } = ctx;
  return (
    <defs>
      <linearGradient
        id={`${id}-land`}
        x1=".1"
        y1="0"
        x2=".8"
        y2="1"
        gradientUnits="objectBoundingBox"
      >
        <stop stopColor={p.lawnLight} />
        <stop offset=".48" stopColor={p.land} />
        <stop offset="1" stopColor={p.edge} />
      </linearGradient>
      <linearGradient id={`${id}-rock`} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor={p.edge} />
        <stop offset=".55" stopColor={p.rock} />
        <stop offset="1" stopColor={p.ink} />
      </linearGradient>
      <linearGradient id={`${id}-water`} x1=".2" y1="0" x2=".7" y2="1">
        <stop stopColor={p.waterLight} />
        <stop offset=".28" stopColor={p.water} />
        <stop
          offset="1"
          stopColor={night ? "#214e53" : "#32695f"}
          stopOpacity=".5"
        />
      </linearGradient>
      <linearGradient id={`${id}-window`} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#ffe7ae" />
        <stop offset="1" stopColor="#dca266" />
      </linearGradient>
      <linearGradient
        id={`${id}-workshop-interior`}
        x1="0"
        y1="0"
        x2="0"
        y2="1"
      >
        <stop stopColor={night ? "#efb96f" : "#b8a37a"} />
        <stop offset="1" stopColor={night ? "#9f8d60" : "#748574"} />
      </linearGradient>
      <linearGradient id={`${id}-headlight`}>
        <stop stopColor="#ffe4a1" stopOpacity=".1" />
        <stop offset=".2" stopColor="#ffe4a1" stopOpacity=".6" />
        <stop offset="1" stopColor="#ffe4a1" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${id}-haze`}>
        <stop
          stopColor={night ? "#87bda8" : "#e9eac4"}
          stopOpacity={night ? 0.13 : 0.27}
        />
        <stop
          offset="1"
          stopColor={night ? "#87bda8" : "#e9eac4"}
          stopOpacity="0"
        />
      </radialGradient>
      <radialGradient id={`${id}-light`}>
        <stop stopColor="#ffe4a3" stopOpacity=".8" />
        <stop offset=".22" stopColor="#ffd28b" stopOpacity=".45" />
        <stop offset="1" stopColor="#ffd28b" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-pool`}>
        <stop stopColor="#ffd99b" stopOpacity=".65" />
        <stop offset=".55" stopColor="#f6d18c" stopOpacity=".2" />
        <stop offset="1" stopColor="#f6d18c" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-selection`}>
        <stop stopColor="#f5ce84" stopOpacity=".16" />
        <stop offset=".76" stopColor="#f5ce84" stopOpacity=".09" />
        <stop offset="1" stopColor="#f5ce84" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-water-halo`}>
        <stop stopColor={p.water} stopOpacity=".3" />
        <stop offset=".7" stopColor={p.water} stopOpacity=".12" />
        <stop offset="1" stopColor={p.water} stopOpacity="0" />
      </radialGradient>
      <filter
        id={`${id}-island-shadow`}
        x="-25%"
        y="-45%"
        width="150%"
        height="200%"
      >
        <feGaussianBlur stdDeviation="19" />
      </filter>
      <filter
        id={`${id}-selected-glow`}
        x="-20%"
        y="-40%"
        width="140%"
        height="180%"
      >
        <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <pattern
        id={`${id}-grass`}
        width="59"
        height="43"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="m7 8 3-2m26 18 3-1M18 33l2-3"
          stroke={p.leafLight}
          strokeWidth="1.5"
          opacity=".3"
        />
        <circle cx="46" cy="6" r="1.1" fill={p.cream} opacity=".17" />
        <path d="m8 30 3 1" stroke={p.pine} strokeWidth="1" opacity=".15" />
      </pattern>
      <pattern
        id={`${id}-paving`}
        width="25.98"
        height="15"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M0 0 12.99 7.5 25.98 0M0 15 12.99 7.5 25.98 15"
          stroke={p.roadEdge}
          strokeWidth=".7"
          fill="none"
          opacity=".65"
        />
      </pattern>
      <pattern
        id={`${id}-ripples`}
        width="112"
        height="47"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M8 13q12 4 24-1m34 22q14 5 27-1M54 5l12 1"
          fill="none"
          stroke={p.foam}
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity=".24"
        />
      </pattern>
      <clipPath id={`${id}-island-clip`}>
        <path d={ISLAND} />
      </clipPath>
      <clipPath id={`${id}-water-clip`}>
        <path d={WATER} />
      </clipPath>
    </defs>
  );
}

// The overlay may use game concepts or the physical landmark's name.
const SELECTION_ALIASES = {
  market: "market",
  customers: "market",
  discovery: "market",
  research: "market",
  workshop: "workshop",
  product: "workshop",
  lab: "workshop",
  experiments: "workshop",
  government: "government",
  hall: "government",
  cityhall: "government",
  "city-hall": "government",
  policy: "government",
  country: "government",
  law: "government",
  tax: "government",
  subsidies: "government",
  bank: "bank",
  capital: "bank",
  finance: "bank",
  funding: "bank",
  finances: "bank",
  dock: "dock",
  harbor: "dock",
  harbour: "dock",
  growth: "dock",
  shipping: "dock",
  hq: "hq",
  headquarters: "hq",
  founder: "hq",
  office: "hq",
  strategy: "hq",
};

/**
 * Decorative game stage; the parent owns navigation, hit targets and labels.
 * Coordinates (1600×1000): market 450,510 · workshop 760,590 · government
 * 850,310 · bank 1160,470 · dock 1120,740 · founder HQ 600,780.
 * Quality uses the simulation's 0–100 scale; all growth is deterministic.
 */
export default function WorldScene({
  className = "",
  phase = "day",
  selected = null,
  week = 1,
  quality = 8,
  launched = false,
}) {
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = `foundry-world-${instance}`;
  const night = phase === "night";
  const p = colors(night);
  const safeQuality = Math.max(0, Math.min(100, Number(quality) || 0));
  const safeWeek = Math.max(1, Math.min(12, Number(week) || 1));
  const ctx = {
    p,
    id,
    night,
    launched,
    week: safeWeek,
    stage: Math.min(3, Math.floor(safeQuality / 25)),
    selected: SELECTION_ALIASES[selected] || null,
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      id={id}
      width="1600"
      height="1000"
      viewBox="0 0 1600 1000"
      className={`foundry-world ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      pointerEvents="none"
      data-phase={night ? "night" : "day"}
      data-week={safeWeek}
      data-quality={safeQuality}
      data-launched={Boolean(launched)}
    >
      <WorldDefinitions ctx={ctx} />
      <style>{`
        #${id} .world-bob { animation: ${id}-bob 7s ease-in-out infinite; }
        #${id} .world-boat-wake { animation: ${id}-water 6s ease-in-out infinite; }
        #${id} .world-water-shimmer { animation: ${id}-water 9s ease-in-out infinite alternate; }
        #${id} .world-steam { animation: ${id}-steam 8s ease-in-out infinite; }
        #${id} .world-fountain { animation: ${id}-water 2.8s ease-in-out infinite alternate; }
        #${id} .world-firefly { animation: ${id}-firefly 6s ease-in-out infinite alternate; }
        #${id} .world-flag { animation: ${id}-water 8s ease-in-out infinite alternate; }
        @keyframes ${id}-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(2.2px); } }
        @keyframes ${id}-water { 0%,100% { opacity: .7; } 50% { opacity: 1; } }
        @keyframes ${id}-steam { 0%,100% { transform: translate(0,0); opacity: .12; } 50% { transform: translate(3px,-5px); opacity: .27; } }
        @keyframes ${id}-firefly { 0%,100% { opacity: .15; } 50% { opacity: .8; } }
        @media (prefers-reduced-motion: reduce) { #${id} * { animation: none !important; } }
      `}</style>

      {/* Sea mist and a soft floating foundation; no opaque backdrop. */}
      <ellipse
        cx="875"
        cy="598"
        rx="741"
        ry="401"
        fill={`url(#${id}-water-halo)`}
      />
      <ellipse
        cx="839"
        cy="770"
        rx="550"
        ry="171"
        fill="#102d29"
        opacity=".28"
        filter={`url(#${id}-island-shadow)`}
      />
      <path d={ISLAND} transform="translate(0 31)" fill={`url(#${id}-rock)`} />
      <path d={ISLAND} transform="translate(0 16)" fill={p.rock} />
      <path d={ISLAND} transform="translate(0 7)" fill={p.edge} />
      <path d={ISLAND} fill={`url(#${id}-land)`} />
      <path d={ISLAND} fill={`url(#${id}-grass)`} />
      <path
        d="M235 574c-8 47-5 71 35 102 43 32 37 77 77 111 39 36 96 60 170 75 63 13 101 20 160 36 66 18 118-6 188 1 73 7 140 27 220-1"
        stroke={p.lawnLight}
        strokeWidth="3.5"
        opacity=".5"
      />
      <path
        d="m279 719 19 16m33 64 15 7m83 56 43 10m67 20 21 4m96 26 37 6m66 2 18-2m148-2 24 3m78 8 21-1m123-32 21-7m128-42 30-13"
        stroke={p.lawn}
        strokeWidth="2"
        opacity=".27"
      />

      {/* Open lawns and gently curving roads make districts, not a grid. */}
      <g clipPath={`url(#${id}-island-clip)`}>
        <path
          d="M469 333C546 292 590 255 678 242 715 238 749 248 754 271 760 302 685 326 637 364 593 397 534 412 485 396 449 385 440 350 469 333Z"
          fill={p.lawnLight}
          opacity=".5"
        />
        <path
          d="M892 517C920 471 990 461 1048 494 1091 519 1072 560 1020 592 966 625 908 608 887 573 878 558 880 535 892 517Z"
          fill={p.lawn}
        />
        <path
          d="M367 682C403 647 449 643 489 667 540 696 526 734 478 758 435 780 370 762 354 732 344 712 350 698 367 682Z"
          fill={p.lawnLight}
          opacity=".45"
        />
        {[
          "M340 575C418 544 445 489 520 451S670 398 748 359 861 328 929 361 1025 400 1120 457 1231 500 1291 555",
          "M478 834C541 824 586 811 624 763S691 668 744 620 783 512 813 459 839 401 862 375",
          "M378 596C475 635 543 617 606 594S712 546 805 555 971 596 1056 610 1182 607 1267 651",
          "M639 829C744 853 843 847 913 803S1006 747 1079 761 1151 807 1221 829",
          "M930 371C974 337 1036 331 1117 360",
        ].map((d, i) => (
          <g key={i}>
            <path
              d={d}
              stroke={p.roadEdge}
              strokeWidth={i === 2 ? 40 : 43}
              strokeLinecap="round"
            />
            <path
              d={d}
              stroke={p.road}
              strokeWidth={i === 2 ? 30 : 33}
              strokeLinecap="round"
            />
            <path
              d={d}
              stroke={p.cream}
              strokeWidth="1.3"
              strokeDasharray="1 18"
              strokeLinecap="round"
              opacity=".45"
            />
          </g>
        ))}
        {[
          [450, 535, 154, 79],
          [850, 397, 162, 82],
          [760, 643, 166, 85],
          [1160, 539, 146, 73],
          [600, 836, 150, 73],
        ].map(([x, y, rx, ry], i) => (
          <g key={i}>
            <path
              d={`M${x - rx} ${y} ${x} ${y - ry} ${x + rx} ${y} ${x} ${y + ry}Z`}
              fill={p.road}
            />
            <path
              d={`M${x - rx} ${y} ${x} ${y - ry} ${x + rx} ${y} ${x} ${y + ry}Z`}
              fill={`url(#${id}-paving)`}
              opacity=".65"
            />
          </g>
        ))}
        <path
          d="M1015 699c-26 23-53 33-66 66s-5 64-56 83"
          fill="none"
          stroke={p.edge}
          strokeWidth="24"
        />
        <path
          d="M1015 699c-26 23-53 33-66 66s-5 64-56 83"
          fill="none"
          stroke={p.water}
          strokeWidth="15"
        />
        <path
          d="M1015 699c-26 23-53 33-66 66s-5 64-56 83"
          fill="none"
          stroke={p.waterLight}
          strokeWidth="2"
          strokeDasharray="11 24"
        />
      </g>

      {/* Distant layered woodland: ordered from the horizon toward the camera. */}
      {[
        [732, 203, 0.52, "pine"],
        [782, 209, 0.53, "pine"],
        [675, 219, 0.6, "pine"],
        [716, 226, 0.66, "round"],
        [974, 246, 0.65, "pine"],
        [1013, 268, 0.7, "pine"],
        [637, 255, 0.62, "pine"],
        [574, 282, 0.63, "pine"],
        [609, 286, 0.8, "round"],
        [666, 279, 0.68, "round"],
        [1014, 288, 0.78, "round"],
        [1070, 304, 0.73, "pine"],
        [535, 311, 0.8, "round"],
        [571, 328, 0.85, "pine"],
        [476, 335, 0.75, "pine"],
        [511, 354, 0.78, "round"],
        [1098, 336, 0.8, "round"],
        [1151, 351, 0.78, "pine"],
        [1190, 378, 0.85, "round"],
        [1241, 395, 0.83, "pine"],
      ].map(([x, y, size, kind], i) => (
        <Tree key={i} x={x} y={y} size={size} kind={kind} ctx={ctx} />
      ))}
      <Greenhouse x={668} y={329} ctx={ctx} />
      <g transform="translate(590 371)">
        {range(4).map((i) => (
          <g key={i} transform={`translate(${i * 19} ${i * 9.5})`}>
            <IsoBox
              w={13}
              d={35}
              h={4}
              top={p.woodShade}
              front={p.wood}
              side={p.woodShade}
            />
            {range(4).map((j) => (
              <Bush
                key={j}
                x={9 - j * 7}
                y={-7 + j * 3.6}
                size={0.18}
                ctx={ctx}
              />
            ))}
          </g>
        ))}
        <Person x={48} y={36} shirt={p.amber} size={0.8} ctx={ctx} />
      </g>
      <Bench x={724} y={304} size={0.8} ctx={ctx} />
      <Lamp x={736} y={354} size={0.8} ctx={ctx} />
      <Bush x={1027} y={350} size={0.8} flowers ctx={ctx} />
      <Signpost x={972} y={392} ctx={ctx} />

      <CityHall ctx={ctx} />

      {/* Promenade gardens and the little civic tram stop. */}
      <g transform="translate(1033 433)">
        <IsoBox
          w={54}
          d={22}
          h={3}
          top={p.stone}
          front={p.woodShade}
          side={p.woodShade}
        />
        <path
          d="M-30-11v-35m46 58v-35m12-23v-22"
          stroke={p.sageShade}
          strokeWidth="2.1"
        />
        <IsoBox
          y={-45}
          w={61}
          d={30}
          h={4}
          top={p.sageLight}
          front={p.sage}
          side={p.sageShade}
        />
        <Bench x={-3} y={-2} size={0.8} ctx={ctx} />
        <Person x={32} y={13} shirt={p.terracotta} size={0.8} ctx={ctx} />
      </g>
      <Tree x={975} y={438} size={0.75} kind="cypress" ctx={ctx} />
      <Tree x={1284} y={442} size={0.88} kind="pine" ctx={ctx} />
      <Tree x={1302} y={479} size={0.85} ctx={ctx} />
      <Bush x={1361} y={542} size={0.85} ctx={ctx} />
      <Lamp x={1244} y={421} size={0.85} ctx={ctx} />
      <Person x={678} y={463} shirt={p.cream} size={0.85} ctx={ctx} />
      <Person x={704} y={478} shirt={p.sageShade} size={0.9} ctx={ctx} />
      <Signpost x={643} y={487} ctx={ctx} />

      <Market ctx={ctx} />
      <Bank ctx={ctx} />

      {/* Back harbor, seawalls and transparent teal water over the island edge. */}
      <path d={WATER} fill={`url(#${id}-water)`} />
      <path d={WATER} fill={`url(#${id}-ripples)`} />
      <path
        d="M1217 580c-28 32-3 78-38 109-34 29-87 28-130 65-39 33-15 46-26 82-10 34-48 58-92 69"
        stroke={p.stone}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M1217 580c-28 32-3 78-38 109-34 29-87 28-130 65-39 33-15 46-26 82-10 34-48 58-92 69"
        stroke={p.cream}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g clipPath={`url(#${id}-water-clip)`}>
        <g
          className="world-water-shimmer"
          stroke={p.foam}
          strokeWidth="1.4"
          opacity=".4"
        >
          <path d="M1258 622q38 10 75-1m-69 8q21 6 43 0M1339 741q34 11 70 0M1216 874q35 8 57-3m-25 13 16-1M1073 889q33 8 59-3" />
        </g>
        {night && (
          <g opacity=".24" stroke={p.amber} strokeLinecap="round">
            <path
              d="m1277 816 18 1m-22 6 29 2m-18 4 16 2m-13 5 20 2m-10 6 13 1"
              strokeWidth="2"
            />
            <path d="m1150 879 19 1m-15 5 23 1m-11 4 14 1" strokeWidth="2" />
          </g>
        )}
      </g>
      <Boat x={1364} y={695} size={0.7} ctx={ctx} />
      <path
        d="M1333 692q-28-13-68-2"
        stroke={p.woodLight}
        strokeWidth="1.2"
        opacity=".8"
      />

      <g transform="translate(967 552)">
        <ellipse rx="54" ry="26" fill={p.lawnLight} />
        <ellipse rx="41" ry="20" fill="none" stroke={p.road} strokeWidth="8" />
        <Tree x={-2} y={6} size={0.67} ctx={ctx} />
        <Bench x={-40} y={18} size={0.75} ctx={ctx} />
        <Bush x={32} y={-1} size={0.6} flowers ctx={ctx} />
      </g>
      <Van x={1091} y={644} size={0.8} ctx={ctx} />
      <Person x={1038} y={631} shirt={p.sageLight} size={0.85} ctx={ctx} />
      <Lamp x={1014} y={593} ctx={ctx} />
      <Lamp x={1263} y={625} ctx={ctx} />

      <Workshop ctx={ctx} />

      {/* Low west neighborhood: small activities give the world human scale. */}
      <Tree x={307} y={476} size={0.82} kind="pine" ctx={ctx} />
      <Tree x={280} y={515} size={0.88} ctx={ctx} />
      <Tree x={293} y={569} size={0.87} ctx={ctx} />
      <Bush x={313} y={608} size={0.7} flowers ctx={ctx} />
      <g transform="translate(402 700)">
        <path d="M-57-8 0-40 59-9 1 22Z" fill={p.road} />
        <path
          d="M-38-7 0-29 41-8 1 11Z"
          fill={p.lawnLight}
          stroke={p.stone}
          strokeWidth="3"
        />
        <Tree x={0} y={-2} size={0.82} ctx={ctx} />
        <Bench x={-42} y={5} ctx={ctx} />
        <Bench x={34} y={16} size={0.8} ctx={ctx} />
        <Person x={-11} y={30} shirt={p.amber} size={0.85} ctx={ctx} />
        <Bush x={-51} y={-30} size={0.55} flowers ctx={ctx} />
      </g>
      <Van x={562} y={646} size={0.7} ctx={ctx} color={p.sageShade} />
      <Person x={545} y={688} shirt={p.cream} size={0.9} ctx={ctx} />
      <Person x={604} y={663} shirt={p.terracotta} size={0.85} ctx={ctx} />
      <Lamp x={499} y={668} ctx={ctx} />
      <Signpost x={663} y={708} ctx={ctx} />
      <Tree x={700} y={733} size={0.8} kind="cypress" ctx={ctx} />
      <Bush x={735} y={759} size={0.8} flowers ctx={ctx} />
      <g transform="translate(860 751)">
        <IsoBox
          w={32}
          d={29}
          h={6}
          top={p.woodLight}
          front={p.wood}
          side={p.woodShade}
        />
        <IsoBox
          x={-3}
          y={-6}
          w={24}
          d={17}
          h={21}
          top={p.sageLight}
          front={p.sage}
          side={p.sageShade}
        />
        <path
          d="M-10-34v9M5-26l9-11M-13-17l-9-4"
          stroke={p.woodShade}
          strokeWidth="2.4"
        />
        <path d="m-13-34 8-5 9 5-8 4Z" fill={p.cream} />
        <Person x={-27} y={17} shirt={p.amber} size={0.85} ctx={ctx} />
        <Bicycle x={43} y={15} ctx={ctx} />
      </g>
      <Lamp x={918} y={718} size={0.85} ctx={ctx} />
      <Tree x={873} y={692} size={0.68} ctx={ctx} />
      <Bridge ctx={ctx} />
      <Dock ctx={ctx} />
      <Boat x={1314} y={852} size={0.96} ctx={ctx} cargo={launched} />
      {launched && <Boat x={1126} y={907} size={0.47} ctx={ctx} cargo />}

      <Tree x={331} y={702} size={0.85} kind="pine" ctx={ctx} />
      <Tree x={343} y={753} size={1.02} ctx={ctx} />
      <Tree x={393} y={804} size={1.02} kind="pine" ctx={ctx} />
      <Bush x={438} y={826} size={0.8} flowers ctx={ctx} />
      <Headquarters ctx={ctx} />

      {/* Foreground terraces, water lilies, rocks and hand-placed street life. */}
      <g transform="translate(780 848)">
        <path d="M-36 1 0-19 41 3 5 23Z" fill={p.road} />
        <Bench x={-11} y={0} ctx={ctx} />
        <Person x={25} y={11} shirt={p.sageShade} size={0.85} ctx={ctx} />
        <Lamp x={-29} y={-5} ctx={ctx} />
      </g>
      <Tree x={735} y={887} size={0.95} kind="pine" ctx={ctx} />
      <Tree x={787} y={912} size={0.85} ctx={ctx} />
      <Bush x={850} y={895} size={0.7} flowers ctx={ctx} />
      <Bush x={685} y={897} size={0.6} ctx={ctx} />
      <g fill={p.stone}>
        <path d="m884 906 11-7 16 4 6 9-19 5-15-5Z" />
        <path d="m906 921 7-4 9 4-2 5-13 1Z" />
        <path d="m1309 858 9-7 18 2 5 6-22 9Z" />
        <path d="m1338 851 8-6 13 4-9 7Z" />
        <path d="m250 628 9-5 10 4-3 8-14-1Z" />
      </g>
      <g fill={p.leaf}>
        <ellipse
          cx="986"
          cy="868"
          rx="8"
          ry="3.2"
          transform="rotate(-14 986 868)"
        />
        <ellipse cx="999" cy="858" rx="6" ry="2.5" />
        <ellipse cx="1395" cy="773" rx="7" ry="3" />
      </g>
      <path
        d="m983 867 5-3m8-7 3-2m393-83 4-2"
        stroke={p.cream}
        strokeWidth="1"
      />
      <g stroke={p.foam} strokeWidth="1.5" opacity=".45" strokeLinecap="round">
        <path d="M931 923q30 7 52 1m24 19q27 5 51-1m285-73 27-12m-5 20 17-9m-115 45 23-8" />
      </g>

      {/* Atmosphere stays transparent at the edges and never obscures hotspots. */}
      <ellipse
        cx="887"
        cy="280"
        rx="523"
        ry="131"
        fill={`url(#${id}-haze)`}
        opacity=".65"
      />
      <g
        stroke={night ? p.sageLight : p.cream}
        strokeWidth="2"
        opacity={night ? 0.35 : 0.65}
        strokeLinecap="round"
      >
        <path d="M410 286q7-7 13 0 7-8 13-2M1182 259q6-7 12 0 6-7 12-2M1383 486q5-6 10 0 5-6 10-2" />
        <path d="M453 261q4-5 9 0 4-5 9-1" strokeWidth="1.5" />
      </g>
      {night &&
        [
          [354, 644],
          [376, 654],
          [717, 869],
          [737, 853],
          [924, 657],
          [940, 669],
          [632, 342],
          [655, 351],
          [1269, 553],
        ].map(([x, y], i) => (
          <g
            key={i}
            className="world-firefly"
            style={{ animationDelay: `${i * -0.73}s` }}
          >
            <circle cx={x} cy={y} r="9" fill={`url(#${id}-light)`} />
            <circle cx={x} cy={y} r="1.4" fill="#ffe8a2" />
          </g>
        ))}
    </svg>
  );
}
