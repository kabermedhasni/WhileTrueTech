// Draggable 3D globe with real country outlines (Natural Earth via world-atlas).
import * as THREE from "three";
import world from "world-atlas/countries-110m.json";
import { countryAt, HOME, km, toCountries, type LonLat } from "./geo";

export type Picked = { name?: string; km: number };
export type GlobeHandle = {
  turn(x: number, y: number): void;
  zoom(step: number): void;
  home(): void;
  setVisible(visible: boolean): void;
  recolor(): void;
  dispose(): void;
};
type Options = { label: HTMLElement; still: boolean; onHover(name?: string): void; onPick(picked: Picked): void };

const RAD = Math.PI / 180;
const accent = () => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#3fd787";
// Same mapping as THREE.SphereGeometry's texture coordinates.
const toVector = ([lon, lat]: LonLat, radius = 1) => {
  const phi = (lon + 180) * RAD;
  const theta = (90 - lat) * RAD;
  return new THREE.Vector3(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta)).multiplyScalar(radius);
};
const toLonLat = (v: THREE.Vector3): LonLat => {
  const n = v.clone().normalize();
  const lon = Math.atan2(n.z, -n.x) / RAD - 180;
  return [((lon + 540) % 360) - 180, Math.asin(n.y) / RAD];
};

