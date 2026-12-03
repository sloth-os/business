import React, { useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, Move } from "lucide-react";
import { plots, facilities } from "../simulation.js";

const point = (row, col) => ({
  x: 800 + (col - row) * 155,
  y: 310 + (col + row) * 80,
});
const corners = (x, y, w = 140, h = 72) => [
  { x, y: y - h },
  { x: x + w, y },
  { x, y: y + h },
  { x: x - w, y },
];

/** A city-builder scene: construction, lots, people and traffic are Phaser objects. */
export default function StrategyWorld({
  game,
  phase,
  selected,
  onSelect,
  active = true,
}) {
  const host = useRef(null),
    sceneRef = useRef(null),
    live = useRef({}),
    pins = useRef({});
  const [ready, setReady] = useState(false),
    [zoom, setZoom] = useState(1),
    [error, setError] = useState(false);
  live.current = { game, phase, selected, onSelect, active };
  useEffect(() => {
    let disposed = false,
      engine,
      observer;
    (async () => {
      const module = await import("phaser");
      if (disposed) return;
      const Phaser = module.default || module;
      const shade = (c, n) =>
        Phaser.Display.Color.ValueToColor(c).darken(n).color;
      class District extends Phaser.Scene {
        constructor() {
          super("StrategyDistrict");
          this.relativeZoom = 1;
          this.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        }
        create() {
          sceneRef.current = this;
          this.cameras.main.setBounds(-300, -250, 2200, 1600);
          this.fit();
          this.drawCity();
          this.input.on("pointerdown", (p) => {
            this.drag = {
              x: p.x,
              y: p.y,
              sx: this.cameras.main.scrollX,
              sy: this.cameras.main.scrollY,
            };
          });
          this.input.on("pointermove", (p) => {
            if (!p.isDown || !this.drag || !live.current.active) return;
            this.cameras.main.scrollX =
              this.drag.sx - (p.x - this.drag.x) / this.cameras.main.zoom;
            this.cameras.main.scrollY =
              this.drag.sy - (p.y - this.drag.y) / this.cameras.main.zoom;
          });
          this.input.on("pointerup", (p) => {
            if (!this.drag || !live.current.active) return;
            const d = Math.hypot(p.x - this.drag.x, p.y - this.drag.y);
            this.drag = null;
            if (d > 7) return;
            const world = this.cameras.main.getWorldPoint(p.x, p.y);
            const lot = plots.find((plot) => {
              const t = point(plot.row, plot.col);
              return (
                Math.abs(world.x - t.x) / 140 + Math.abs(world.y - t.y) / 72 < 1
              );
            });
            if (lot) live.current.onSelect(lot.id);
          });
          this.input.on("wheel", (_p, _o, _x, y) => {
            if (live.current.active) this.changeZoom(y > 0 ? -0.1 : 0.1);
          });
          this.sys.game.events.on(
            Phaser.Core.Events.POST_RENDER,
            this.positionPins,
            this,
          );
          engine.canvas.setAttribute(
            "aria-label",
            "Foundry interactive district",
          );
          engine.canvas.setAttribute("role", "img");
          setReady(true);
          if (!live.current.active) engine.loop.sleep();
        }
        fit() {
          this.fitZoom =
            Math.min(this.scale.width / 1500, this.scale.height / 1000) *
            (this.scale.width < 760 ? 1.65 : 1.38);
          this.cameras.main
            .setZoom(this.fitZoom * this.relativeZoom)
            .centerOn(800, 470);
          this.positionPins();
        }
        changeZoom(delta) {
          this.relativeZoom = Phaser.Math.Clamp(
            Math.round((this.relativeZoom + delta) * 100) / 100,
            0.55,
            1.8,
          );
          this.cameras.main.setZoom(this.fitZoom * this.relativeZoom);
          setZoom(this.relativeZoom);
        }
        resetCamera() {
          this.relativeZoom = 1;
          setZoom(1);
          this.fit();
        }
        poly(g, coordinates, color, alpha = 1, outline) {
          g.fillStyle(color, alpha).fillPoints(coordinates, true);
          if (outline)
            g.lineStyle(1, outline, 0.5).strokePoints(coordinates, true);
        }
        box(g, x, y, w, d, h, color) {
          this.poly(
            g,
            [
              { x: x - w, y: y - h },
              { x, y: y - h + d },
              { x, y: y + d },
              { x: x - w, y },
            ],
            shade(color, 25),
          );
          this.poly(
            g,
            [
              { x, y: y - h + d },
              { x: x + w, y: y - h },
              { x: x + w, y },
              { x, y: y + d },
            ],
            shade(color, 12),
          );
          this.poly(g, corners(x, y - h, w, d), color, 1, 0xffffff);
        }
        tree(g, x, y, size = 1) {
          g.fillStyle(0x173c35, 0.2).fillEllipse(
            x + 7,
            y + 7,
            38 * size,
            18 * size,
          );
          g.fillStyle(0x816955).fillRect(x - 2, y - 22 * size, 4, 27 * size);
          g.fillStyle(0x517c63).fillCircle(x, y - 29 * size, 17 * size);
          g.fillStyle(0x689674).fillCircle(
            x - 7 * size,
            y - 34 * size,
            12 * size,
          );
          g.fillStyle(0x89a878).fillCircle(
            x - 9 * size,
            y - 38 * size,
            6 * size,
          );
        }
        drawCity() {
          this.tweens.killAll();
          this.children.removeAll(true);
          const night = live.current.phase === "night",
            sim = live.current.game.simulation;
          const g = this.add.graphics();
          // The harbor island, retaining walls and a working road perimeter.
          this.poly(g, corners(800, 550, 725, 374), 0x173c3a);
          this.poly(
            g,
            corners(800, 455, 626, 321),
            night ? 0x435951 : 0x77917b,
          );
          this.poly(
            g,
            [
              { x: 174, y: 455 },
              { x: 800, y: 776 },
              { x: 1426, y: 455 },
              { x: 1426, y: 478 },
              { x: 800, y: 799 },
              { x: 174, y: 478 },
            ],
            night ? 0x344941 : 0x536951,
          );
          this.poly(
            g,
            corners(800, 465, 567, 292),
            night ? 0x5b6659 : 0xb8b7a0,
          );
          this.poly(
            g,
            corners(800, 465, 527, 270),
            night ? 0x334744 : 0x707d6e,
          );
          this.poly(
            g,
            corners(800, 465, 487, 249),
            night ? 0x49604e : 0x98ab87,
          );
          g.lineStyle(2, 0xdbc59b, 0.55).strokePoints(
            corners(800, 465, 548, 281),
            true,
          );
          // A ferry, pier, lily-like ripples and distant mooring buoys.
          for (let i = 0; i < 24; i++) {
            const x = 180 + ((i * 113) % 1240),
              y = 760 + ((i * 41) % 130);
            g.lineStyle(1, 0x9bc6bc, night ? 0.1 : 0.22).lineBetween(
              x,
              y,
              x + 35,
              y,
            );
          }
          this.box(g, 1167, 696, 100, 20, 9, 0xb6a27c);
          this.box(g, 1300, 737, 60, 21, 15, 0xe5dfc7);
          this.box(g, 1304, 720, 25, 12, 18, 0xa7bbb4);
          g.fillStyle(0xc47d54).fillRect(1280, 688, 5, 19);
          // Roads between lots and paths to the water.
          for (let i = 0; i < 4; i++) {
            const a = point(-0.5, i - 0.5),
              b = point(2.5, i - 0.5);
            g.lineStyle(23, night ? 0x465950 : 0xb4b59f).lineBetween(
              a.x,
              a.y,
              b.x,
              b.y,
            );
            const c = point(i - 0.5, -0.5),
              d = point(i - 0.5, 2.5);
            g.lineBetween(c.x, c.y, d.x, d.y);
          }
          // Individual lots are sorted back to front, with real construction stages.
          [...plots]
            .sort((a, b) => a.row + a.col - (b.row + b.col))
            .forEach((plot) => {
              const { x, y } = point(plot.row, plot.col),
                b = sim?.buildings.find((item) => item.plotId === plot.id);
              const layer = this.add.graphics().setDepth(y / 100);
              this.poly(
                layer,
                corners(x, y, 140, 71),
                b?.level
                  ? night
                    ? 0x68705c
                    : 0xc6c0a0
                  : night
                    ? 0x51624e
                    : 0x99ac83,
                1,
                0xd4d3a9,
              );
              this.poly(
                layer,
                [
                  { x: x - 140, y },
                  { x, y: y + 71 },
                  { x: x + 140, y },
                  { x: x + 140, y: y + 6 },
                  { x, y: y + 77 },
                  { x: x - 140, y: y + 6 },
                ],
                night ? 0x3f5147 : 0x7a8967,
              );
              if (!b) {
                layer
                  .lineStyle(1, 0xe0d3a6, 0.5)
                  .strokePoints(corners(x, y, 111, 56), true);
                for (const offset of [-1, 1]) {
                  this.tree(layer, x + offset * 91, y - 5, 0.65);
                }
                layer
                  .lineStyle(2, 0xdce3bf, 0.7)
                  .lineBetween(x - 9, y, x + 9, y)
                  .lineBetween(x, y - 7, x, y + 7);
              } else {
                const color = facilities[b.type].color,
                  level = b.level;
                if (!level) {
                  this.box(layer, x, y + 12, 78, 40, 6, 0xbaa991);
                  for (let n = 0; n < 4; n++)
                    this.box(
                      layer,
                      x - 45 + n * 27,
                      y + 20,
                      9,
                      5,
                      13,
                      0x9eac9c,
                    );
                } else {
                  const height =
                    b.type === "hq"
                      ? 95
                      : b.type === "warehouse"
                        ? 42
                        : b.type === "lab"
                          ? 80
                          : 52 + level * 10;
                  layer
                    .fillStyle(0x203c33, 0.2)
                    .fillEllipse(x + 25, y + 38, 190, 76);
                  this.box(
                    layer,
                    x,
                    y + 13,
                    86,
                    43,
                    height,
                    night ? shade(color, 24) : color,
                  );
                  if (b.type === "workshop") {
                    this.box(
                      layer,
                      x - 30,
                      y - height - 15,
                      29,
                      15,
                      15,
                      0x728b82,
                    );
                    this.box(
                      layer,
                      x + 48,
                      y - height - 3,
                      13,
                      7,
                      37,
                      0xb7b6a1,
                    );
                    for (let j = 0; j < 3; j++) {
                      layer
                        .fillStyle(0x274d4c)
                        .fillRect(x - 60 + j * 32, y - height + 8, 21, 10);
                      layer
                        .lineStyle(1, 0xbdd7c4, 0.6)
                        .lineBetween(
                          x - 60 + j * 32,
                          y - height + 12,
                          x - 39 + j * 32,
                          y - height + 12,
                        );
                    }
                  } else if (b.type === "warehouse") {
                    this.box(layer, x - 44, y + 49, 18, 9, 19, 0x9c8058);
                    this.box(layer, x + 48, y + 42, 17, 8, 15, 0xcead74);
                    for (let j = 0; j < 3; j++)
                      layer
                        .lineStyle(3, shade(color, 30), 0.6)
                        .lineBetween(
                          x - 60 + j * 35,
                          y - height + 4,
                          x - 5 + j * 35,
                          y - height - 23,
                        );
                  } else if (b.type === "hq") {
                    this.box(layer, x, y - height - 8, 36, 18, 18, 0xe6d1a0);
                    layer
                      .lineStyle(2, 0xddd0aa)
                      .lineBetween(x, y - height - 26, x, y - height - 57);
                    this.poly(
                      layer,
                      [
                        { x, y: y - height - 57 },
                        { x: x + 30, y: y - height - 52 },
                        { x, y: y - height - 43 },
                      ],
                      0xd8946a,
                    );
                  } else if (b.type === "shop") {
                    for (let j = 0; j < 6; j++)
                      this.poly(
                        layer,
                        [
                          { x: x - 82 + j * 13, y: y - 22 + j * 6.5 },
                          { x: x - 69 + j * 13, y: y - 15.5 + j * 6.5 },
                          { x: x - 71 + j * 13, y: y - 2 + j * 6.5 },
                          { x: x - 84 + j * 13, y: y - 8.5 + j * 6.5 },
                        ],
                        j % 2 ? 0xebd9a7 : 0xbc7157,
                      );
                  } else if (b.type === "lab") {
                    this.box(layer, x, y - height - 4, 37, 18, 16, 0xb9d3cf);
                    layer
                      .fillStyle(0xbfded9, 0.7)
                      .fillCircle(x, y - height - 32, 17);
                  } else if (b.type === "dispatch") {
                    this.box(layer, x + 35, y + 43, 33, 15, 20, 0xdacba4);
                    this.box(layer, x + 66, y + 53, 13, 10, 15, 0xa2baaa);
                    layer
                      .fillStyle(0x30473d)
                      .fillCircle(x + 20, y + 58, 6)
                      .fillCircle(x + 62, y + 65, 6);
                  }
                  // Lit windows and entrances, aligned with the isometric wall faces.
                  for (
                    let floor = 0;
                    floor < Math.max(1, Math.floor(height / 29));
                    floor++
                  )
                    for (let j = 0; j < 3; j++) {
                      this.poly(
                        layer,
                        [
                          {
                            x: x + 10 + j * 23,
                            y: y - height + 24 - j * 11 + floor * 26,
                          },
                          {
                            x: x + 23 + j * 23,
                            y: y - height + 17.5 - j * 11 + floor * 26,
                          },
                          {
                            x: x + 23 + j * 23,
                            y: y - height + 29.5 - j * 11 + floor * 26,
                          },
                          {
                            x: x + 10 + j * 23,
                            y: y - height + 36 - j * 11 + floor * 26,
                          },
                        ],
                        night ? 0xf5cd85 : 0x42655c,
                        night ? 0.9 : 0.8,
                      );
                    }
                  this.tree(layer, x - 112, y + 2, 0.8);
                  this.tree(layer, x + 111, y + 2, 0.65);
                }
                if (b.pendingLevel) {
                  const crane = this.add.graphics().setDepth(y / 100 + 0.1);
                  crane
                    .lineStyle(4, 0xe2b76a)
                    .lineBetween(x + 75, y + 14, x + 75, y - 135)
                    .lineBetween(x + 24, y - 135, x + 127, y - 135);
                  crane
                    .lineStyle(1, 0xe2b76a)
                    .lineBetween(x + 75, y - 155, x + 24, y - 135)
                    .lineBetween(x + 75, y - 155, x + 127, y - 135)
                    .lineBetween(x + 25, y - 135, x + 25, y - 73);
                  crane
                    .lineStyle(2, 0xd7b17a)
                    .strokeRect(x + 65, y - 95, 20, 35);
                }
              }
            });
          // Park and waterfront promenade.
          for (let i = 0; i < 8; i++) {
            const p = point(3.15, i * 0.45 - 0.3);
            this.tree(g, p.x, p.y, 0.8 + (i % 2) * 0.25);
          }
          // Active traffic uses engine tweens, never a decorative CSS background.
          const route = [
            point(-0.5, -0.5),
            point(-0.5, 2.5),
            point(2.5, 2.5),
            point(2.5, -0.5),
          ];
          if (!this.still) {
            for (let i = 0; i < 4; i++) {
              const start = route[i],
                next = route[(i + 1) % 4];
              const truck = this.add.container(start.x, start.y).setDepth(12);
              const body = this.add.graphics();
              this.box(body, 0, -3, 12, 6, 11, i % 2 ? 0xb7c39f : 0xdab282);
              truck.add(body);
              let index = i;
              const travel = () => {
                if (!truck.active) return;
                index = (index + 1) % 4;
                const target = route[index];
                this.tweens.add({
                  targets: truck,
                  x: target.x,
                  y: target.y,
                  duration: 6500,
                  ease: "Linear",
                  onComplete: travel,
                });
              };
              travel();
            }
            for (let i = 0; i < 9; i++) {
              const p = point(Math.floor(i / 3) - 0.45, (i % 3) + 0.45),
                person = this.add.container(p.x, p.y).setDepth(11);
              person.add(this.add.ellipse(0, 4, 8, 4, 0x17372c, 0.3));
              person.add(
                this.add.rectangle(
                  0,
                  -3,
                  5,
                  9,
                  [0xe3b17a, 0x7daba3, 0xd4d9b6][i % 3],
                ),
              );
              person.add(this.add.circle(0, -10, 3, 0xddc49a));
              this.tweens.add({
                targets: person,
                x: p.x + (i % 2 ? 80 : -80),
                y: p.y + (i % 2 ? 41 : -41),
                duration: 4000 + i * 350,
                yoyo: true,
                repeat: -1,
                delay: i * 500,
              });
            }
          }
          this.selection = this.add.graphics().setDepth(14);
          this.nightShade = this.add
            .rectangle(800, 500, 1800, 1300, 0x0c2431, night ? 0.12 : 0)
            .setDepth(13);
          this.positionPins();
        }
        positionPins() {
          if (disposed || !this.cameras?.main) return;
          const camera = this.cameras.main;
          // worldView is updated only during render; use scroll and zoom directly.
          const sx = camera.midPoint.x - camera.width / (2 * camera.zoom),
            sy = camera.midPoint.y - camera.height / (2 * camera.zoom);
          plots.forEach((plot) => {
            const el = pins.current[plot.id];
            if (!el) return;
            const p = point(plot.row, plot.col);
            el.style.left = `${(p.x - sx) * camera.zoom}px`;
            el.style.top = `${(p.y + 48 - sy) * camera.zoom}px`;
          });
        }
        update(time) {
          this.input.enabled = live.current.active;
          this.selection.clear();
          const plot = plots.find((p) => p.id === live.current.selected);
          if (plot) {
            const p = point(plot.row, plot.col);
            this.selection
              .lineStyle(
                2.5,
                0xf4d08d,
                this.still ? 0.85 : 0.75 + Math.sin(time * 0.003) * 0.2,
              )
              .strokePoints(corners(p.x, p.y, 142, 73), true);
          }
        }
      }
      engine = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host.current,
        width: host.current.clientWidth,
        height: host.current.clientHeight,
        transparent: true,
        antialias: true,
        resolution: Math.min(devicePixelRatio || 1, 2),
        audio: { noAudio: true },
        banner: false,
        fps: { target: 30 },
        scene: new District(),
        render: { powerPreference: "low-power" },
      });
      observer = new ResizeObserver(() => {
        if (disposed || !sceneRef.current) return;
        engine.scale.resize(
          host.current.clientWidth,
          host.current.clientHeight,
        );
        sceneRef.current.fit();
      });
      observer.observe(host.current);
    })().catch((e) => {
      if (!disposed) {
        console.error("Strategy renderer", e);
        setError(true);
      }
    });
    return () => {
      disposed = true;
      observer?.disconnect();
      sceneRef.current = null;
      engine?.destroy(true);
    };
  }, []);
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (active) scene.sys.game.loop.wake();
    else {
      scene.input.enabled = false;
      scene.sys.game.loop.sleep();
    }
  }, [active]);
  const signature = JSON.stringify(game.simulation?.buildings);
  useEffect(() => {
    const scene = sceneRef.current;
    if (scene) {
      scene.drawCity();
      if (!active) scene.sys.game.loop.sleep();
    }
  }, [phase, signature]);
  return (
    <section
      className={`strategy-arena ${ready ? "engine-ready" : ""}`}
      aria-label="Entrepreneurship game world"
      data-engine="phaser"
      data-engine-ready={ready}
    >
      <div className="strategy-phaser-host" ref={host} />
      {!ready && !error && (
        <div className="world-loading" role="status">
          <span />
          Planning your district…
        </div>
      )}
      {error && (
        <p className="strategy-render-error" role="status">
          Map graphics are unavailable. Every plot is accessible in the district
          controls below.
        </p>
      )}
      <div className={`strategy-pins ${error ? "fallback-pins" : ""}`}>
        {plots.map((plot) => {
          const b = game.simulation?.buildings.find(
            (item) => item.plotId === plot.id,
          );
          return (
            <button
              key={plot.id}
              ref={(el) => {
                pins.current[plot.id] = el;
              }}
              onClick={() => onSelect(plot.id)}
              aria-label={`Select plot ${plot.id}: ${b ? facilities[b.type].name : "Available land"}`}
              aria-pressed={selected === plot.id}
              className={`strategy-pin ${selected === plot.id ? "selected" : ""}`}
              style={!ready && !error ? { visibility: "hidden" } : undefined}
            >
              <span>{plot.id}</span>
              <strong>
                {b
                  ? b.pendingLevel
                    ? `Opens W${b.readyWeek}`
                    : `${facilities[b.type].name} · ${b.level}`
                  : "Build here +"}
              </strong>
            </button>
          );
        })}
      </div>
      <div className="camera-controls strategy-camera">
        <span>
          <Move size={13} /> Drag to explore
        </span>
        <button
          aria-label="Zoom out"
          onClick={() => sceneRef.current?.changeZoom(-0.1)}
        >
          <Minus size={15} />
        </button>
        <output aria-label="Camera zoom">{Math.round(zoom * 100)}%</output>
        <button
          aria-label="Zoom in"
          onClick={() => sceneRef.current?.changeZoom(0.1)}
        >
          <Plus size={15} />
        </button>
        <button
          aria-label="Reset camera"
          onClick={() => sceneRef.current?.resetCamera()}
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </section>
  );
}
