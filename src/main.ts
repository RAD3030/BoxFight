import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

document.getElementById('app')?.replaceChildren();

// ==========================================
// 1. WEB AUDIO SYNTHESIZER (NO EXTERNAL FILES)
// ==========================================
const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

function playSound(type: 'blaster' | 'shotgun' | 'ar' | 'sniper' | 'build' | 'hit') {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  if (type === 'blaster') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(750, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.12);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
    osc.start(now);
    osc.stop(now + 0.12);
  } else if (type === 'shotgun') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.22);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.22);
  } else if (type === 'ar') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    osc.start(now);
    osc.stop(now + 0.08);
  } else if (type === 'sniper') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.35);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
    osc.start(now);
    osc.stop(now + 0.35);
  } else if (type === 'build') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.1);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'hit') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(1800, now + 0.05);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

// ==========================================
// 2. SCENE, SKY & STYLIZED LIGHTING
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x6bb5ff);
scene.fog = new THREE.FogExp2(0x9ecaff, 0.012);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.style.fontFamily = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0x88aaff, 0.95));
const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.6);
sunLight.position.set(25, 50, 25);
sunLight.castShadow = true;
scene.add(sunLight);

// ==========================================
// 3. ARENA, LOBBY PEDESTAL & CLIFFS
// ==========================================
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(120, 120),
  new THREE.MeshToonMaterial({ color: 0x3b4d7a })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const gridHelper = new THREE.GridHelper(120, 30, 0x00ffff, 0x4f669e); // 4x4m grid cells
gridHelper.position.y = 0.01;
scene.add(gridHelper);

// Glowing Lobby Pedestal
const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(2.2, 2.5, 0.25, 32),
  new THREE.MeshToonMaterial({ color: 0x00e5ff, emissive: 0x0066aa })
);
pedestal.position.y = 0.12;
scene.add(pedestal);

// Stylized Low-Poly Canyon Cliffs around Arena
const cliffMat = new THREE.MeshToonMaterial({ color: 0x7b68ee });
for (let i = 0; i < 16; i++) {
  const angle = (i / 16) * Math.PI * 2;
  const dist = 58 + Math.random() * 8;
  const height = 14 + Math.random() * 18;
  const cliff = new THREE.Mesh(new THREE.ConeGeometry(10 + Math.random() * 6, height, 6), cliffMat);
  cliff.position.set(Math.cos(angle) * dist, height / 2 - 1, Math.sin(angle) * dist);
  scene.add(cliff);
}

// ==========================================
// 4. 3D GLB CHARACTER SKINS & ANIMATIONS
// ==========================================
interface SkinOption {
  name: string;
  file: string;
}

const SKINS: SkinOption[] = [
  { name: 'Sci-Fi Specialist', file: 'Sci Fi Character.glb' },
  { name: 'Tactical Soldier', file: 'Soldier.glb' },
  { name: 'Cyber Punk', file: 'Punk.glb' },
  { name: 'Shadow Witch', file: 'Witch.glb' },
  { name: 'Sky Adventurer', file: 'Adventurer.glb' },
  { name: 'Royal Knight', file: 'Medieval.glb' },
  { name: 'Executive Agent', file: 'Suit.glb' },
  { name: 'Arena Builder', file: 'Worker.glb' },
  { name: 'Classic Striker', file: 'Animated Woman.glb' },
];

let selectedSkinIndex = 0;
const gltfLoader = new GLTFLoader();

interface CharacterRig {
  group: THREE.Group;
  modelContainer: THREE.Group;
  gunMesh: THREE.Mesh;
  mixer: THREE.AnimationMixer | null;
  idleAction: THREE.AnimationAction | null;
  runAction: THREE.AnimationAction | null;
  currentState: 'idle' | 'run';
  hp: number;
}

