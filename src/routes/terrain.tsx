import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Grid, Html } from "@react-three/drei";
import { useMemo, useRef, useState, useEffect } from "react";
import * as THREE from "three";
import {
  buildGrid,
  TerrainMode,
  deepestPoint,
  estimateVolume,
  crossSection,
  defaultTerrainConfig,
} from "@/lib/terrain";
import { Mountain, Layers, Eye, Maximize2, Crosshair, ArrowDownToLine, Info } from "lucide-react";

export const Route = createFileRoute("/terrain")({
  component: TerrainRoute,
});

const TILE_SIZE = 620; // 620m x 620m area
const GEOM_SIZE = 128; // Grid resolution

function TerrainMesh({
  mode,
  visualMode,
  onHover,
}: {
  mode: TerrainMode;
  visualMode: "solid" | "depth" | "wireframe";
  onHover: (data: any) => void;
}) {
  const grid = useMemo(() => buildGrid(GEOM_SIZE, mode), [mode]);

  const { geometry, depthColors } = useMemo(() => {
    const geom = new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE, grid.size - 1, grid.size - 1);
    const pos = geom.getAttribute("position") as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const z = grid.elevation[i]!;
      pos.setZ(i, z);

      const d = grid.depth[i]!;
      // Depth color ramp: 0 = light grey, max = deep red
      const t = Math.min(1, Math.max(0, d / grid.maxDepth));
      const color = new THREE.Color();
      if (t > 0) {
        color.lerpColors(new THREE.Color(0xcccccc), new THREE.Color(0xd946ef), t); // Fuchsia-ish for depth
      } else {
        color.setHex(0xaaaaaa); // Base terrain
      }
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return { geometry: geom, depthColors: colors };
  }, [grid]);

  return (
    <mesh
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      onPointerMove={(e) => {
        if (e.intersections.length > 0) {
          const pt = e.intersections[0]!.point;
          // Map world back to normalised -1..1
          const nx = pt.x / (TILE_SIZE / 2);
          const ny = -pt.z / (TILE_SIZE / 2);
          // Find closest vertex in grid
          const col = Math.round(((nx + 1) / 2) * (grid.size - 1));
          const row = Math.round(((-ny + 1) / 2) * (grid.size - 1)); // -ny because pt.z is inverted compared to y

          let elev = pt.y;
          let depth = 0;
          if (row >= 0 && row < grid.size && col >= 0 && col < grid.size) {
            const idx = row * grid.size + col;
            depth = grid.depth[idx]!;
          }

          onHover({ x: pt.x, z: pt.z, elevation: elev, depth });
        }
      }}
      onPointerOut={() => onHover(null)}
    >
      <meshStandardMaterial
        vertexColors={visualMode === "depth"}
        wireframe={visualMode === "wireframe"}
        color={visualMode === "solid" ? 0x888888 : 0xffffff}
        roughness={0.8}
        metalness={0.1}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function SceneControls({
  cameraPreset,
  flyToBottom,
}: {
  cameraPreset: string;
  flyToBottom: boolean;
}) {
  const controlsRef = useRef<any>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (!controlsRef.current) return;
    const c = controlsRef.current;

    // Default target
    let target = new THREE.Vector3(0, 750, 0);

    if (flyToBottom) {
      const best = deepestPoint();
      target.set(best.x * (TILE_SIZE / 2), 700, -best.y * (TILE_SIZE / 2));
      camera.position.set(best.x * (TILE_SIZE / 2) + 50, 750, -best.y * (TILE_SIZE / 2) + 50);
      c.target.copy(target);
      c.update();
      return;
    }

    switch (cameraPreset) {
      case "TOP":
        camera.position.set(0, 1500, 0);
        c.target.set(0, 750, 0);
        break;
      case "FRONT":
        camera.position.set(0, 800, 400);
        c.target.set(0, 750, 0);
        break;
      case "SIDE":
        camera.position.set(400, 800, 0);
        c.target.set(0, 750, 0);
        break;
      case "BOTTOM": // looking up from underneath
        camera.position.set(0, 500, 0);
        c.target.set(0, 750, 0);
        break;
      case "RESET":
      default:
        camera.position.set(-300, 1000, 300);
        c.target.set(0, 750, 0);
        break;
    }
    c.update();
  }, [cameraPreset, flyToBottom, camera]);

  return <OrbitControls ref={controlsRef} makeDefault maxPolarAngle={Math.PI / 2 + 0.2} />;
}

