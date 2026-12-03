import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Minus,
  Plus,
  RotateCcw,
  MousePointer2,
  Building2,
  FlaskConical,
  Landmark,
  Store,
  Package,
  Banknote,
} from "lucide-react";
import WorldScene from "./WorldScene.jsx";

export const locations = [
  {
    id: "market",
    name: "Market square",
    category: "CUSTOMER DISCOVERY",
    x: 450,
    y: 510,
    icon: Store,
    description:
      "Every good venture begins with someone else's story. Meet the people whose lives you want to make better.",
    actions: ["interview", "experiment", "pricing"],
    marker: "01",
  },
  {
    id: "studio",
    name: "Product studio",
    category: "MAKE SOMETHING REAL",
    x: 760,
    y: 590,
    icon: FlaskConical,
    description:
      "Ideas become useful here. Build a small prototype, test it, and improve what your customers actually value.",
    actions: ["prototype", "launch", "operations"],
    marker: "02",
  },
  {
    id: "civic",
    name: "City hall",
    category: "COUNTRY · LAW · PUBLIC SUPPORT",
    x: 850,
    y: 310,
    icon: Landmark,
    description:
      "Every business lives somewhere. Understand your obligations, keep a tax reserve, and discover public support you can qualify for.",
    actions: ["compliance", "grant"],
    marker: "03",
  },
  {
    id: "bank",
    name: "Capital house",
    category: "FUND THE NEXT CHAPTER",
    x: 1160,
    y: 470,
    icon: Banknote,
    description:
      "More capital brings more possibilities—and new commitments. Choose a path that serves the company you want to build.",
    actions: ["funding", "team", "pricing"],
    marker: "04",
  },
  {
    id: "harbor",
    name: "Harbor & dispatch",
    category: "GROW WITH INTENTION",
    x: 1120,
    y: 740,
    icon: Package,
    description:
      "Your promise leaves the workshop and meets the world. Reach new people, keep your customers, and deliver consistently.",
    actions: ["marketing", "retention", "operations"],
    marker: "05",
  },
];