function createCharacterRig(): CharacterRig {
  const group = new THREE.Group();
  const modelContainer = new THREE.Group();
  group.add(modelContainer);

  // Sci-Fi Weapon attached at hip/hand height
  const gunMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.2, 0.65),
    new THREE.MeshToonMaterial({ color: 0xffd700 })
  );
  gunMesh.position.set(0.38, 1.15, -0.45);
  group.add(gunMesh);

  scene.add(group);
  return {
    group,
    modelContainer,
    gunMesh,
    mixer: null,
    idleAction: null,
    runAction: null,
    currentState: 'idle',
    hp: 100,
  };
}

function loadSkinIntoRig(rig: CharacterRig, filename: string) {
  const url = `/skins/${encodeURIComponent(filename)}`;
  gltfLoader.load(
    url,
    (gltf) => {
      // Clear previous skin
      while (rig.modelContainer.children.length > 0) {
        rig.modelContainer.remove(rig.modelContainer.children[0]);
      }

      const model = gltf.scene;

      // Normalize height to ~2.1 meters and face -Z (forward in Three.js)
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const scale = size.y > 0 ? 2.1 / size.y : 1;
      model.scale.setScalar(scale);

      const scaledBox = new THREE.Box3().setFromObject(model);
      model.position.y = -scaledBox.min.y;
      model.rotation.y = Math.PI; // Turn Quaternius +Z forward models to face -Z

      model.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      rig.modelContainer.add(model);

      // Setup skeletal animations if available
      if (gltf.animations && gltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(model);
        const idleClip =
          gltf.animations.find((a) => /idle/i.test(a.name)) || gltf.animations[0];
        const runClip =
          gltf.animations.find((a) => /run|walk/i.test(a.name)) || idleClip;

        rig.mixer = mixer;
        rig.idleAction = mixer.clipAction(idleClip);
        rig.runAction = mixer.clipAction(runClip);
        rig.currentState = 'idle';
        rig.idleAction.play();
      } else {
        rig.mixer = null;
        rig.idleAction = null;
        rig.runAction = null;
      }
    },
    undefined,
    (err) => {
      console.error('Failed to load skin:', url, err);
    }
  );
}

function setCharacterAnimState(rig: CharacterRig, state: 'idle' | 'run') {
  if (!rig.mixer || !rig.idleAction || !rig.runAction || rig.currentState === state) return;
  rig.currentState = state;
  if (state === 'run') {
    rig.idleAction.fadeOut(0.15);
    rig.runAction.reset().fadeIn(0.15).play();
  } else {
    rig.runAction.fadeOut(0.15);
    rig.idleAction.reset().fadeIn(0.15).play();
  }
}

const player = createCharacterRig();
const bot = createCharacterRig();
bot.group.visible = false;

// Load initial skins
loadSkinIntoRig(player, SKINS[selectedSkinIndex].file);
loadSkinIntoRig(bot, SKINS[1].file);