export function TerrainRoute() {
  const [mode, setMode] = useState<TerrainMode>("observed");
  const [visualMode, setVisualMode] = useState<"solid" | "depth" | "wireframe">("depth");
  const [cameraPreset, setCameraPreset] = useState("RESET");
  const [flyToBottom, setFlyToBottom] = useState(false);
  const [splitScreen, setSplitScreen] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<any>(null);

  const [showVolume, setShowVolume] = useState(false);
  const volumeData = useMemo(() => estimateVolume(), []);

  return (
    <AppShell
      title="Terrain Analysis"
      subtitle="Interactive 3D elevation model of the lease area."
      actions={
        <div className="flex gap-2">
          <button
            onClick={() => setSplitScreen((s) => !s)}
            className="rounded-sm border border-border bg-card/70 px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-muted-foreground hover:bg-accent"
          >
            {splitScreen ? "Exit Split Screen" : "Compare Modes"}
          </button>
          <button
            onClick={() => setShowVolume((s) => !s)}
            className="rounded-sm bg-primary px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-primary-foreground hover:bg-primary/90"
          >
            Volume Estimate
          </button>
        </div>
      }
    >
      {showVolume && (
        <div className="mb-4 rounded-md border border-primary/20 bg-primary/5 p-4 text-sm">
          <div className="flex items-center gap-2 font-semibold text-primary">
            <Info className="h-4 w-4" /> Volume Estimation Explainer
          </div>
          <p className="mt-1 text-muted-foreground">
            The volume is estimated by integrating the excavation depth across all grid cells where
            depth &gt; 0.2m.
          </p>
          <div className="mt-3 flex gap-6 font-mono text-xs">
            <div>
              <span className="text-muted-foreground">Estimated Volume:</span>{" "}
              <span className="font-bold text-foreground">
                {volumeData.volumeM3.toLocaleString(undefined, { maximumFractionDigits: 0 })} m³
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Affected Area:</span>{" "}
              <span className="font-bold text-foreground">
                {volumeData.affectedHa.toFixed(1)} ha
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Mean Depth:</span>{" "}
              <span className="font-bold text-foreground">
                {volumeData.meanDepthM.toFixed(1)} m
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row">
        {/* Controls Sidebar */}
        <div className="flex w-full shrink-0 flex-col gap-4 lg:w-64">
          <div className="rounded-md border border-border bg-card p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-3">
              Terrain Mode
            </h3>
            <div className="flex flex-col gap-2">
              {(["observed", "reconstructed", "difference"] as TerrainMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`rounded border px-3 py-2 text-left font-mono text-xs uppercase ${
                    mode === m
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-border bg-card p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-3">
              Visual Style
            </h3>
            <div className="flex flex-col gap-2">
              {(["solid", "depth", "wireframe"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setVisualMode(v)}
                  className={`rounded border px-3 py-2 text-left font-mono text-xs uppercase ${
                    visualMode === v
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-border bg-card p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-3">
              Camera Presets
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {["TOP", "FRONT", "SIDE", "BOTTOM", "RESET"].map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setCameraPreset(p);
                    setFlyToBottom(false);
                  }}
                  className={`rounded border border-border px-2 py-1.5 font-mono text-[0.65rem] text-muted-foreground hover:bg-accent hover:text-foreground ${
                    p === "RESET" ? "col-span-2" : ""
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setFlyToBottom(true)}
                className="col-span-2 mt-1 flex items-center justify-center gap-2 rounded border border-verify/50 bg-verify/10 px-2 py-1.5 font-mono text-[0.65rem] text-verify hover:bg-verify/20"
              >
                <ArrowDownToLine className="h-3 w-3" /> Inspect Pit Bottom
              </button>
            </div>
          </div>

          {hoverInfo && (
            <div className="rounded-md border border-border bg-card p-4 font-mono text-xs">
              <p className="text-muted-foreground mb-1 uppercase tracking-wider">Cursor Data</p>
              <div className="flex justify-between">
                <span>Elev:</span>
                <span className="text-foreground">{hoverInfo.elevation.toFixed(1)} m</span>
              </div>
              <div className="flex justify-between">
                <span>Depth:</span>
                <span className={hoverInfo.depth > 0.5 ? "text-critical" : "text-foreground"}>
                  {hoverInfo.depth.toFixed(1)} m
                </span>
              </div>
              <div className="flex justify-between">
                <span>E/N:</span>
                <span className="text-muted-foreground">
                  {Math.round(hoverInfo.x)}, {Math.round(hoverInfo.z)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 3D Viewport */}
        <div
          className={`relative flex h-[600px] min-h-[600px] flex-1 overflow-hidden rounded-lg border border-border bg-black/5 ${splitScreen ? "gap-2" : ""}`}
        >
          <div className="relative flex-1">
            <Canvas camera={{ position: [-300, 1000, 300], fov: 45 }}>
              <ambientLight intensity={0.4} />
              <directionalLight position={[1000, 2000, 1000]} intensity={1.5} castShadow />
              <hemisphereLight args={["#f5efe6", "#3a2e24", 0.6]} />
              <SceneControls cameraPreset={cameraPreset} flyToBottom={flyToBottom} />
              <TerrainMesh mode={mode} visualMode={visualMode} onHover={setHoverInfo} />
              <Grid
                infiniteGrid
                fadeDistance={2000}
                sectionColor="#666"
                cellColor="#333"
                position={[0, 700, 0]}
              />
            </Canvas>
            {splitScreen && (
              <div className="absolute top-4 left-4 rounded bg-background/80 px-2 py-1 font-mono text-xs uppercase backdrop-blur">
                {mode}
              </div>
            )}
          </div>

          {splitScreen && (
            <div className="relative flex-1 border-l border-border">
              <Canvas camera={{ position: [-300, 1000, 300], fov: 45 }}>
                <ambientLight intensity={0.4} />
                <directionalLight position={[1000, 2000, 1000]} intensity={1.5} />
                <hemisphereLight args={["#f5efe6", "#3a2e24", 0.6]} />
                <SceneControls cameraPreset={cameraPreset} flyToBottom={flyToBottom} />
                <TerrainMesh mode="reconstructed" visualMode={visualMode} onHover={() => {}} />
                <Grid
                  infiniteGrid
                  fadeDistance={2000}
                  sectionColor="#666"
                  cellColor="#333"
                  position={[0, 700, 0]}
                />
              </Canvas>
              <div className="absolute top-4 left-4 rounded bg-background/80 px-2 py-1 font-mono text-xs uppercase backdrop-blur">
                reconstructed
              </div>
            </div>
          )}

          {visualMode === "depth" && (
            <div className="absolute bottom-4 right-4 rounded-md border border-border bg-background/90 p-3 backdrop-blur font-mono text-xs">
              <p className="mb-2 text-center text-[0.65rem] uppercase text-muted-foreground">
                Depth Scale
              </p>
              <div className="flex h-32 flex-col items-center justify-between">
                <span>{defaultTerrainConfig.maxDepthM.toFixed(0)}m</span>
                <div className="h-full w-4 rounded-sm bg-gradient-to-b from-[#d946ef] to-[#cccccc]" />
                <span>0m</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