export default function GameWorld({
  game,
  phase,
  selected,
  onSelect,
  active = true,
}) {
  const canvasHost = useRef(null),
    svgSource = useRef(null),
    sceneRef = useRef(null);
  if (!svgSource.current) svgSource.current = document.createDocumentFragment();
  const pinRefs = useRef({}),
    live = useRef({});
  const [ready, setReady] = useState(false),
    [zoom, setZoom] = useState(1);
  const [engineError, setEngineError] = useState(false);
  live.current = { onSelect, phase, selected, active, game };
  const selectedArtwork =
    { studio: "workshop", civic: "government", harbor: "dock" }[selected] ||
    selected;

  useEffect(() => {
    let disposed = false,
      engine,
      observer;
    (async () => {
      const imported = await import("phaser");
      if (disposed) return;
      const Phaser = imported.default || imported;
      class District extends Phaser.Scene {
        constructor() {
          super("FoundersDistrict");
          this.relativeZoom = 1;
          this.drawingVersion = 0;
          this.lastCamera = "";
        }
        create() {
          sceneRef.current = this;
          this.cameras.main.setBounds(-400, -250, 2400, 1500);
          this.fitCamera();
          this.input.on("pointerdown", (pointer) => {
            this.dragStart = {
              x: pointer.x,
              y: pointer.y,
              scrollX: this.cameras.main.scrollX,
              scrollY: this.cameras.main.scrollY,
            };
          });
          this.input.on("pointermove", (pointer) => {
            if (!pointer.isDown || !this.dragStart || !live.current.active)
              return;
            const camera = this.cameras.main;
            camera.scrollX =
              this.dragStart.scrollX -
              (pointer.x - this.dragStart.x) / camera.zoom;
            camera.scrollY =
              this.dragStart.scrollY -
              (pointer.y - this.dragStart.y) / camera.zoom;
          });
          this.input.on("pointerup", (pointer) => {
            if (!this.dragStart || !live.current.active) return;
            const distance = Math.hypot(
              pointer.x - this.dragStart.x,
              pointer.y - this.dragStart.y,
            );
            this.dragStart = null;
            if (distance > 6) return;
            const point = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
            const nearest = locations
              .filter(
                (location) =>
                  Math.hypot(point.x - location.x, point.y - location.y) < 115,
              )
              .sort(
                (a, b) =>
                  Math.hypot(point.x - a.x, point.y - a.y) -
                  Math.hypot(point.x - b.x, point.y - b.y),
              )[0];
            if (nearest) live.current.onSelect(nearest.id);
          });
          this.input.on("wheel", (_pointer, _objects, _dx, dy) => {
            if (live.current.active) this.changeZoom(dy > 0 ? -0.07 : 0.07);
          });
          locations.forEach((location) => {
            const zone = this.add
              .zone(location.x, location.y, 150, 120)
              .setInteractive({ useHandCursor: true });
            zone.on("pointerover", () => {
              this.hoverLocation = location.id;
            });
            zone.on("pointerout", () => {
              this.hoverLocation = null;
            });
          });
          this.selectionRing = this.add
            .ellipse(0, 0, 105, 32, 0xf5cb83, 0.08)
            .setStrokeStyle(1.5, 0xf5cb83, 0.7)
            .setDepth(2);
          if (!window.matchMedia("(prefers-reduced-motion:reduce)").matches)
            this.tweens.add({
              targets: this.selectionRing,
              alpha: { from: 0.45, to: 1 },
              scaleX: { from: 0.95, to: 1.08 },
              scaleY: { from: 0.95, to: 1.08 },
              duration: 2000,
              yoyo: true,
              repeat: -1,
            });
          this.motes = Array.from({ length: 15 }, (_, index) =>
            this.add
              .circle(
                360 + ((index * 179) % 900),
                220 + ((index * 97) % 570),
                index % 3 === 0 ? 2 : 1,
                0xf6d899,
                0.25,
              )
              .setDepth(3),
          );
          this.sys.game.events.on(
            Phaser.Core.Events.POST_RENDER,
            this.positionPins,
            this,
          );
          this.sys.game.canvas.setAttribute(
            "aria-label",
            "Foundry interactive district",
          );
          this.sys.game.canvas.setAttribute("role", "img");
          this.syncDrawing();
        }
        fitCamera() {
          const camera = this.cameras.main;
          this.fitZoom =
            Math.min(this.scale.width / 1600, this.scale.height / 1000) *
            (this.scale.width < 600 ? 1.9 : 1.32);
          camera.setZoom(this.fitZoom * this.relativeZoom);
          camera.centerOn(800, 500);
        }
        changeZoom(delta) {
          this.relativeZoom = Phaser.Math.Clamp(
            Math.round((this.relativeZoom + delta) * 100) / 100,
            0.65,
            1.6,
          );
          this.cameras.main.setZoom(this.fitZoom * this.relativeZoom);
          setZoom(this.relativeZoom);
        }
        resetCamera() {
          this.relativeZoom = 1;
          this.fitCamera();
          setZoom(1);
        }
        async syncDrawing() {
          const svg = svgSource.current?.querySelector("svg");
          if (!svg) return;
          const token = ++this.drawingVersion,
            clone = svg.cloneNode(true);
          clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
          clone.setAttribute("width", "1600");
          clone.setAttribute("height", "1000");
          const serialized = new XMLSerializer().serializeToString(clone),
            image = new Image();
          try {
            await new Promise((resolve, reject) => {
              image.onload = resolve;
              image.onerror = reject;
              image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
            });
          } catch {
            if (!disposed) setEngineError(true);
            return;
          }
          if (disposed || token !== this.drawingVersion || !this.sys.isActive())
            return;
          const key = `district-art-${token}`;
          this.textures.addImage(key, image);
          if (this.district) {
            const previous = this.district.texture.key;
            this.district.setTexture(key);
            this.textures.remove(previous);
          } else {
            this.district = this.add.image(800, 500, key).setDepth(0);
          }
          this.positionPins();
          setReady(true);
          if (!live.current.active) this.sys.game.loop.sleep();
        }
        positionPins() {
          if (disposed) return;
          const camera = this.cameras.main,
            view = camera.worldView;
          const signature = `${view.x}:${view.y}:${camera.zoom}`;
          if (this.lastCamera === signature) return;
          this.lastCamera = signature;
          locations.forEach((location) => {
            const element = pinRefs.current[location.id];
            if (!element) return;
            element.style.left = `${(location.x - view.x) * camera.zoom}px`;
            element.style.top = `${(location.y - view.y) * camera.zoom}px`;
          });
          const hq = pinRefs.current.hq;
          if (hq) {
            hq.style.left = `${(600 - view.x) * camera.zoom}px`;
            hq.style.top = `${(780 - view.y) * camera.zoom}px`;
          }
        }
        celebrate() {
          const location =
            locations.find((item) => item.id === live.current.selected) ||
            locations[0];
          for (let index = 0; index < 10; index++) {
            const sparkle = this.add
              .circle(location.x, location.y - 35, 2, 0xf8d391, 0.9)
              .setDepth(4);
            this.tweens.add({
              targets: sparkle,
              x: location.x + Math.cos(index * 0.628) * 75,
              y: location.y - 50 + Math.sin(index * 0.628) * 45,
              alpha: 0,
              duration: 900 + index * 35,
              onComplete: () => sparkle.destroy(),
            });
          }
        }
        update(time) {
          this.input.enabled = live.current.active;
          const location = locations.find(
            (item) => item.id === (this.hoverLocation || live.current.selected),
          );
          if (location)
            this.selectionRing.setPosition(location.x, location.y + 23);
          const still = window.matchMedia(
            "(prefers-reduced-motion:reduce)",
          ).matches;
          this.motes.forEach((mote, index) => {
            mote.setAlpha(
              live.current.phase === "night"
                ? 0.1 + Math.sin(time * 0.001 + index) * 0.1
                : 0.08,
            );
            if (!still)
              mote.y =
                220 +
                ((index * 97) % 570) +
                Math.sin(time * 0.0003 + index) * 16;
          });
        }
      }
      const scene = new District();
      engine = new Phaser.Game({
        type: Phaser.AUTO,
        parent: canvasHost.current,
        width: canvasHost.current.clientWidth,
        height: canvasHost.current.clientHeight,
        transparent: true,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        audio: { noAudio: true },
        banner: false,
        fps: { target: 30 },
        scene,
        render: { powerPreference: "low-power", roundPixels: false },
      });
      observer = new ResizeObserver((entries) => {
        if (disposed || !sceneRef.current) return;
        const { width, height } = entries[0].contentRect;
        if (width > 0 && height > 0) {
          engine.scale.resize(width, height);
          sceneRef.current.fitCamera();
        }
      });
      observer.observe(canvasHost.current);
    })().catch((error) => {
      if (!disposed) {
        setEngineError(true);
        console.error("The district renderer could not start", error);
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
  useEffect(() => {
    sceneRef.current?.syncDrawing();
  }, [phase, selected, game.week, game.quality, game.launched]);
  useEffect(() => {
    if (game.log.length) sceneRef.current?.celebrate();
  }, [game.log.length]);
  return (
    <section
      className={`world-arena phaser-arena ${ready ? "engine-ready" : ""}`}
      aria-label="Entrepreneurship game world"
      data-engine="phaser"
      data-engine-ready={ready}
    >
      <div className="world-grid" aria-hidden="true" />
      <div className="phaser-host" ref={canvasHost} />
      {createPortal(
        <WorldScene
          phase={phase}
          selected={selectedArtwork}
          week={game.week}
          quality={game.quality}
          launched={game.launched}
        />,
        svgSource.current,
      )}
      {engineError && (
        <div
          className="world-vector-source renderer-fallback"
          aria-hidden="true"
        >
          <WorldScene
            phase={phase}
            selected={selectedArtwork}
            week={game.week}
            quality={game.quality}
            launched={game.launched}
          />
        </div>
      )}
      {!ready && !engineError && (
        <div className="world-loading" role="status">
          <span />
          Shaping your corner of the world…
        </div>
      )}
      <div className="phaser-world-pins">
        {locations.map((location) => {
          const Pin = location.icon;
          return (
            <button
              key={location.id}
              ref={(element) => {
                pinRefs.current[location.id] = element;
              }}
              className={`world-pin world-pin-${location.id} ${selected === location.id ? "is-selected" : ""}`}
              aria-label={`Visit ${location.name}`}
              aria-pressed={selected === location.id}
              onClick={() => onSelect(location.id)}
              style={!ready ? { visibility: "hidden" } : undefined}
            >
              <span className="world-pin-marker">
                <Pin size={18} strokeWidth={1.6} />
              </span>
              <span className="world-pin-label">
                <span>{location.marker}</span>
                {location.name}
                <i />
              </span>
            </button>
          );
        })}
        <div
          className={`hq-marker ${game.launched ? "is-open" : ""}`}
          ref={(element) => {
            pinRefs.current.hq = element;
          }}
          style={!ready ? { visibility: "hidden" } : undefined}
        >
          <Building2 size={13} />
          <span>{game.name}</span>
          <i />
          {game.launched ? "OPEN FOR BUSINESS" : "A VENTURE IN THE MAKING"}
        </div>
      </div>
      <div className="camera-controls">
        <span>
          <MousePointer2 size={12} /> DRAG TO EXPLORE
        </span>
        <div>
          <button
            aria-label="Zoom out"
            disabled={zoom <= 0.65}
            onClick={() => sceneRef.current?.changeZoom(-0.1)}
          >
            <Minus size={16} />
          </button>
          <output aria-label="Camera zoom">{Math.round(zoom * 100)}%</output>
          <button
            aria-label="Zoom in"
            disabled={zoom >= 1.6}
            onClick={() => sceneRef.current?.changeZoom(0.1)}
          >
            <Plus size={16} />
          </button>
          <button
            aria-label="Reset camera"
            onClick={() => sceneRef.current?.resetCamera()}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
      <div className="world-compass" aria-hidden="true">
        <span>N</span>
        <svg width="38" height="38" viewBox="0 0 38 38">
          <path
            d="M19 2 23 15 36 19 23 23 19 36 15 23 2 19 15 15Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path d="m19 6 3 10-3 3-3-3Z" fill="currentColor" />
        </svg>
      </div>
    </section>
  );
}