// ==========================================
// 5. BOXFIGHT 3D LOBBY, LOCKER & HUD OVERLAY
// ==========================================
const ui = document.createElement('div');
ui.innerHTML = `
  <div id="lobby" style="position:fixed;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:28px;box-sizing:border-box;color:#fff;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <div style="background:rgba(15,23,42,0.85);color:#fff;padding:12px 24px;border-radius:12px;border-left:5px solid #00e5ff;font-weight:900;font-size:26px;letter-spacing:1px;">
        BOXFIGHT <span style="color:#00e5ff;font-size:15px;">3D</span>
      </div>
      <div style="background:rgba(15,23,42,0.85);color:#ffd700;padding:10px 20px;border-radius:12px;font-weight:bold;">
        MODE: 1v1 SOLO VS CPU
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:flex-end;">
      <!-- LOBBY SKIN LOCKER -->
      <div style="pointer-events:auto;background:rgba(15,23,42,0.88);padding:16px 20px;border-radius:14px;border:1px solid #38bdf8;color:#fff;min-width:260px;">
        <div style="font-size:12px;letter-spacing:1px;color:#7dd3fc;font-weight:800;">LOCKER // OUTFIT</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;margin:12px 0;">
          <button id="prevSkinBtn" type="button" aria-label="Previous outfit" style="pointer-events:auto;cursor:pointer;">◀</button>
          <strong id="skinNameLabel">${SKINS[0].name}</strong>
          <button id="nextSkinBtn" type="button" aria-label="Next outfit" style="pointer-events:auto;cursor:pointer;">▶</button>
        </div>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:12px;">SOLO (VS CPU)</div>
        <button id="playBtn" type="button" style="pointer-events:auto;cursor:pointer;width:100%;padding:12px;border:0;border-radius:8px;background:#00e5ff;color:#082f49;font-weight:900;font-size:16px;">PLAY!</button>
      </div>
      <div style="pointer-events:none;background:rgba(15,23,42,0.78);padding:12px 16px;border-radius:10px;font-size:13px;line-height:1.6;color:#e2e8f0;">
        WASD MOVE &nbsp; SPACE JUMP<br />
        CLICK TO PLAY
      </div>
    </div>
  </div>
  <div id="hud" style="display:none;position:fixed;inset:0;pointer-events:none;color:#fff;">
    <div style="position:absolute;top:24px;left:50%;transform:translateX(-50%);display:flex;gap:18px;background:rgba(15,23,42,0.88);padding:12px 20px;border-radius:12px;font-weight:900;">
      <span>YOU: <span id="playerHp">100</span> HP</span>
      <span style="color:#fb7185;">CPU: <span id="botHp">100</span> HP</span>
    </div>
    <div style="position:absolute;bottom:24px;left:50%;transform:translateX(-50%);display:flex;gap:8px;">
      <div id="slot1" style="background:#00e5ff;color:#111;padding:10px 12px;border-radius:8px;font-weight:800;">[1] BLASTER</div>
      <div id="slot2" style="background:rgba(15,23,42,0.85);padding:10px 12px;border-radius:8px;font-weight:800;">[2] SHOTGUN</div>
      <div id="slot3" style="background:rgba(15,23,42,0.85);padding:10px 12px;border-radius:8px;font-weight:800;">[3] ASSAULT RIFLE</div>
      <div id="slot4" style="background:rgba(15,23,42,0.85);padding:10px 12px;border-radius:8px;font-weight:800;">[4] SNIPER</div>
      <div id="slotQ" style="background:rgba(15,23,42,0.85);padding:10px 12px;border-radius:8px;font-weight:800;">[Q] WALL</div>
      <div id="slotC" style="background:rgba(15,23,42,0.85);padding:10px 12px;border-radius:8px;font-weight:800;">[C] FLOOR</div>
      <div id="slotV" style="background:rgba(15,23,42,0.85);padding:10px 12px;border-radius:8px;font-weight:800;">[V] RAMP</div>
    </div>
    <div style="position:absolute;right:24px;bottom:24px;background:rgba(15,23,42,0.85);padding:10px 14px;border-radius:8px;font-size:13px;line-height:1.6;">
      [Q] WALL &nbsp; [C] FLOOR &nbsp; [V] RAMP
    </div>
  </div>
  <div id="hitmarker" style="display:none;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);color:#fff;font-size:42px;font-weight:900;pointer-events:none;">✕</div>
  <div id="scopeOverlay" style="display:none;position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle,transparent 28%,rgba(0,0,0,0.82) 29%);">
    <div style="position:absolute;left:50%;top:0;bottom:0;width:2px;background:rgba(255,255,255,0.8);"></div>
    <div style="position:absolute;top:50%;left:0;right:0;height:2px;background:rgba(255,255,255,0.8);"></div>
  </div>
  <div id="banner" style="display:none;position:fixed;inset:0;align-items:center;justify-content:center;flex-direction:column;gap:16px;background:rgba(2,6,23,0.55);color:#fff;pointer-events:auto;">
    <div id="bannerText" style="font-size:42px;font-weight:1000;text-shadow:0 4px 16px #000;">VICTORY ROYALE!</div>
    <div style="display:flex;gap:12px;">
      <button id="restartBtn" type="button" style="cursor:pointer;padding:12px 18px;border:0;border-radius:8px;background:#00e5ff;font-weight:900;">PLAY AGAIN</button>
      <button id="lobbyBtn" type="button" style="cursor:pointer;padding:12px 18px;border:0;border-radius:8px;background:#fff;font-weight:900;">CHANGE SKIN</button>
    </div>
  </div>
`;
document.body.appendChild(ui);
function cycleSkin(dir: number) {
selectedSkinIndex = (selectedSkinIndex + dir + SKINS.length) % SKINS.length;
const chosen = SKINS[selectedSkinIndex];
document.getElementById('skinNameLabel')!.textContent = chosen.name;
loadSkinIntoRig(player, chosen.file);
}
document.getElementById('prevSkinBtn')!.addEventListener('click', () => cycleSkin(-1));
document.getElementById('nextSkinBtn')!.addEventListener('click', () => cycleSkin(1));
// ==========================================
// 6. WEAPONS, BUILDING & VISUAL EFFECTS
// ==========================================
type ActiveSlot = 'blaster' | 'shotgun' | 'ar' | 'sniper' | 'wall' | 'floor' | 'ramp';
let currentSlot: ActiveSlot = 'blaster';
let isFiring = false;
let fireCooldown = 0;
let isAiming = false;
interface WeaponConfig {
damage: number;
buildDamage: number;
cooldown: number;
speed: number;
pellets: number;
spread: number;
color: number;
gunColor: number;
gunScaleZ: number;
sfx: 'blaster' | 'shotgun' | 'ar' | 'sniper';
}
const WEAPONS: Record<'blaster' | 'shotgun' | 'ar' | 'sniper', WeaponConfig> = {
blaster: { damage: 20, buildDamage: 35, cooldown: 14, speed: 1.5, pellets: 1, spread: 0.01, color: 0x00ffff, gunColor: 0xffd700, gunScaleZ: 1.0, sfx: 'blaster' },
shotgun: { damage: 13, buildDamage: 18, cooldown: 42, speed: 1.4, pellets: 5, spread: 0.11, color: 0xffaa00, gunColor: 0xff5500, gunScaleZ: 1.15, sfx: 'shotgun' },
ar: { damage: 11, buildDamage: 22, cooldown: 7, speed: 1.7, pellets: 1, spread: 0.03, color: 0x38bdf8, gunColor: 0x22c55e, gunScaleZ: 1.25, sfx: 'ar' },
sniper: { damage: 65, buildDamage: 100, cooldown: 55, speed: 2.8, pellets: 1, spread: 0.0, color: 0xf43f5e, gunColor: 0xa855f7, gunScaleZ: 1.6, sfx: 'sniper' },
};
const builtPieces: THREE.Mesh[] = [];
const lasers: { mesh: THREE.Mesh; vel: THREE.Vector3; fromPlayer: boolean; life: number; damage: number; buildDamage: number }[] = [];
const muzzleFlashes: { light: THREE.PointLight; mesh: THREE.Mesh; life: number }[] = [];
const wallGeo = new THREE.BoxGeometry(4, 3.5, 0.25);
const floorGeo = new THREE.BoxGeometry(4, 0.25, 4);
const rampGeo = new THREE.BoxGeometry(4, 0.25, 5.3);
const previewMat = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.45 });
const solidBuildMat = new THREE.MeshToonMaterial({ color: 0x38bdf8 });
const botBuildMat = new THREE.MeshToonMaterial({ color: 0xff2a6d });
const previewMesh = new THREE.Mesh(wallGeo, previewMat);
previewMesh.visible = false;
scene.add(previewMesh);
function isWeaponSlot(slot: ActiveSlot): slot is 'blaster' | 'shotgun' | 'ar' | 'sniper' {
return slot === 'blaster' || slot === 'shotgun' || slot === 'ar' || slot === 'sniper';
}
function setSlot(slot: ActiveSlot) {
currentSlot = slot;
const isBuild = !isWeaponSlot(slot);
previewMesh.visible = isBuild;
if (slot === 'wall') previewMesh.geometry = wallGeo;
if (slot === 'floor') previewMesh.geometry = floorGeo;
if (slot === 'ramp') previewMesh.geometry = rampGeo;
if (isWeaponSlot(slot)) {
const cfg = WEAPONS[slot];
(player.gunMesh.material as THREE.MeshToonMaterial).color.setHex(cfg.gunColor);
player.gunMesh.scale.set(1, 1, cfg.gunScaleZ);
} else {
isAiming = false;
}
const map: Record<ActiveSlot, string> = {
blaster: 'slot1',
shotgun: 'slot2',
ar: 'slot3',
sniper: 'slot4',
wall: 'slotQ',
floor: 'slotC',
ramp: 'slotV',
};
Object.values(map).forEach((id) => {
const el = document.getElementById(id)!;
el.style.background = id === map[slot] ? '#00e5ff' : 'rgba(15,23,42,0.85)';
el.style.color = id === map[slot] ? '#111' : '#fff';
});
}
function triggerHitMarker() {
playSound('hit');
const hm = document.getElementById('hitmarker')!;
hm.style.display = 'block';
setTimeout(() => {
hm.style.display = 'none';
}, 110);
}
function spawnMuzzleFlash(pos: THREE.Vector3, colorHex: number) {
const light = new THREE.PointLight(colorHex, 3, 6);
light.position.copy(pos);
scene.add(light);
const mesh = new THREE.Mesh(
new THREE.SphereGeometry(0.28, 6, 6),
new THREE.MeshBasicMaterial({ color: colorHex })
);
mesh.position.copy(pos);
scene.add(mesh);
muzzleFlashes.push({ light, mesh, life: 3 });
}
function getSnappedTransform(origin: THREE.Vector3, yawAngle: number, mode: 'wall' | 'floor' | 'ramp') {
const dir = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), yawAngle);
const target = origin.clone().addScaledVector(dir, 3.2);
const gx = Math.round(target.x / 4) * 4;
const gz = Math.round(target.z / 4) * 4;
const gy = Math.floor(origin.y / 3.5) * 3.5;
const cardinalYaw = Math.round(yawAngle / (Math.PI / 2)) * (Math.PI / 2);
const pos = new THREE.Vector3(gx, gy, gz);
const rot = new THREE.Euler(0, cardinalYaw, 0);
if (mode === 'wall') pos.y += 1.75;
if (mode === 'floor') pos.y += 0.12;
if (mode === 'ramp') {
pos.y += 1.75;
rot.x = Math.PI / 4.2;
}
return { pos, rot, mode };
}
function placeBuild(pos: THREE.Vector3, rot: THREE.Euler, mode: 'wall' | 'floor' | 'ramp', isBot = false) {
const geo = mode === 'wall' ? wallGeo : mode === 'floor' ? floorGeo : rampGeo;
const piece = new THREE.Mesh(geo, isBot ? botBuildMat : solidBuildMat);
piece.position.copy(pos);
piece.rotation.copy(rot);
piece.userData = { type: mode, hp: 100 };
scene.add(piece);
builtPieces.push(piece);
if (!isBot) playSound('build');
}
function spawnProjectile(
startPos: THREE.Vector3,
direction: THREE.Vector3,
fromPlayer: boolean,
speed = 1.4,
damage = 20,
buildDamage = 35,
color = 0x00ffff
) {
const laser = new THREE.Mesh(
new THREE.SphereGeometry(0.16, 6, 6),
new THREE.MeshBasicMaterial({ color })
);
laser.position.copy(startPos);
scene.add(laser);
lasers.push({
mesh: laser,
vel: direction.clone().normalize().multiplyScalar(speed),
fromPlayer,
life: 65,
damage,
buildDamage,
});
}
function firePlayerWeapon(weaponKey: 'blaster' | 'shotgun' | 'ar' | 'sniper') {
const cfg = WEAPONS[weaponKey];
fireCooldown = cfg.cooldown;
playSound(cfg.sfx);
const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(-pitch, yaw, 0, 'YXZ'));
const muzzle = player.group.position.clone().add(new THREE.Vector3(0, 1.3, 0)).addScaledVector(forward, 0.8);
spawnMuzzleFlash(muzzle, cfg.color);
for (let i = 0; i < cfg.pellets; i++) {
const spreadDir = forward.clone().add(
new THREE.Vector3(
(Math.random() - 0.5) * cfg.spread,
(Math.random() - 0.5) * cfg.spread,
(Math.random() - 0.5) * cfg.spread
)
);
spawnProjectile(muzzle, spreadDir, true, cfg.speed, cfg.damage, cfg.buildDamage, cfg.color);
}
}
// ==========================================
// 7. GAME STATE, CONTROLS & CPU AI
// ==========================================
let gameState: 'lobby' | 'playing' | 'gameover' = 'lobby';
const keys: Record<string, boolean> = {};
let yaw = 0;
let pitch = 0.15;
let velocityY = 0;
let isGrounded = true;
let botShootTimer = 0;
let botBuildTimer = 0;
function returnToLobby() {
gameState = 'lobby';
document.getElementById('lobby')!.style.display = 'flex';
document.getElementById('hud')!.style.display = 'none';
document.getElementById('banner')!.style.display = 'none';
pedestal.visible = true;
bot.group.visible = false;
previewMesh.visible = false;
builtPieces.forEach((p) => scene.remove(p));
builtPieces.length = 0;
setCharacterAnimState(player, 'idle');
}
function startMatch() {
gameState = 'playing';
document.getElementById('lobby')!.style.display = 'none';
document.getElementById('hud')!.style.display = 'block';
document.getElementById('banner')!.style.display = 'none';
pedestal.visible = false;
builtPieces.forEach((p) => scene.remove(p));
builtPieces.length = 0;
player.hp = 100;
player.group.position.set(0, 0, 16);
yaw = 0;
isAiming = false;
setCharacterAnimState(player, 'idle');
// Give CPU Bot a random skin different from the player
const availableBotSkins = SKINS.filter((_, idx) => idx !== selectedSkinIndex);
const randomBotSkin = availableBotSkins[Math.floor(Math.random() * availableBotSkins.length)];
loadSkinIntoRig(bot, randomBotSkin.file);
bot.hp = 100;
bot.group.visible = true;
bot.group.position.set(0, 0, -16);
updateHPUI();
setSlot('blaster');
renderer.domElement.requestPointerLock();
}
function updateHPUI() {
document.getElementById('playerHp')!.textContent = Math.max(0, player.hp).toString();
document.getElementById('botHp')!.textContent = Math.max(0, bot.hp).toString();
}
document.getElementById('playBtn')!.addEventListener('click', startMatch);
document.getElementById('restartBtn')!.addEventListener('click', startMatch);
document.getElementById('lobbyBtn')!.addEventListener('click', returnToLobby);
window.addEventListener('keydown', (e) => {
keys[e.code] = true;
if (gameState !== 'playing') return;
if (e.code === 'Digit1') setSlot('blaster');
if (e.code === 'Digit2') setSlot('shotgun');
if (e.code === 'Digit3') setSlot('ar');
if (e.code === 'Digit4') setSlot('sniper');
if (e.code === 'KeyQ') setSlot('wall');
if (e.code === 'KeyC') setSlot('floor');
if (e.code === 'KeyV') setSlot('ramp');
});
window.addEventListener('keyup', (e) => (keys[e.code] = false));
window.addEventListener('contextmenu', (e) => e.preventDefault());
renderer.domElement.addEventListener('mousedown', (e) => {
if (gameState !== 'playing') return;
if (document.pointerLockElement !== renderer.domElement) {
renderer.domElement.requestPointerLock();
return;
}
if (e.button === 2) {
if (currentSlot === 'sniper') isAiming = true;
return;
}
if (e.button === 0) {
isFiring = true;
if (isWeaponSlot(currentSlot)) {
if (fireCooldown <= 0) firePlayerWeapon(currentSlot);
} else {
placeBuild(previewMesh.position, previewMesh.rotation, currentSlot, false);
}
}
});
window.addEventListener('mouseup', (e) => {
if (e.button === 0) isFiring = false;
if (e.button === 2) isAiming = false;
});
window.addEventListener('mousemove', (e) => {
if (gameState === 'playing' && document.pointerLockElement === renderer.domElement) {
const sens = isAiming ? 0.0012 : 0.003;
yaw -= e.movementX * sens;
pitch = Math.max(-0.6, Math.min(0.9, pitch + e.movementY * sens));
}
});
// ==========================================
// 8. MAIN GAME LOOP
// ==========================================
const clock = new THREE.Clock();
function animate() {
requestAnimationFrame(animate);
const delta = clock.getDelta();
// Update 3D skin skeletal animations
if (player.mixer) player.mixer.update(delta);
if (bot.mixer) bot.mixer.update(delta);
if (gameState === 'lobby') {
player.group.position.set(0, 0.25, 0);
player.group.rotation.y += 0.012;
camera.fov = 75;
camera.updateProjectionMatrix();
camera.position.set(0, 2.2, 4.6);
camera.lookAt(0, 1.25, 0);
renderer.render(scene, camera);
return;
}
if (gameState === 'playing') {
if (fireCooldown > 0) fireCooldown--;
if (isFiring && currentSlot === 'ar' && fireCooldown <= 0) {
firePlayerWeapon('ar');
}
const targetFov = isAiming && currentSlot === 'sniper' ? 28 : 75;
camera.fov += (targetFov - camera.fov) * 0.2;
camera.updateProjectionMatrix();
document.getElementById('scopeOverlay')!.style.display =
isAiming && currentSlot === 'sniper' ? 'block' : 'none';
for (let i = muzzleFlashes.length - 1; i >= 0; i--) {
const f = muzzleFlashes[i];
f.life--;
if (f.life <= 0) {
scene.remove(f.light);
scene.remove(f.mesh);
muzzleFlashes.splice(i, 1);
}
}
player.group.rotation.y = yaw;
const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
let moving = false;
if (keys['KeyW']) { player.group.position.addScaledVector(forward, 0.16); moving = true; }
if (keys['KeyS']) { player.group.position.addScaledVector(forward, -0.14); moving = true; }
if (keys['KeyA']) { player.group.position.addScaledVector(right, -0.15); moving = true; }
if (keys['KeyD']) { player.group.position.addScaledVector(right, 0.15); moving = true; }
setCharacterAnimState(player, moving ? 'run' : 'idle');
let groundHeight = 0;
for (const p of builtPieces) {
const dx = Math.abs(player.group.position.x - p.position.x);
const dz = Math.abs(player.group.position.z - p.position.z);
if (dx < 2.1 && dz < 2.1) {
if (p.userData.type === 'floor') groundHeight = Math.max(groundHeight, p.position.y + 0.15);
if (p.userData.type === 'ramp') groundHeight = Math.max(groundHeight, p.position.y + 0.8);
}
}
if (keys['Space'] && isGrounded) {
velocityY = 0.26;
isGrounded = false;
}
player.group.position.y += velocityY;
if (player.group.position.y > groundHeight) {
velocityY -= 0.013;
} else {
player.group.position.y = groundHeight;
velocityY = 0;
isGrounded = true;
}
if (!isWeaponSlot(currentSlot)) {
const snap = getSnappedTransform(player.group.position, yaw, currentSlot);
previewMesh.position.copy(snap.pos);
previewMesh.rotation.copy(snap.rot);
}
// CPU Bot Movement & Animation
const toPlayer = new THREE.Vector3().subVectors(player.group.position, bot.group.position);
const distToPlayer = toPlayer.length();
const botYaw = Math.atan2(-toPlayer.x, -toPlayer.z);
bot.group.rotation.y = botYaw;
if (distToPlayer > 10) {
bot.group.position.addScaledVector(toPlayer.normalize(), 0.09);
setCharacterAnimState(bot, 'run');
} else {
setCharacterAnimState(bot, 'idle');
}
botBuildTimer++;
if (botBuildTimer > 180) {
botBuildTimer = 0;
const snap = getSnappedTransform(bot.group.position, botYaw, 'wall');
placeBuild(snap.pos, snap.rot, 'wall', true);
}
botShootTimer++;
if (botShootTimer > 65) {
botShootTimer = 0;
const aimAtPlayer = new THREE.Vector3()
.subVectors(player.group.position, bot.group.position)
.add(new THREE.Vector3((Math.random() - 0.5) * 1.5, 0, (Math.random() - 0.5) * 1.5));
spawnProjectile(bot.group.position.clone().add(new THREE.Vector3(0, 1.3, 0)), aimAtPlayer, false, 1.35, 15, 35, 0xff2a6d);
}
// Projectile Collision
for (let i = lasers.length - 1; i >= 0; i--) {
const l = lasers[i];
l.mesh.position.add(l.vel);
l.life--;
let hitSomething = false;
for (let j = builtPieces.length - 1; j >= 0; j--) {
const piece = builtPieces[j];
if (l.mesh.position.distanceTo(piece.position) < 2.1) {
piece.userData.hp -= l.buildDamage;
if (piece.userData.hp <= 0) {
scene.remove(piece);
builtPieces.splice(j, 1);
}
hitSomething = true;
break;
}
}
if (!hitSomething && l.fromPlayer && l.mesh.position.distanceTo(bot.group.position.clone().add(new THREE.Vector3(0, 1.1, 0))) < 1.1) {
bot.hp -= l.damage;
updateHPUI();
triggerHitMarker();
hitSomething = true;
} else if (!hitSomething && !l.fromPlayer && l.mesh.position.distanceTo(player.group.position.clone().add(new THREE.Vector3(0, 1.1, 0))) < 1.1) {
player.hp -= l.damage;
updateHPUI();
hitSomething = true;
}
if (hitSomething || l.life <= 0) {
scene.remove(l.mesh);
lasers.splice(i, 1);
}
}
if (bot.hp <= 0 || player.hp <= 0) {
gameState = 'gameover';
isFiring = false;
isAiming = false;
document.getElementById('scopeOverlay')!.style.display = 'none';
document.exitPointerLock();
document.getElementById('banner')!.style.display = 'flex';
document.getElementById('bannerText')!.textContent = bot.hp <= 0 ? 'VICTORY ROYALE!' : 'ELIMINATED BY CPU!';
}
const camOffset = isAiming && currentSlot === 'sniper'
? new THREE.Vector3(0.4, 1.8, 1.2)
: new THREE.Vector3(0.9, 2.2, 4.2);
camOffset.applyAxisAngle(new THREE.Vector3(1, 0, 0), -pitch);
camOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
camera.position.copy(player.group.position).add(camOffset);
camera.lookAt(player.group.position.x, player.group.position.y + 1.5, player.group.position.z);
}
renderer.render(scene, camera);
}
window.addEventListener('resize', () => {
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(window.innerWidth, window.innerHeight);
});
animate();