export async function createGlobe(canvas: HTMLCanvasElement, { label, still, onHover, onPick }: Options): Promise<GlobeHandle> {
  const countries = toCountries(world);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  // The map is painted once onto a flat texture, then wrapped round the sphere.
  const map = document.createElement("canvas");
  map.width = 2048;
  map.height = 1024;
  // With `paced`, the drawing yields every few milliseconds so scrolling stays smooth.
  const paint = async (paced: boolean) => {
    let slice = performance.now();
    const ctx = map.getContext("2d")!;
    const x = (lon: number) => ((lon + 180) / 360) * map.width;
    const y = (lat: number) => ((90 - lat) / 180) * map.height;
    ctx.fillStyle = "#0b2230";
    ctx.fillRect(0, 0, map.width, map.height);
    ctx.strokeStyle = "rgb(255 255 255 / 0.07)";
    ctx.lineWidth = 2;
    for (let lon = -180; lon <= 180; lon += 20) ctx.strokeRect(x(lon), 0, 0, map.height);
    for (let lat = -80; lat <= 80; lat += 20) ctx.strokeRect(0, y(lat), map.width, 0);
    ctx.lineJoin = "round";
    for (const country of countries) {
      if (paced && performance.now() - slice > 6) {
        await new Promise((next) => setTimeout(next));
        slice = performance.now();
      }
      const ours = country.name === "Mauritania";
      for (const rings of country.polygons) {
        for (const shift of [-360, 0, 360]) {
          ctx.beginPath();
          for (const ring of rings) {
            ring.forEach(([lon, lat], i) => ctx[i ? "lineTo" : "moveTo"](x(lon + shift), y(lat)));
            ctx.closePath();
          }
          ctx.fillStyle = ours ? "#f4c35b" : "#2e7d57";
          ctx.fill("evenodd");
          ctx.strokeStyle = ours ? "#fff1cc" : accent();
          ctx.lineWidth = ours ? 3 : 1.6;
          ctx.stroke();
        }
      }
    }
  };
  await paint(true);
  const texture = new THREE.CanvasTexture(map);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30);
  let distance = 4.6;
  scene.add(new THREE.AmbientLight(0xffffff, 2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-2, 1.5, 3);
  scene.add(sun);

  const tilt = new THREE.Group();
  const spin = new THREE.Group();
  tilt.add(spin);
  scene.add(tilt);
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), new THREE.MeshLambertMaterial({ map: texture }));
  spin.add(earth);

  const air = new THREE.ShaderMaterial({
    uniforms: { tint: { value: new THREE.Color(accent()) } },
    vertexShader: "varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform vec3 tint; varying vec3 n; void main(){ float a = pow(max(0.0, 0.68 - dot(n, vec3(0.0,0.0,1.0))), 3.0); gl_FragColor = vec4(tint, 1.0) * a; }",
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.13, 64, 48), air));

  // Our pin.
  const gold = new THREE.MeshBasicMaterial({ color: 0xffd57a });
  const pin = new THREE.Group();
  pin.position.copy(toVector(HOME));
  pin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), toVector(HOME));
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), gold);
  stem.position.y = 0.08;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.032, 20, 16), gold);
  ball.position.y = 0.17;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.042, 40), new THREE.MeshBasicMaterial({ color: 0xffd57a, transparent: true, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.008;
  pin.add(stem, ball, ring);
  spin.add(pin);

  // The line drawn from us to wherever the visitor taps.
  const arcMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const arc = new THREE.Mesh(new THREE.BufferGeometry(), arcMaterial);
  const target = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), arcMaterial);
  target.visible = false;
  spin.add(arc, target);
  let drawn = 1;
  const drawArc = (to: LonLat) => {
    const a = toVector(HOME);
    const b = toVector(to);
    const lift = 0.04 + a.angleTo(b) * 0.14;
    const whole = new THREE.Quaternion().setFromUnitVectors(a, b);
    const points = Array.from({ length: 65 }, (_, i) => {
      const t = i / 64;
      const turn = new THREE.Quaternion().slerp(whole, t);
      return a.clone().applyQuaternion(turn).multiplyScalar(1.008 + Math.sin(Math.PI * t) * lift);
    });
    arc.geometry.dispose();
    arc.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 96, 0.009, 6);
    target.position.copy(toVector(to, 1.008));
    target.visible = true;
    drawn = still ? 1 : 0;
  };

  const homeSpin = Math.PI / 2 - (HOME[0] + 180) * RAD;
  const homeTilt = HOME[1] * RAD;
  spin.rotation.y = homeSpin;
  tilt.rotation.x = homeTilt;

  let frame = 0;
  let visible = false;
  let drag: { x: number; y: number; travelled: number } | null = null;
  let speed = 0;
  let touched = 0;
  let returning = false;
  const clampTilt = (value: number) => Math.max(-1.25, Math.min(1.25, value));
  const spot = new THREE.Vector3();

  const render = () => {
    const now = performance.now();
    // The nearest full turn that shows home.
    const goal = homeSpin + Math.round((spin.rotation.y - homeSpin) / (Math.PI * 2)) * Math.PI * 2;
    if (!drag) {
      spin.rotation.y += speed;
      speed *= 0.93;
      if (returning) {
        spin.rotation.y += (goal - spin.rotation.y) * 0.09;
        tilt.rotation.x += (homeTilt - tilt.rotation.x) * 0.09;
        returning = Math.abs(goal - spin.rotation.y) > 0.002;
      } else if (!still && now - touched > 8000) {
        // drift gently around home while nobody is playing with it
        spin.rotation.y += (goal + Math.sin(now / 5200) * 0.7 - spin.rotation.y) * 0.008;
        tilt.rotation.x += (homeTilt - tilt.rotation.x) * 0.008;
      }
    }
    const beat = still ? 0 : (now / 1600) % 1;
    ring.scale.setScalar(1 + beat * 2.2);
    ring.material.opacity = 1 - beat;
    if (drawn < 1) drawn = Math.min(1, drawn + 0.025);
    arc.geometry.setDrawRange(0, Math.floor(((arc.geometry.index?.count ?? 0) * drawn) / 36) * 36);

    camera.position.z += (distance - camera.position.z) * (still ? 1 : 0.12);
    renderer.render(scene, camera);

    ball.getWorldPosition(spot);
    const facing = spot.z > 0.3;
    spot.project(camera);
    label.style.opacity = facing ? "1" : "0";
    label.style.translate = `${((spot.x + 1) / 2) * canvas.clientWidth}px ${((1 - spot.y) / 2) * canvas.clientHeight}px`;
  };
  const loop = () => {
    render();
    if (visible) frame = requestAnimationFrame(loop);
  };

  const sizes = new ResizeObserver(() => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = distance;
    camera.updateProjectionMatrix();
    render();
  });
  sizes.observe(canvas);

  const ray = new THREE.Raycaster();
  const under = (e: PointerEvent): LonLat | undefined => {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), camera);
    const hit = ray.intersectObject(earth)[0];
    return hit && toLonLat(spin.worldToLocal(hit.point.clone()));
  };
  const down = (e: PointerEvent) => {
    drag = { x: e.clientX, y: e.clientY, travelled: 0 };
    speed = 0;
    returning = false;
    touched = performance.now();
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!drag) {
      const at = under(e);
      onHover(at && countryAt(countries, ...at));
      return;
    }
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    const rate = (0.0022 * distance) / 1.8;
    spin.rotation.y += dx * rate;
    tilt.rotation.x = clampTilt(tilt.rotation.x + dy * rate);
    speed = Math.max(-0.05, Math.min(0.05, dx * rate));
    drag = { x: e.clientX, y: e.clientY, travelled: drag.travelled + Math.abs(dx) + Math.abs(dy) };
    touched = performance.now();
  };
  const up = (e: PointerEvent) => {
    if (drag && drag.travelled < 8 && e.type === "pointerup") {
      const at = under(e);
      if (at) {
        onPick({ name: countryAt(countries, ...at), km: km(HOME, at) });
        drawArc(at);
      }
    }
    drag = null;
  };
  const leave = () => onHover(undefined);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", leave);

  renderer.initTexture(texture);
  await renderer.compileAsync(scene, camera);

  return {
    turn(x, y) {
      spin.rotation.y += x;
      tilt.rotation.x = clampTilt(tilt.rotation.x + y);
      touched = performance.now();
      returning = false;
    },
    zoom(step) {
      distance = Math.max(2.7, Math.min(5.4, distance + step));
      touched = performance.now();
    },
    home() {
      returning = true;
      speed = 0;
      distance = 4.6;
    },
    setVisible(next) {
      if (next === visible) return;
      visible = next;
      cancelAnimationFrame(frame);
      if (visible) loop();
    },
    recolor() {
      paint(false);
      texture.needsUpdate = true;
      air.uniforms.tint.value.set(accent());
      render();
    },
    dispose() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      scene.traverse((item) => {
        if (!(item instanceof THREE.Mesh)) return;
        item.geometry.dispose();
        (item.material as THREE.Material).dispose();
      });
      texture.dispose();
      renderer.dispose();
    },
  };
}
