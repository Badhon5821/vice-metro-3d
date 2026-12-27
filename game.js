// VICE METRO 3D — Luxury Realistic Three.js Open-World Engine
// Official Owner & Creator: Badhon (Bodiul Alam Badhon)

(function () {
  'use strict';

  if (typeof THREE === 'undefined') {
    const container = document.getElementById('canvasContainer');
    if (container) {
      container.innerHTML =
        '<div style="color:#fff;padding:40px;text-align:center;font-family:sans-serif">' +
        '<h2>Three.js could not load</h2><p>Please check your internet connection and reload the page.</p></div>';
    }
    return;
  }

  // ==================== CONSTANTS & SPECIFICATIONS ====================
  const SAVE_KEY = 'vice_metro_3d_badhon_v2';
  const ROAD_COORDS = [-120, -60, 0, 60, 120];
  const BLOCK_CENTERS = [-90, -30, 30, 90];
  const ROAD_WIDTH = 18;
  const WORLD_MIN_X = -158;
  const WORLD_MAX_X = 182;
  const WORLD_MIN_Z = -158;
  const WORLD_MAX_Z = 158;

  const VEHICLE_SPECS = {
    vento: {
      name: 'Vento V12',
      type: 'car',
      style: 'supercar',
      color: 0x121722, // Obsidian Metallic Black
      accent: 0xd4af37, // Champagne Gold
      maxSpeed: 58,
      accel: 36,
      brake: 46,
      turnSpeed: 2.35,
      width: 2.32,
      length: 4.95,
      height: 1.42,
      mass: 1.55,
    },
    rosso: {
      name: 'Rosso GT',
      type: 'car',
      style: 'supercar',
      color: 0xa8131d, // Ferrari Metallic Crimson
      accent: 0xdbe4ee, // Brushed Silver
      maxSpeed: 55,
      accel: 34,
      brake: 44,
      turnSpeed: 2.45,
      width: 2.28,
      length: 4.82,
      height: 1.4,
      mass: 1.48,
    },
    suv: {
      name: 'Sovereign SUV',
      type: 'car',
      style: 'suv',
      color: 0xdce3ec, // Pearl White Silver
      accent: 0x1e293b, // Gloss Black Trim
      maxSpeed: 44,
      accel: 26,
      brake: 38,
      turnSpeed: 2.15,
      width: 2.42,
      length: 5.2,
      height: 1.96,
      mass: 2.6,
    },
    cruiser: {
      name: 'Sapphire Coupe',
      type: 'car',
      style: 'coupe',
      color: 0x143a66, // Deep Sapphire Blue
      accent: 0xcbd5e1,
      maxSpeed: 46,
      accel: 28,
      brake: 40,
      turnSpeed: 2.3,
      width: 2.26,
      length: 4.85,
      height: 1.54,
      mass: 1.75,
    },
    bike: {
      name: 'Apex R1 Superbike',
      type: 'bike',
      style: 'bike',
      color: 0x1b4587, // Metallic Cobalt
      accent: 0xeab308, // Gold forks/trim
      maxSpeed: 62,
      accel: 44,
      brake: 48,
      turnSpeed: 2.95,
      width: 1.0,
      length: 2.55,
      height: 1.22,
      mass: 0.55,
    },
    police: {
      name: 'VCPD Interceptor',
      type: 'police',
      style: 'coupe',
      color: 0x0f172a, // Patrol Black
      accent: 0xf8fafc, // Crisp White Doors/Roof
      maxSpeed: 50,
      accel: 32,
      brake: 42,
      turnSpeed: 2.4,
      width: 2.32,
      length: 5.0,
      height: 1.58,
      mass: 2.1,
    },
    heli: {
      name: 'Badhon Executive Chopper',
      type: 'heli',
      style: 'heli',
      color: 0x111827, // Carbon Black
      accent: 0xeab308, // Gold Executive Stripe
      maxSpeed: 46,
      accel: 26,
      brake: 28,
      turnSpeed: 2.1,
      width: 3.4,
      length: 7.4,
      height: 3.85,
      mass: 3.4,
    },
  };

  const WEAPONS = [
    { id: 'fist', name: 'COMBAT FIST', icon: '👊', range: 4.2, damage: 25, cooldown: 0.35, heavy: false },
    { id: 'pistol', name: 'TACTICAL PISTOL', icon: '🔫', range: 75, damage: 34, cooldown: 0.28, heavy: false },
    { id: 'rifle', name: 'ASSAULT RIFLE', icon: '🪖', range: 110, damage: 24, cooldown: 0.11, heavy: true },
  ];

  const PROPERTY_DEFS = [
    {
      id: 'ocean_view',
      name: 'Oceanfront Grand Hotel',
      district: 'Ocean Boulevard',
      cost: 1500,
      income: 300,
      blockX: 90,
      blockZ: 30,
      beaconX: 111,
      beaconZ: 30,
      wallHex: 0xd9cbb8,
      glassHex: 0x204568,
      trimHex: 0xd4af37,
      height: 28,
    },
    {
      id: 'badhon_motors',
      name: 'Badhon Luxury Motors',
      district: 'Bayfront District',
      cost: 3000,
      income: 600,
      blockX: 30,
      blockZ: -30,
      beaconX: 51,
      beaconZ: -30,
      wallHex: 0x1f2937,
      glassHex: 0x1e3a5f,
      trimHex: 0xeab308,
      height: 22,
    },
    {
      id: 'skyline_club',
      name: 'Obsidian Sky Lounge',
      district: 'North Point',
      cost: 4800,
      income: 950,
      blockX: 90,
      blockZ: -90,
      beaconX: 111,
      beaconZ: -90,
      wallHex: 0x18202c,
      glassHex: 0x0f2942,
      trimHex: 0x38bdf8,
      height: 26,
    },
    {
      id: 'marina_club',
      name: 'Royal Yacht Marina',
      district: 'South Harbor',
      cost: 7000,
      income: 1450,
      blockX: 90,
      blockZ: 90,
      beaconX: 111,
      beaconZ: 90,
      wallHex: 0xc9d1dc,
      glassHex: 0x1b4965,
      trimHex: 0xd4af37,
      height: 24,
    },
    {
      id: 'badhon_tower',
      name: 'Badhon Sky Tower HQ',
      district: 'Financial Downtown',
      cost: 12000,
      income: 2800,
      blockX: -30,
      blockZ: -30,
      beaconX: -9,
      beaconZ: -30,
      wallHex: 0x0f172a,
      glassHex: 0x1d3b5c,
      trimHex: 0xfacc15,
      height: 62,
    },
  ];

  const PAY_N_SPRAY = { x: -47, z: 60 };
  const HELIPAD_POS = { x: 156, z: -28 };

  const SKY_THEMES = {
    golden: {
      label: '🌅 GOLDEN HOUR',
      clock: '17:45',
      topColor: 0x1c3d6e,
      horizonColor: 0xe8a16b,
      fogColor: 0xc99674,
      fogDensity: 0.0022,
      sunColor: 0xffc68a,
      sunIntensity: 1.75,
      hemiSky: 0x9ec5e8,
      hemiGround: 0x3a322c,
      ambient: 0.45,
      sunPos: [175, 58, -95],
      exposure: 1.12,
    },
    day: {
      label: '☀️ DAYLIGHT',
      clock: '13:20',
      topColor: 0x1d68b5,
      horizonColor: 0xb7dff7,
      fogColor: 0xb5d9ee,
      fogDensity: 0.0018,
      sunColor: 0xfff8eb,
      sunIntensity: 1.85,
      hemiSky: 0xd8f0ff,
      hemiGround: 0x4b5563,
      ambient: 0.55,
      sunPos: [120, 165, 85],
      exposure: 1.08,
    },
    night: {
      label: '🌃 METRO NIGHT',
      clock: '22:40',
      topColor: 0x040812,
      horizonColor: 0x10203a,
      fogColor: 0x0a1324,
      fogDensity: 0.003,
      sunColor: 0x8db6ff,
      sunIntensity: 0.72,
      hemiSky: 0x1e3a5f,
      hemiGround: 0x0b0f19,
      ambient: 0.38,
      sunPos: [-110, 110, 70],
      exposure: 1.15,
    },
  };

  // ==================== SAVE STATE ====================
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          ownerName: p.ownerName || 'Badhon',
          cash: typeof p.cash === 'number' ? p.cash : 2500,
          ownedProperties: Array.isArray(p.ownedProperties) ? p.ownedProperties : [],
          missionsCleared: p.missionsCleared || 0,
        };
      }
    } catch (_) {}
    return {
      ownerName: 'Badhon',
      cash: 2500,
      ownedProperties: [],
      missionsCleared: 0,
    };
  }

  let saveData = loadSave();
  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (_) {}
  }

  // ==================== DOM REFS ====================
  const dom = {
    container: document.getElementById('canvasContainer'),
    damageFlash: document.getElementById('damageFlash'),
    crosshair: document.getElementById('crosshair'),
    hud: document.getElementById('hud'),
    startOverlay: document.getElementById('startOverlay'),
    empireOverlay: document.getElementById('empireOverlay'),
    ownerOverlay: document.getElementById('ownerOverlay'),
    pauseOverlay: document.getElementById('pauseOverlay'),
    endOverlay: document.getElementById('endOverlay'),
    touchControls: document.getElementById('touchControls'),

    ownerNameInput: document.getElementById('ownerNameInput'),
    menuCash: document.getElementById('menuCash'),
    menuEmpire: document.getElementById('menuEmpire'),
    hudOwnerName: document.getElementById('hudOwnerName'),
    hudEmpirePct: document.getElementById('hudEmpirePct'),
    hudCash: document.getElementById('hudCash'),
    hudIncomeRate: document.getElementById('hudIncomeRate'),
    hudHealthFill: document.getElementById('hudHealthFill'),
    hudHealthNum: document.getElementById('hudHealthNum'),
    hudArmorFill: document.getElementById('hudArmorFill'),
    hudArmorNum: document.getElementById('hudArmorNum'),
    hudWantedStars: document.getElementById('hudWantedStars'),
    hudTimeOfDay: document.getElementById('hudTimeOfDay'),
    hudClock: document.getElementById('hudClock'),
    hudCamMode: document.getElementById('hudCamMode'),
    hudZoneName: document.getElementById('hudZoneName'),

    weaponPill: document.getElementById('weaponPill'),
    hudWeaponIcon: document.getElementById('hudWeaponIcon'),
    hudWeaponName: document.getElementById('hudWeaponName'),
    btnExitVehicle: document.getElementById('btnExitVehicle'),

    hudMissionTitle: document.getElementById('hudMissionTitle'),
    hudMissionDesc: document.getElementById('hudMissionDesc'),
    hudMissionTimer: document.getElementById('hudMissionTimer'),
    radioToast: document.getElementById('radioToast'),
    radioStationName: document.getElementById('radioStationName'),

    actionPrompt: document.getElementById('actionPrompt'),
    centerBanner: document.getElementById('centerBanner'),
    bannerTitle: document.getElementById('bannerTitle'),
    bannerSub: document.getElementById('bannerSub'),

    speedoWrap: document.getElementById('speedoWrap'),
    hudVehicleName: document.getElementById('hudVehicleName'),
    hudVehHp: document.getElementById('hudVehHp'),
    hudSpeedNum: document.getElementById('hudSpeedNum'),
    hudSpeedUnit: document.getElementById('hudSpeedUnit'),
    nitroLabel: document.getElementById('nitroLabel'),
    hudNitroFill: document.getElementById('hudNitroFill'),
    vehicleHint: document.getElementById('vehicleHint'),
    footHint: document.getElementById('footHint'),

    minimapCanvas: document.getElementById('minimapCanvas'),
    empireList: document.getElementById('empireList'),
    modalEmpirePct: document.getElementById('modalEmpirePct'),
    modalIncomeRate: document.getElementById('modalIncomeRate'),
    ownerModalTitle: document.getElementById('ownerModalTitle'),
    pauseOwnerName: document.getElementById('pauseOwnerName'),
    endTitle: document.getElementById('endTitle'),
    endReason: document.getElementById('endReason'),
  };

  const minimapCtx = dom.minimapCanvas.getContext('2d');

  // ==================== THREE.JS PBR SCENE & REFLECTIONS ====================
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.35, 820);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputEncoding = THREE.sRGBEncoding;
  dom.container.appendChild(renderer.domElement);

  // Build procedural PMREM Environment Map so cars & glass have REAL metallic reflections!
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  function buildEnvironmentMap(topHex, horizonHex) {
    const envScene = new THREE.Scene();
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 64;
    skyCanvas.height = 64;
    const sctx = skyCanvas.getContext('2d');
    const g = sctx.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, '#' + topHex.toString(16).padStart(6, '0'));
    g.addColorStop(0.52, '#' + horizonHex.toString(16).padStart(6, '0'));
    g.addColorStop(0.56, '#262b33');
    g.addColorStop(1, '#0e1117');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 64, 64);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.encoding = THREE.sRGBEncoding;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(40, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
    );
    envScene.add(dome);
    // Sun specular highlight in reflection map
    const sunDot = new THREE.Mesh(
      new THREE.SphereGeometry(4, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff3d6 })
    );
    sunDot.position.set(22, 11, -14);
    envScene.add(sunDot);

    const rt = pmremGenerator.fromScene(envScene, 0.04);
    return rt.texture;
  }

  // Visible Sky Dome with realistic gradient
  let skyDomeMat = null;
  function createSkyDomeTexture(topHex, horizonHex) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#' + topHex.toString(16).padStart(6, '0'));
    g.addColorStop(0.48, '#' + horizonHex.toString(16).padStart(6, '0'));
    g.addColorStop(0.62, '#' + horizonHex.toString(16).padStart(6, '0'));
    g.addColorStop(1, '#101826');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  skyDomeMat = new THREE.MeshBasicMaterial({
    map: createSkyDomeTexture(SKY_THEMES.golden.topColor, SKY_THEMES.golden.horizonColor),
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(540, 24, 16), skyDomeMat);
  scene.add(skyDome);

  // Realistic Sun Disc
  const sunDiscMat = new THREE.MeshBasicMaterial({ color: 0xffe4b5, fog: false });
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(28, 32), sunDiscMat);
  sunDisc.position.set(420, 96, -120);
  sunDisc.rotation.y = -Math.PI / 2;
  scene.add(sunDisc);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0x9ec5e8, 0x3a322c, 0.72);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xffc68a, 1.75);
  dirLight.position.set(175, 58, -95);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 10;
  dirLight.shadow.camera.far = 450;
  const sBound = 175;
  dirLight.shadow.camera.left = -sBound;
  dirLight.shadow.camera.right = sBound;
  dirLight.shadow.camera.top = sBound;
  dirLight.shadow.camera.bottom = -sBound;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.42);
  scene.add(ambientLight);

  let currentSkyKey = 'golden';
  let isRaining = false;
  let roadMaterialRef = null;

  function applySkyTheme(key) {
    const t = SKY_THEMES[key] || SKY_THEMES.golden;
    currentSkyKey = key;
    const rainDim = isRaining ? 0.65 : 1.0;

    skyDomeMat.map = createSkyDomeTexture(
      isRaining ? 0x1e293b : t.topColor,
      isRaining ? 0x475569 : t.horizonColor
    );
    skyDomeMat.needsUpdate = true;

    scene.environment = buildEnvironmentMap(
      isRaining ? 0x334155 : t.topColor,
      isRaining ? 0x64748b : t.horizonColor
    );

    scene.fog = new THREE.FogExp2(
      isRaining ? 0x3b4859 : t.fogColor,
      isRaining ? 0.0036 : t.fogDensity
    );

    dirLight.color.setHex(isRaining ? 0x9fb3c8 : t.sunColor);
    dirLight.intensity = t.sunIntensity * rainDim;
    dirLight.position.set(t.sunPos[0], t.sunPos[1], t.sunPos[2]);
    hemiLight.color.setHex(t.hemiSky);
    hemiLight.groundColor.setHex(t.hemiGround);
    ambientLight.intensity = t.ambient;
    renderer.toneMappingExposure = t.exposure * (isRaining ? 0.92 : 1.0);

    sunDisc.visible = key !== 'night' && !isRaining;
    sunDiscMat.color.setHex(key === 'day' ? 0xfff8dc : 0xffd28f);

    if (roadMaterialRef) {
      roadMaterialRef.roughness = isRaining ? 0.22 : 0.78;
      roadMaterialRef.metalness = isRaining ? 0.35 : 0.06;
    }

    dom.hudTimeOfDay.textContent = isRaining ? '🌧️ RAINSTORM' : t.label;
    dom.hudClock.textContent = t.clock;
  }

  // ==================== PROCEDURAL REALISTIC TEXTURES ====================
  function makeAsphaltTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#252830';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4200; i++) {
      const v = 28 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${v},${v + 1},${v + 4})`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSidewalkTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#9aa1ab';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(40, 46, 56, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(26, 26);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSkyscraperTexture(wallHex, glassHex, isGlassTower) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#' + wallHex.toString(16).padStart(6, '0');
    ctx.fillRect(0, 0, 256, 512);

    const gHex = '#' + glassHex.toString(16).padStart(6, '0');
    const rows = 18;
    const cols = 6;
    for (let r = 0; r < rows; r++) {
      const y = 16 + r * 27;
      // Floor concrete slab line
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(0, y - 5, 256, 3);

      for (let col = 0; col < cols; col++) {
        const x = 12 + col * 39;
        const ww = isGlassTower ? 35 : 26;
        const wh = isGlassTower ? 21 : 17;
        const lit = Math.random() > 0.62;
        if (lit) {
          const grad = ctx.createLinearGradient(x, y, x, y + wh);
          grad.addColorStop(0, '#ffe8b5');
          grad.addColorStop(1, '#cfa15a');
          ctx.fillStyle = grad;
        } else {
          const grad = ctx.createLinearGradient(x, y, x + ww, y + wh);
          grad.addColorStop(0, gHex);
          grad.addColorStop(1, '#0d1929');
          ctx.fillStyle = grad;
        }
        ctx.fillRect(x, y, ww, wh);

        // Window frame reflection highlight
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(x, y, ww, 2);
      }
    }

    // Ground floor luxury lobby
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 476, 256, 36);
    ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
    ctx.fillRect(18, 482, 220, 24);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeBillboardTexture(title, subtitle, borderColor = '#eab308') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 148;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 512, 148);
    grad.addColorStop(0, '#0b1220');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 148);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 136);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px Impact, Arial Black, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 68);

    ctx.fillStyle = borderColor;
    ctx.font = 'bold 26px Segoe UI, sans-serif';
    ctx.fillText(subtitle, 256, 114);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function makeLicensePlateTexture(text) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 48;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 128, 48);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, 122, 42);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 64, 33);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSoftShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 6, 32, 32, 30);
    g.addColorStop(0, 'rgba(0,0,0,0.62)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  const softShadowTex = makeSoftShadowTexture();

  // ==================== BUILD REALISTIC 3D METROPOLIS ====================
  const buildingColliders = [];
  const propColliders = [];
  const trafficLightNodes = [];
  const propertyObjects = [];
  const stuntRamps = [];
  const cashPickups = [];
  const particles = [];
  const tracers = [];
  const skidMarks = [];
  let skidMarkIdx = 0;
  const MAX_SKID_MARKS = 140;
  const skidGeo = new THREE.PlaneGeometry(0.42, 1.35);
  const skidMat = new THREE.MeshBasicMaterial({
    color: 0x090b10,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });

  function spawnSkidMark(x, z, rotY) {
    let mesh = skidMarks[skidMarkIdx];
    if (!mesh) {
      mesh = new THREE.Mesh(skidGeo, skidMat);
      mesh.rotation.x = -Math.PI / 2;
      scene.add(mesh);
      skidMarks[skidMarkIdx] = mesh;
    }
    mesh.position.set(x, 0.075, z);
    mesh.rotation.z = -rotY;
    mesh.visible = true;
    skidMarkIdx = (skidMarkIdx + 1) % MAX_SKID_MARKS;
  }

  let trafficLightClock = 0;
  // 'ns_green' (0..8s), 'ns_yellow' (8..10s), 'ew_green' (10..18s), 'ew_yellow' (18..20s)
  let trafficSignalState = 'ns_green';
  let oceanMesh = null;
  let rainPoints = null;
  let camShake = 0;
  let damageFlashAlpha = 0;

  function addCameraShake(amount) {
    camShake = Math.min(1.6, Math.max(camShake, amount));
  }

  function triggerDamageFlash(intensity = 0.75) {
    damageFlashAlpha = Math.min(1, Math.max(damageFlashAlpha, intensity));
    if (dom.damageFlash) dom.damageFlash.style.opacity = String(damageFlashAlpha.toFixed(2));
  }

  function buildCityWorld() {
    // Realistic Concrete Sidewalk Base
    const sidewalkMat = new THREE.MeshStandardMaterial({
      map: makeSidewalkTexture(),
      roughness: 0.85,
      metalness: 0.05,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), sidewalkMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Realistic Textured Asphalt Roads
    roadMaterialRef = new THREE.MeshStandardMaterial({
      map: makeAsphaltTexture(),
      roughness: 0.78,
      metalness: 0.06,
    });
    const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
    const whiteLineMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });

    ROAD_COORDS.forEach((rc) => {
      const vRoad = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 316), roadMaterialRef);
      vRoad.rotation.x = -Math.PI / 2;
      vRoad.position.set(rc, 0.03, 0);
      vRoad.receiveShadow = true;
      scene.add(vRoad);

      const hRoad = new THREE.Mesh(new THREE.PlaneGeometry(316, ROAD_WIDTH), roadMaterialRef);
      hRoad.rotation.x = -Math.PI / 2;
      hRoad.position.set(0, 0.04, rc);
      hRoad.receiveShadow = true;
      scene.add(hRoad);

      // Dashed yellow double centerlines + white shoulders
      for (let p = -146; p <= 146; p += 11) {
        if (ROAD_COORDS.some((c) => Math.abs(p - c) < 12)) continue;
        const dashV = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 5), yellowLineMat);
        dashV.rotation.x = -Math.PI / 2;
        dashV.position.set(rc, 0.06, p);
        scene.add(dashV);

        const dashH = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.35), yellowLineMat);
        dashH.rotation.x = -Math.PI / 2;
        dashH.position.set(p, 0.06, rc);
        scene.add(dashH);
      }
    });

    // Zebra Crosswalks & Traffic Light Poles at Intersections
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.35 });
    const greenLightMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const redLightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

    ROAD_COORDS.forEach((rx) => {
      ROAD_COORDS.forEach((rz) => {
        for (let s = -6; s <= 6; s += 2.4) {
          const cw1 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3.2), whiteLineMat);
          cw1.rotation.x = -Math.PI / 2;
          cw1.position.set(rx + s, 0.065, rz + 10.6);
          scene.add(cw1);
        }
        // Sleek intersection traffic light with live signal bulbs + solid pole collider
        const tl = new THREE.Group();
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 7.2, 8), poleMat);
        post.position.y = 3.6;
        tl.add(post);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 4.2, 8), poleMat);
        arm.rotation.z = Math.PI / 2;
        arm.position.set(-2.1, 6.9, 0);
        tl.add(arm);
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.35, 0.45), poleMat);
        box.position.set(-3.4, 6.4, 0);
        tl.add(box);
        const bulbMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), bulbMat);
        bulb.position.set(-3.4, 6.2, 0.24);
        tl.add(bulb);
        const bulbBack = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), bulbMat);
        bulbBack.position.set(-3.4, 6.2, -0.24);
        tl.add(bulbBack);
        const px = rx + 10.2;
        const pz = rz + 10.2;
        tl.position.set(px, 0, pz);
        scene.add(tl);
        trafficLightNodes.push({ bulbMat, axis: 'z' });
        propColliders.push({
          x: px,
          z: pz,
          r: 0.36,
          height: 7.2,
          kind: 'pole',
          knocked: false,
          fallProgress: 0,
          fallDirX: 0,
          fallDirZ: 1,
          group: tl,
        });
      });
    });

    // Waterfront Promenade + Golden Beach + Helipad
    const promenade = new THREE.Mesh(
      new THREE.BoxGeometry(11, 0.32, 340),
      new THREE.MeshStandardMaterial({ color: 0xb8ada0, roughness: 0.78 })
    );
    promenade.position.set(136, 0.16, 0);
    promenade.receiveShadow = true;
    scene.add(promenade);

    const beachSand = new THREE.Mesh(
      new THREE.PlaneGeometry(52, 360),
      new THREE.MeshStandardMaterial({ color: 0xdcc498, roughness: 0.94 })
    );
    beachSand.rotation.x = -Math.PI / 2;
    beachSand.position.set(167, 0.02, 0);
    beachSand.receiveShadow = true;
    scene.add(beachSand);

    // Coastal Helipad with painted "H"
    const padCanvas = document.createElement('canvas');
    padCanvas.width = 256;
    padCanvas.height = 256;
    const pctx = padCanvas.getContext('2d');
    pctx.fillStyle = '#334155';
    pctx.fillRect(0, 0, 256, 256);
    pctx.strokeStyle = '#eab308';
    pctx.lineWidth = 14;
    pctx.beginPath();
    pctx.arc(128, 128, 96, 0, Math.PI * 2);
    pctx.stroke();
    pctx.fillStyle = '#f8fafc';
    pctx.font = 'bold 124px Arial Black, sans-serif';
    pctx.textAlign = 'center';
    pctx.fillText('H', 128, 174);
    const padTex = new THREE.CanvasTexture(padCanvas);
    padTex.encoding = THREE.sRGBEncoding;
    const helipad = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 9.0, 0.45, 28),
      new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.7 })
    );
    helipad.position.set(HELIPAD_POS.x, 0.22, HELIPAD_POS.z);
    helipad.receiveShadow = true;
    scene.add(helipad);

    // Realistic Reflective Ocean
    const oceanGeo = new THREE.PlaneGeometry(320, 620, 24, 24);
    const oceanMat = new THREE.MeshPhysicalMaterial({
      color: 0x0c6b8a,
      roughness: 0.14,
      metalness: 0.25,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.set(348, -0.25, 0);
    scene.add(oceanMesh);

    // Organic Curved Coastal Palm Trees
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5c43, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x2d6a3e,
      roughness: 0.65,
      side: THREE.DoubleSide,
    });

    function createPalmTree(x, z, scale = 1) {
      const g = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28 - i * 0.03, 0.36 - i * 0.03, 1.75, 8),
          trunkMat
        );
        seg.position.set(i * i * 0.04, 0.85 + i * 1.62, 0);
        seg.rotation.z = -0.05 * i;
        seg.castShadow = true;
        g.add(seg);
      }
      const crownX = 1.1;
      const crownY = 10.2;
      for (let f = 0; f < 9; f++) {
        const ang = (f / 9) * Math.PI * 2;
        const frond = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.85), leafMat);
        frond.position.set(crownX + Math.cos(ang) * 1.75, crownY - 0.1, Math.sin(ang) * 1.75);
        frond.rotation.y = -ang;
        frond.rotation.x = Math.PI / 2 + 0.38;
        g.add(frond);
      }
      g.position.set(x, 0, z);
      g.rotation.y = Math.random() * Math.PI * 2;
      g.scale.setScalar(scale);
      scene.add(g);
      propColliders.push({ x, z, r: 0.48 * scale, height: 10.5 * scale, kind: 'tree', knocked: false });
    }

    for (let z = -136; z <= 136; z += 18) {
      if (Math.abs(z - HELIPAD_POS.z) < 16) continue;
      createPalmTree(134, z, 0.92 + Math.random() * 0.32);
      if (Math.abs(z) % 36 === 0) createPalmTree(152, z + 6, 0.88 + Math.random() * 0.25);
    }
    for (let x = -132; x <= 104; x += 30) {
      if (ROAD_COORDS.some((c) => Math.abs(x - c) < 12)) continue;
      createPalmTree(x, 132, 0.95);
      createPalmTree(x, -132, 0.95);
    }

    // Modern Luxury Skyscrapers & Limestone Condos (ZERO Pink!)
    const archPalette = [
      { wall: 0xd8cfc2, glass: 0x224666, glassTower: false }, // Warm Coastal Limestone
      { wall: 0x1e293b, glass: 0x1d4d73, glassTower: true }, // Slate & Blue Glass Tower
      { wall: 0xcbd5e1, glass: 0x2a5278, glassTower: true }, // Silver Corporate Glass
      { wall: 0x334155, glass: 0x1e3a5f, glassTower: true }, // Charcoal Luxury Condo
      { wall: 0xe5dfd5, glass: 0x2b5575, glassTower: false }, // Ivory Beach Hotel
      { wall: 0x263244, glass: 0x1a365d, glassTower: true }, // Midnight Steel Office
    ];

    BLOCK_CENTERS.forEach((bx) => {
      BLOCK_CENTERS.forEach((bz) => {
        const propDef = PROPERTY_DEFS.find((p) => p.blockX === bx && p.blockZ === bz);
        if (propDef) {
          buildPropertyBuilding(propDef);
          return;
        }

        const layouts =
          (bx + bz) % 60 === 0
            ? [
                { ox: -9.5, oz: 0, w: 14.5, d: 30 },
                { ox: 9.5, oz: 0, w: 14.5, d: 28 },
              ]
            : [
                { ox: 0, oz: -9.5, w: 30, d: 14.5 },
                { ox: 0, oz: 9.5, w: 28, d: 14.5 },
              ];

        layouts.forEach((ly, idx) => {
          const pal = archPalette[Math.abs(bx + bz + idx * 13) % archPalette.length];
          const h = 16 + (Math.abs(bx * 7 + bz * 11 + idx * 23) % 34);
          const tex = makeSkyscraperTexture(pal.wall, pal.glass, pal.glassTower);
          const mat = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: pal.glassTower ? 0.24 : 0.68,
            metalness: pal.glassTower ? 0.58 : 0.12,
          });
          const cx = bx + ly.ox;
          const cz = bz + ly.oz;
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(ly.w, h, ly.d), mat);
          mesh.position.set(cx, h / 2, cz);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          scene.add(mesh);

          // Architectural Roof Parapet & Mechanical Penthouse
          const roofTrim = new THREE.Mesh(
            new THREE.BoxGeometry(ly.w + 0.5, 0.7, ly.d + 0.5),
            curbMat
          );
          roofTrim.position.set(cx, h + 0.35, cz);
          scene.add(roofTrim);

          const acUnit = new THREE.Mesh(
            new THREE.BoxGeometry(ly.w * 0.42, 2.2, ly.d * 0.38),
            curbMat
          );
          acUnit.position.set(cx, h + 1.5, cz);
          scene.add(acUnit);

          buildingColliders.push({
            minX: cx - ly.w / 2,
            maxX: cx + ly.w / 2,
            minZ: cz - ly.d / 2,
            maxZ: cz + ly.d / 2,
            height: h + 1.5,
          });
        });
      });
    });

    buildPayNSpray();

    // Realistic Concrete Stunt Ramps with Hazard Stripes
    createStuntRamp(120, -28, 0);
    createStuntRamp(0, 30, Math.PI);
    createStuntRamp(-60, -88, 0);
    createStuntRamp(160, 35, 0);

    // Floating Cash Stacks
    const cashSpots = [
      [136, 12],
      [136, -65],
      [162, 70],
      [60, 0],
      [0, -60],
      [-60, 0],
      [-120, 60],
      [30, 60],
      [120, 95],
      [-90, -120],
    ];
    cashSpots.forEach(([x, z]) => spawnCashPickup(x, z, 300 + Math.floor(Math.random() * 250)));

    // 3D Falling Rain Particle System (Hidden until Rain toggled)
    const rainCount = 900;
    const rainGeo = new THREE.BufferGeometry();
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 110;
      rainPos[i * 3 + 1] = Math.random() * 45;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 110;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xcbe4ff,
      size: 0.35,
      transparent: true,
      opacity: 0.65,
    });
    rainPoints = new THREE.Points(rainGeo, rainMat);
    rainPoints.visible = false;
    scene.add(rainPoints);
  }

  function buildPropertyBuilding(def) {
    const w = 32;
    const d = 32;
    const h = def.height;
    const tex = makeSkyscraperTexture(def.wallHex, def.glassHex, true);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, metalness: 0.62 })
    );
    body.position.set(def.blockX, h / 2, def.blockZ);
    body.castShadow = true;
    body.receiveShadow = true;
    scene.add(body);

    const trimMat = new THREE.MeshStandardMaterial({
      color: def.trimHex,
      metalness: 0.85,
      roughness: 0.2,
      emissive: def.trimHex,
      emissiveIntensity: 0.25,
    });
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 1.0, d + 0.9), trimMat);
    topTrim.position.set(def.blockX, h + 0.5, def.blockZ);
    scene.add(topTrim);

    // Tall Spire on Badhon Sky Tower
    if (def.id === 'badhon_tower') {
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.9, 20, 8),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
      );
      spire.position.set(def.blockX, h + 10, def.blockZ);
      scene.add(spire);
    }

    const isOwned = saveData.ownedProperties.includes(def.id);
    const ownerUpper = (saveData.ownerName || 'Badhon').toUpperCase();
    const boardTex = makeBillboardTexture(
      def.id === 'badhon_tower' ? `${ownerUpper} TOWER` : def.name.toUpperCase(),
      isOwned ? `👑 OWNED BY ${ownerUpper}` : `FOR SALE — $${def.cost.toLocaleString()}`,
      isOwned ? '#22c55e' : '#eab308'
    );
    const boardMat = new THREE.MeshBasicMaterial({ map: boardTex, side: THREE.DoubleSide });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(24, 7), boardMat);
    board.position.set(def.blockX, h + 5.2, def.blockZ);
    board.rotation.y = Math.PI / 4;
    scene.add(board);

    const markerGroup = new THREE.Group();
    markerGroup.position.set(def.beaconX, 0.2, def.beaconZ);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isOwned ? 0x22c55e : 0xeab308,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.9, 24), ringMat);
    ring.rotation.x = -Math.PI / 2;
    markerGroup.add(ring);

    const gemMat = new THREE.MeshStandardMaterial({
      color: isOwned ? 0x22c55e : 0xeab308,
      metalness: 0.8,
      roughness: 0.15,
      emissive: isOwned ? 0x22c55e : 0xeab308,
      emissiveIntensity: 0.35,
    });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), gemMat);
    gem.position.y = 2.4;
    markerGroup.add(gem);
    scene.add(markerGroup);

    buildingColliders.push({
      minX: def.blockX - w / 2,
      maxX: def.blockX + w / 2,
      minZ: def.blockZ - d / 2,
      maxZ: def.blockZ + d / 2,
      height: h + 2,
    });

    propertyObjects.push({ def, boardMat, ringMat, gemMat, gem, markerGroup });
  }

  function refreshPropertyVisuals() {
    const ownerUpper = (saveData.ownerName || 'Badhon').toUpperCase();
    propertyObjects.forEach((po) => {
      const owned = saveData.ownedProperties.includes(po.def.id);
      po.boardMat.map = makeBillboardTexture(
        po.def.id === 'badhon_tower' ? `${ownerUpper} TOWER` : po.def.name.toUpperCase(),
        owned ? `👑 OWNED BY ${ownerUpper}` : `FOR SALE — $${po.def.cost.toLocaleString()}`,
        owned ? '#22c55e' : '#eab308'
      );
      po.boardMat.needsUpdate = true;
      po.ringMat.color.setHex(owned ? 0x22c55e : 0xeab308);
      po.gemMat.color.setHex(owned ? 0x22c55e : 0xeab308);
      po.gemMat.emissive.setHex(owned ? 0x22c55e : 0xeab308);
    });
  }

  function buildPayNSpray() {
    const g = new THREE.Group();
    g.position.set(PAY_N_SPRAY.x, 0, PAY_N_SPRAY.z);
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.25 });
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6, 0.9), steelMat);
    p1.position.set(0, 3, -4.2);
    const p2 = p1.clone();
    p2.position.set(0, 3, 4.2);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 9.4), steelMat);
    top.position.set(0, 6.2, 0);
    g.add(p1, p2, top);

    const signTex = makeBillboardTexture('AUTO CUSTOMS & REPAIR', 'FIX RIDE & CLEAR WANTED', '#38bdf8');
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(8.8, 2.5),
      new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide })
    );
    sign.position.set(0, 8.2, 0);
    sign.rotation.y = Math.PI / 2;
    g.add(sign);

    const pad = new THREE.Mesh(
      new THREE.RingGeometry(3.0, 4.0, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.14;
    g.add(pad);
    scene.add(g);
    propColliders.push({ x: PAY_N_SPRAY.x, z: PAY_N_SPRAY.z - 4.2, r: 0.65, height: 6.5, kind: 'pillar', knocked: false });
    propColliders.push({ x: PAY_N_SPRAY.x, z: PAY_N_SPRAY.z + 4.2, r: 0.65, height: 6.5, kind: 'pillar', knocked: false });
  }

  function createStuntRamp(x, z, rotY) {
    const g = new THREE.Group();
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.6, 12),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75 })
    );
    plank.rotation.x = -0.26;
    plank.position.set(0, 1.45, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    g.add(plank);

    // Solid side & back supports so ramps look structurally real
    const supportMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.0, 2.9, 0.55), supportMat);
    backWall.position.set(0, 1.45, -5.65);
    backWall.castShadow = true;
    g.add(backWall);

    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(7.3, 0.22, 0.7),
      new THREE.MeshBasicMaterial({ color: 0xeab308 })
    );
    edge.position.set(0, 3.0, -5.6);
    g.add(edge);

    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
    stuntRamps.push({ x, z, rotY, width: 7.2, length: 12, maxHeight: 3.05, radius: 5.5 });
  }

  function spawnCashPickup(x, z, value) {
    const g = new THREE.Group();
    const stack = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.55, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 })
    );
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.6, 0.84),
      new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.7, roughness: 0.2 })
    );
    g.add(stack, band);
    g.position.set(x, 1.15, z);
    scene.add(g);
    cashPickups.push({ mesh: g, x, z, value, respawnTimer: 0 });
  }

  // ==================== REALISTIC SCULPTED 3D VEHICLES ====================
  const vehicles = [];
  const plateTexCache = makeLicensePlateTexture((saveData.ownerName || 'BADHON').toUpperCase().slice(0, 7));

  function buildAlloyWheel(radius, width, caliperHex) {
    const wheelGroup = new THREE.Group();
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.85, metalness: 0.05 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd9e2ec, metalness: 0.92, roughness: 0.16 });
    const calMat = new THREE.MeshStandardMaterial({ color: caliperHex, metalness: 0.6, roughness: 0.3 });

    const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 20);
    tireGeo.rotateZ(Math.PI / 2);
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    wheelGroup.add(tire);

    const rimGeo = new THREE.CylinderGeometry(radius * 0.65, radius * 0.65, width + 0.02, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    wheelGroup.add(rim);

    // 5-Spoke Alloy Details (so you actually SEE the wheel spinning!)
    for (let s = 0; s < 5; s++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, radius * 1.15, 0.06), tireMat);
      sp.rotation.x = (s / 5) * Math.PI;
      wheelGroup.add(sp);
    }

    const cal = new THREE.Mesh(new THREE.BoxGeometry(width * 0.5, radius * 0.4, radius * 0.35), calMat);
    cal.position.set(0, 0, radius * 0.25);
    wheelGroup.add(cal);

    return wheelGroup;
  }

  function buildSculptedCarMesh(specKey) {
    const spec = VEHICLE_SPECS[specKey];
    const g = new THREE.Group();

    const paintMat = new THREE.MeshPhysicalMaterial({
      color: spec.color,
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: spec.accent,
      metalness: 0.8,
      roughness: 0.22,
    });
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x11151d,
      roughness: 0.5,
      metalness: 0.35,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1320,
      metalness: 0.2,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    });
    const headMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

    // Soft Ground Contact Shadow
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.width * 1.45, spec.length * 1.15),
      new THREE.MeshBasicMaterial({ map: softShadowTex, transparent: true, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.08;
    g.add(shadowPlane);

    // Side Silhouette Extrusion (True aerodynamic profile instead of a box!)
    const shape = new THREE.Shape();
    const halfL = spec.length / 2;
    if (spec.style === 'supercar') {
      shape.moveTo(-halfL, 0.34);
      shape.lineTo(halfL, 0.34);
      shape.lineTo(halfL, 0.62);
      shape.lineTo(halfL - 0.55, 0.86); // Low aggressive nose
      shape.lineTo(0.85, 0.96); // Hood
      shape.lineTo(0.05, 1.38); // Raked windshield
      shape.lineTo(-1.05, 1.38); // Roofline
      shape.lineTo(-halfL + 0.22, 1.02); // Fastback deck
      shape.lineTo(-halfL, 0.95);
      shape.closePath();
    } else if (spec.style === 'suv') {
      shape.moveTo(-halfL, 0.42);
      shape.lineTo(halfL, 0.42);
      shape.lineTo(halfL, 0.98);
      shape.lineTo(halfL - 0.25, 1.18);
      shape.lineTo(0.95, 1.22);
      shape.lineTo(0.55, 1.92);
      shape.lineTo(-halfL + 0.35, 1.92);
      shape.lineTo(-halfL, 1.2);
      shape.closePath();
    } else {
      // Sleek Coupe / Police Sedan
      shape.moveTo(-halfL, 0.36);
      shape.lineTo(halfL, 0.36);
      shape.lineTo(halfL, 0.74);
      shape.lineTo(halfL - 0.3, 0.96);
      shape.lineTo(0.95, 1.02);
      shape.lineTo(0.32, 1.52);
      shape.lineTo(-0.98, 1.52);
      shape.lineTo(-1.72, 1.05);
      shape.lineTo(-halfL, 0.96);
      shape.closePath();
    }

    const extrudeWidth = spec.width - 0.24;
    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: extrudeWidth,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 3,
    });
    // Center along X and orient forward to +Z
    bodyGeo.translate(0, 0, -extrudeWidth / 2);
    bodyGeo.rotateY(-Math.PI / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    g.add(bodyMesh);

    // Sculpted Tinted Glass Canopy Overlay
    const canopyY = spec.style === 'suv' ? 1.55 : spec.style === 'supercar' ? 1.16 : 1.26;
    const canopyH = spec.style === 'suv' ? 0.62 : 0.42;
    const canopyL = spec.style === 'suv' ? 2.85 : 2.15;
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width * 0.84, canopyH, canopyL),
      glassMat
    );
    canopy.position.set(0, canopyY, spec.style === 'suv' ? -0.45 : -0.25);
    g.add(canopy);

    // Police White Doors & Roof Panel + Bullbar
    if (specKey === 'police') {
      const doors = new THREE.Mesh(new THREE.BoxGeometry(spec.width + 0.04, 0.56, 2.05), accentMat);
      doors.position.set(0, 0.72, -0.15);
      g.add(doors);
      const bullbar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.22), carbonMat);
      bullbar.position.set(0, 0.66, halfL + 0.16);
      g.add(bullbar);
    }

    // Front Splitter & Grille
    const grille = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.72, 0.28, 0.14), carbonMat);
    grille.position.set(0, 0.56, halfL + 0.08);
    g.add(grille);

    // Side Mirrors
    [-spec.width / 2 - 0.12, spec.width / 2 + 0.12].forEach((mx) => {
      const mir = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.16), paintMat);
      mir.position.set(mx, spec.style === 'suv' ? 1.32 : 1.04, 0.55);
      g.add(mir);
    });

    // Rear Carbon Diffuser + Dual Chrome Exhausts
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.88, 0.26, 0.2), carbonMat);
    diffuser.position.set(0, 0.44, -halfL - 0.04);
    g.add(diffuser);
    [-0.52, 0.52].forEach((ex) => {
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.28, 10),
        accentMat
      );
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(ex, 0.42, -halfL - 0.12);
      g.add(pipe);
    });

    // Supercar Carbon Wing
    if (spec.style === 'supercar') {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.96, 0.07, 0.38), carbonMat);
      wing.position.set(0, 1.24, -halfL + 0.36);
      g.add(wing);
      [-0.62, 0.62].forEach((sx) => {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.24), carbonMat);
        strut.position.set(sx, 1.08, -halfL + 0.36);
        g.add(strut);
      });
    }

    // Rear License Plate ("BADHON")
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.24),
      new THREE.MeshBasicMaterial({ map: plateTexCache })
    );
    plate.position.set(0, 0.66, -halfL - 0.13);
    plate.rotation.y = Math.PI;
    g.add(plate);

    // LED Headlights & Tail Light Bar
    const brakeLights = [];
    [-0.74, 0.74].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.12), headMat);
      hl.position.set(lx, spec.style === 'suv' ? 0.96 : 0.72, halfL + 0.06);
      g.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.12), tailMat.clone());
      tl.position.set(lx, spec.style === 'suv' ? 0.96 : 0.84, -halfL - 0.11);
      g.add(tl);
      brakeLights.push(tl);
    });

    // Subtle Headlight Ground Light Cone (visible at Golden Hour & Night)
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff3cc,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const headlightBeam = new THREE.Mesh(new THREE.PlaneGeometry(spec.width * 1.45, 9.5), beamMat);
    headlightBeam.rotation.x = -Math.PI / 2;
    headlightBeam.position.set(0, 0.09, halfL + 4.8);
    g.add(headlightBeam);

    // 4 Realistic Alloy Wheels (front wheels inside steering pivots!)
    const wheelRadius = spec.style === 'suv' ? 0.48 : 0.4;
    const caliperHex = specKey === 'vento' ? 0xeab308 : 0xef4444;
    const wheelMeshes = [];
    const frontPivots = [];
    const wheelCoords = [
      [-spec.width / 2 - 0.02, 1.48, true],
      [spec.width / 2 + 0.02, 1.48, true],
      [-spec.width / 2 - 0.02, -1.46, false],
      [spec.width / 2 + 0.02, -1.46, false],
    ];
    wheelCoords.forEach(([wx, wz, isFront]) => {
      const pivot = new THREE.Group();
      pivot.position.set(wx, wheelRadius, wz);
      const wMesh = buildAlloyWheel(wheelRadius, 0.32, caliperHex);
      pivot.add(wMesh);
      g.add(pivot);
      wheelMeshes.push(wMesh);
      if (isFront) frontPivots.push(pivot);
    });

    let lightBarRed = null;
    let lightBarBlue = null;
    if (specKey === 'police') {
      lightBarRed = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.18, 0.28),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      lightBarRed.position.set(-0.4, 1.66, -0.2);
      lightBarBlue = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.18, 0.28),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      lightBarBlue.position.set(0.4, 1.66, -0.2);
      g.add(lightBarRed, lightBarBlue);
    }

    return {
      group: g,
      wheelMeshes,
      frontPivots,
      brakeLights,
      lightBarRed,
      lightBarBlue,
      mainRotor: null,
      tailRotor: null,
      headlightBeam,
    };
  }

  function buildSuperbikeMesh(spec) {
    const g = new THREE.Group();
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: spec.color,
      metalness: 0.78,
      roughness: 0.16,
      clearcoat: 1.0,
    });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.45, metalness: 0.4 });
    const goldMat = new THREE.MeshStandardMaterial({ color: spec.accent, metalness: 0.85, roughness: 0.2 });

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 3.0),
      new THREE.MeshBasicMaterial({ map: softShadowTex, transparent: true, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.06;
    g.add(shadowPlane);

    const frame = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.15, 6, 12), paintMat);
    frame.rotation.x = Math.PI / 2;
    frame.position.set(0, 0.76, 0.1);
    frame.castShadow = true;
    g.add(frame);

    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.36, 0.48),
      new THREE.MeshPhysicalMaterial({ color: 0x0f172a, clearcoat: 1, roughness: 0.08 })
    );
    windshield.rotation.x = -0.55;
    windshield.position.set(0, 1.14, 0.74);
    g.add(windshield);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.82), carbonMat);
    seat.position.set(0, 0.96, -0.42);
    g.add(seat);

    // Front Gold Inverted Forks + Handlebars
    [-0.18, 0.18].forEach((fx) => {
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.88, 8), goldMat);
      fork.rotation.x = -0.35;
      fork.position.set(fx, 0.78, 0.82);
      g.add(fork);
    });
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 8), carbonMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.14, 0.62);
    g.add(bar);

    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    hl.position.set(0, 0.95, 1.05);
    g.add(hl);

    const wF = buildAlloyWheel(0.4, 0.2, 0xeab308);
    wF.position.set(0, 0.4, 0.94);
    const wR = buildAlloyWheel(0.42, 0.26, 0xeab308);
    wR.position.set(0, 0.42, -0.88);
    g.add(wF, wR);

    return { group: g, wheelMeshes: [wF, wR], frontPivots: [], brakeLights: [], lightBarRed: null, lightBarBlue: null, mainRotor: null, tailRotor: null };
  }

  function buildHelicopterMesh(spec) {
    const g = new THREE.Group();
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: spec.color,
      metalness: 0.75,
      roughness: 0.2,
      clearcoat: 1.0,
    });
    const goldMat = new THREE.MeshStandardMaterial({ color: spec.accent, metalness: 0.88, roughness: 0.18 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0e2238,
      metalness: 0.3,
      roughness: 0.06,
      clearcoat: 1.0,
    });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.35 });

    // Rounded Executive Fuselage
    const fuselage = new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 14), hullMat);
    fuselage.scale.set(0.95, 0.9, 1.95);
    fuselage.position.set(0, 1.95, 0.4);
    fuselage.castShadow = true;
    g.add(fuselage);

    // Gold Executive Stripe
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.22, 3.8), goldMat);
    stripe.position.set(0, 1.72, 0.3);
    g.add(stripe);

    // Panoramic Cockpit Glass
    const glass = new THREE.Mesh(new THREE.SphereGeometry(1.32, 16, 12), glassMat);
    glass.scale.set(0.94, 0.82, 1.45);
    glass.position.set(0, 2.15, 1.25);
    g.add(glass);

    // Tapered Tail Boom & Vertical Fin
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.48, 4.6, 12), hullMat);
    boom.rotation.x = Math.PI / 2;
    boom.position.set(0, 2.05, -3.4);
    g.add(boom);

    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.45, 0.85), goldMat);
    fin.position.set(0, 2.55, -5.5);
    g.add(fin);

    // Twin Landing Skids
    [-1.15, 1.15].forEach((sx) => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.4, 8), goldMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.14, 0.3);
      g.add(skid);
      [-0.8, 1.1].forEach((sz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.15, 8), bladeMat);
        leg.position.set(sx * 0.82, 0.68, sz);
        leg.rotation.z = sx > 0 ? 0.3 : -0.3;
        g.add(leg);
      });
    });

    // Main Rotor Mast & 4 Spinning Blades
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.9, 10), goldMat);
    mast.position.set(0, 3.45, 0.2);
    g.add(mast);

    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 3.85, 0.2);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 8.8), bladeMat);
      blade.rotation.y = (i * Math.PI) / 2;
      mainRotor.add(blade);
    }
    g.add(mainRotor);

    // Tail Rotor
    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.22, 2.6, -5.5);
    const tb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.4, 0.16), bladeMat);
    tailRotor.add(tb);
    g.add(tailRotor);

    return { group: g, wheelMeshes: [], frontPivots: [], brakeLights: [], lightBarRed: null, lightBarBlue: null, mainRotor, tailRotor };
  }

  function spawnVehicle(specKey, x, z, rotY = 0, role = 'parked') {
    const spec = VEHICLE_SPECS[specKey];
    const built =
      spec.type === 'bike'
        ? buildSuperbikeMesh(spec)
        : spec.type === 'heli'
        ? buildHelicopterMesh(spec)
        : buildSculptedCarMesh(specKey);

    built.group.position.set(x, 0, z);
    built.group.rotation.y = rotY;
    scene.add(built.group);

    const v = {
      specKey,
      spec,
      group: built.group,
      wheelMeshes: built.wheelMeshes,
      frontPivots: built.frontPivots,
      brakeLights: built.brakeLights,
      lightBarRed: built.lightBarRed,
      lightBarBlue: built.lightBarBlue,
      mainRotor: built.mainRotor,
      tailRotor: built.tailRotor,
      headlightBeam: built.headlightBeam || null,
      x,
      y: 0,
      z,
      vx: 0,
      vz: 0,
      vy: 0,
      latVel: 0,
      angVel: 0,
      rotY,
      pitch: 0,
      roll: 0,
      speed: role === 'traffic' ? 13 : 0,
      prevSpeed: 0,
      role,
      health: 100,
      nitro: 100,
      airborne: false,
      airTime: 0,
      aiAxis: Math.abs(Math.sin(rotY)) > 0.5 ? 'x' : 'z',
      aiDir: Math.abs(Math.sin(rotY)) > 0.5 ? (Math.sin(rotY) >= 0 ? 1 : -1) : (Math.cos(rotY) >= 0 ? 1 : -1),
      aiSpeed: 13 + Math.random() * 6,
      homeLane: Math.abs(Math.sin(rotY)) > 0.5 ? z : x,
      isBraking: false,
      hornCooldown: 0,
      screechCooldown: 0,
      stunTimer: 0,
      brakeTimer: 0,
      exploded: false,
      explodeRespawn: 0,
    };
    vehicles.push(v);
    return v;
  }

  // ==================== REALISTIC ARTICULATED 3D HUMAN ====================
  function buildArticulatedHuman(jacketColor, shirtColor, pantsColor, isPlayer = false) {
    const root = new THREE.Group();

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdca57a, roughness: 0.62 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.42, metalness: 0.15 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.72 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.78 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.55 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x17141c, roughness: 0.85 });

    // Ground Contact Shadow
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 1.1),
      new THREE.MeshBasicMaterial({ map: softShadowTex, transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.04;
    root.add(shadow);

    // Sculpted Upper Body (Rounded Capsule Torso + Fitted Jacket Collar + Inner Shirt)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.42, 6, 12), jacketMat);
    torso.scale.set(1.18, 1.0, 0.78);
    torso.position.y = 1.32;
    torso.castShadow = true;
    root.add(torso);

    const innerShirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.08), shirtMat);
    innerShirt.position.set(0, 1.35, 0.19);
    root.add(innerShirt);

    // Pelvis / Belt
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.12, 12), shoeMat);
    belt.scale.set(1.12, 1, 0.78);
    belt.position.y = 0.94;
    root.add(belt);

    // Neck & Rounded Anatomical Head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.14, 10), skinMat);
    neck.position.y = 1.72;
    root.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), skinMat);
    head.scale.set(0.92, 1.08, 0.96);
    head.position.y = 1.92;
    head.castShadow = true;
    root.add(head);

    // Styled Hair Cap
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hair.position.set(0, 1.95, -0.02);
    root.add(hair);

    // Aviator Sunglasses (Player)
    if (isPlayer) {
      const shadesMat = new THREE.MeshStandardMaterial({ color: 0x090d14, metalness: 0.9, roughness: 0.08 });
      [-0.068, 0.068].forEach((ox) => {
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.04), shadesMat);
        lens.position.set(ox, 1.93, 0.17);
        root.add(lens);
      });
    }

    // Articulated Arms (Pivoted at Shoulders)
    function makeLimb(r, len, mat, endMat, endScale) {
      const piv = new THREE.Group();
      const seg = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 5, 10), mat);
      seg.position.y = -(len / 2 + r);
      seg.castShadow = true;
      piv.add(seg);
      const end = new THREE.Mesh(new THREE.SphereGeometry(r * endScale, 10, 8), endMat);
      end.position.y = -(len + r * 1.5);
      piv.add(end);
      return piv;
    }

    const leftArm = makeLimb(0.085, 0.44, jacketMat, skinMat, 0.9);
    leftArm.position.set(-0.34, 1.56, 0);
    const rightArm = makeLimb(0.085, 0.44, jacketMat, skinMat, 0.9);
    rightArm.position.set(0.34, 1.56, 0);

    // Weapon Mesh attached to Right Hand (Player)
    let gunMesh = null;
    if (isPlayer) {
      gunMesh = new THREE.Group();
      const gunMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.25 });
      const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.42), gunMat);
      barrel.position.set(0, -0.62, 0.2);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.1), gunMat);
      grip.position.set(0, -0.7, 0.05);
      gunMesh.add(barrel, grip);
      rightArm.add(gunMesh);
    }

    // Articulated Legs (Pivoted at Hips)
    const leftLeg = makeLimb(0.105, 0.62, pantsMat, shoeMat, 1.15);
    leftLeg.position.set(-0.14, 0.9, 0);
    const rightLeg = makeLimb(0.105, 0.62, pantsMat, shoeMat, 1.15);
    rightLeg.position.set(0.14, 0.9, 0);

    root.add(leftArm, rightArm, leftLeg, rightLeg);
    scene.add(root);

    return { group: root, leftArm, rightArm, leftLeg, rightLeg, gunMesh };
  }

  // Badhon's Player Rig (Fitted Obsidian Leather Jacket, Crisp White Shirt, Dark Denim)
  const playerRig = buildArticulatedHuman(0x141923, 0xf8fafc, 0x1e2d44, true);

  const player = {
    x: 112,
    y: 0,
    z: 24,
    vx: 0,
    vz: 0,
    vy: 0,
    rotY: 0,
    health: 100,
    armor: 100,
    wanted: 0,
    wantedDecayTimer: 0,
    vehicle: null,
    weaponIndex: 1, // Start with Tactical Pistol equipped
    fireCooldown: 0,
    interactCooldown: 0,
    walkCycle: 0,
    onGround: true,
    bustedTimer: 0,
    knockdownTimer: 0,
    knockDirX: 0,
    knockDirZ: 1,
    invincibleTimer: 0,
  };

  // ==================== PEDESTRIANS (REALISTIC ARTICULATED NPCs) ====================
  const peds = [];
  function spawnPedestrians() {
    const jackets = [0x1e3a5f, 0x3f4e4f, 0x6b2737, 0x334155, 0x856a5d, 0x2c3639];
    const pants = [0x1e293b, 0x3b3a36, 0x1f2937, 0x475569];
    for (let i = 0; i < 20; i++) {
      const rig = buildArticulatedHuman(
        jackets[i % jackets.length],
        0xe2e8f0,
        pants[i % pants.length],
        false
      );
      const road = ROAD_COORDS[i % ROAD_COORDS.length];
      const side = i % 2 === 0 ? 10.8 : -10.8;
      const z = -125 + Math.random() * 250;
      rig.group.position.set(road + side, 0, z);
      peds.push({
        rig,
        x: road + side,
        y: 0,
        z,
        vx: 0,
        vy: 0,
        vz: 0,
        dir: Math.random() > 0.5 ? 1 : -1,
        speed: 2.3 + Math.random() * 1.2,
        walkPhase: Math.random() * 6,
        fleeTimer: 0,
        knockedTimer: 0,
        knockDirX: 0,
        knockDirZ: 1,
        health: 100,
        respawnTimer: 0,
        homeX: road + side,
      });
    }
  }

  // ==================== POPULATE METROPOLIS ====================
  applySkyTheme('golden');
  buildCityWorld();
  spawnPedestrians();

  // Luxury Fleet Parked Right Outside Ocean Boulevard Start!
  spawnVehicle('vento', 117, 16, 0, 'parked'); // Obsidian Vento V12
  spawnVehicle('bike', 115, 29, 0, 'parked'); // Cobalt Apex R1 Superbike
  spawnVehicle('rosso', 117, 42, Math.PI, 'parked'); // Crimson Rosso GT
  spawnVehicle('suv', 54, 4, Math.PI / 2, 'parked'); // Sovereign Luxury SUV
  spawnVehicle('vento', 49, -24, 0, 'parked'); // Outside Badhon Motors
  spawnVehicle('heli', HELIPAD_POS.x, HELIPAD_POS.z, -Math.PI / 2, 'parked'); // Flyable Executive Chopper!

  // City Traffic
  const trafficTypes = ['cruiser', 'suv', 'rosso', 'cruiser'];
  for (let i = 0; i < 10; i++) {
    const rx = ROAD_COORDS[i % ROAD_COORDS.length];
    const dir = i % 2 === 0 ? 1 : -1;
    const v = spawnVehicle(
      trafficTypes[i % trafficTypes.length],
      rx + dir * 4.2,
      -115 + i * 25,
      dir === 1 ? 0 : Math.PI,
      'traffic'
    );
    v.aiAxis = 'z';
    v.aiDir = dir;
  }
  for (let i = 0; i < 6; i++) {
    const rz = ROAD_COORDS[i % ROAD_COORDS.length];
    const dir = i % 2 === 0 ? 1 : -1;
    const v = spawnVehicle(
      trafficTypes[(i + 1) % trafficTypes.length],
      -100 + i * 35,
      rz - dir * 4.2,
      dir === 1 ? Math.PI / 2 : -Math.PI / 2,
      'traffic'
    );
    v.aiAxis = 'x';
    v.aiDir = dir;
  }

  const policeCars = [];
  function ensurePoliceCount(target) {
    while (policeCars.length < target) {
      const angle = Math.random() * Math.PI * 2;
      const px = THREE.MathUtils.clamp(player.x + Math.cos(angle) * 75, -130, 125);
      const pz = THREE.MathUtils.clamp(player.z + Math.sin(angle) * 75, -130, 125);
      const cop = spawnVehicle('police', px, pz, 0, 'police');
      policeCars.push(cop);
    }
  }
  ensurePoliceCount(2);

  // ==================== MISSIONS SYSTEM ====================
  const MISSION_TEMPLATES = [
    {
      name: 'Ocean Boulevard Grand Prix',
      desc: 'Speed through 4 skyline checkpoints before the timer hits zero!',
      reward: 1800,
      timeLimit: 55,
      checkpoints: [
        [120, -45],
        [120, -120],
        [0, -120],
        [0, 0],
      ],
    },
    {
      name: 'Executive Briefcase Express',
      desc: 'Deliver VIP assets across Downtown straight to Badhon Sky Tower!',
      reward: 2200,
      timeLimit: 52,
      checkpoints: [
        [60, -90],
        [0, -60],
        [-11, -30],
      ],
    },
    {
      name: 'Harbor High-Speed Run',
      desc: 'Clear all 4 metro avenue checkpoints at top speed!',
      reward: 2600,
      timeLimit: 60,
      checkpoints: [
        [-60, 0],
        [-60, 120],
        [60, 120],
        [120, 60],
      ],
    },
  ];

  let missionIndex = 0;
  let activeMission = null;

  const missionMarkerGroup = new THREE.Group();
  const missionBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 20, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xeab308,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    })
  );
  missionBeam.position.y = 10;
  const missionRing = new THREE.Mesh(
    new THREE.RingGeometry(2.4, 3.6, 24),
    new THREE.MeshBasicMaterial({ color: 0xeab308, side: THREE.DoubleSide })
  );
  missionRing.rotation.x = -Math.PI / 2;
  missionRing.position.y = 0.2;
  missionMarkerGroup.add(missionBeam, missionRing);
  scene.add(missionMarkerGroup);

  const missionStartPos = { x: 120, z: 0 };
  missionMarkerGroup.position.set(missionStartPos.x, 0, missionStartPos.z);

  function startNextMission() {
    const tpl = MISSION_TEMPLATES[missionIndex % MISSION_TEMPLATES.length];
    activeMission = { template: tpl, step: 0, timeLeft: tpl.timeLimit };
    const cp = tpl.checkpoints[0];
    missionMarkerGroup.position.set(cp[0], 0, cp[1]);
    missionBeam.material.color.setHex(0x38bdf8);
    missionRing.material.color.setHex(0x38bdf8);
    showBanner(tpl.name.toUpperCase(), `${tpl.desc} (Reward: $${tpl.reward.toLocaleString()})`, 3200);
    window.ViceAudio.playClick();
    updateMissionHUD();
  }

  function updateMissionHUD() {
    if (activeMission) {
      const total = activeMission.template.checkpoints.length;
      dom.hudMissionTitle.textContent = `🏁 ${activeMission.template.name.toUpperCase()}`;
      dom.hudMissionDesc.textContent = `Checkpoint ${activeMission.step + 1}/${total} — Follow the blue beacon on radar!`;
      dom.hudMissionTimer.classList.remove('hidden');
      const s = Math.max(0, Math.ceil(activeMission.timeLeft));
      dom.hudMissionTimer.textContent = `⏱ 00:${String(s).padStart(2, '0')}`;
    } else {
      dom.hudMissionTitle.textContent = 'MISSION READY';
      dom.hudMissionDesc.textContent =
        'Enter the gold beam on Ocean Blvd for a Mission, or fly the Chopper on the Beach Helipad!';
      dom.hudMissionTimer.classList.add('hidden');
    }
  }

  // ==================== PARTICLES & BULLET TRACERS ====================
  const particleGeo = new THREE.BoxGeometry(0.38, 0.38, 0.38);
  function emitParticle(x, y, z, vx, vy, vz, colorHex, life = 0.45) {
    if (particles.length > 100) return;
    const m = new THREE.Mesh(
      particleGeo,
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 })
    );
    m.position.set(x, y, z);
    scene.add(m);
    particles.push({ mesh: m, vx, vy, vz, life, maxLife: life });
  }

  function spawnTracer(start, end) {
    const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const mat = new THREE.LineBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.95 });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    tracers.push({ line, life: 0.08 });
  }

  function fireActiveWeapon() {
    if (gameMode !== 'playing' || player.vehicle || player.fireCooldown > 0 || player.knockdownTimer > 0) return;
    const w = WEAPONS[player.weaponIndex];
    player.fireCooldown = w.cooldown;

    // Face camera forward direction when attacking/shooting
    const dirX = -Math.sin(camYaw);
    const dirZ = -Math.cos(camYaw);
    player.rotY = Math.atan2(dirX, dirZ);

    if (w.id === 'fist') {
      window.ViceAudio.playPunch();
      playerRig.rightArm.rotation.x = -1.6;
      for (const v of vehicles) {
        if (v.exploded) continue;
        if (Math.hypot(v.x - player.x, v.z - player.z) < w.range) {
          v.health = Math.max(0, v.health - 12);
          window.ViceAudio.playCrash(0.5);
          addCameraShake(0.18);
          if (v.specKey === 'police') addWanted(1);
          if (v.health <= 0) triggerVehicleExplosion(v);
        }
      }
      for (const p of peds) {
        if (p.respawnTimer > 0) continue;
        if (Math.hypot(p.x - player.x, p.z - player.z) < w.range * 0.75) {
          knockdownPed(p, dirX, dirZ, 9, 45, true);
        }
      }
      return;
    }

    window.ViceAudio.playGunshot(w.heavy);
    addCameraShake(w.heavy ? 0.14 : 0.08);
    const origin = new THREE.Vector3(player.x + dirX * 0.6, player.y + 1.48, player.z + dirZ * 0.6);
    emitParticle(origin.x, origin.y, origin.z, dirX * 2, 0.5, dirZ * 2, 0xfde047, 0.08);

    // Raycast against buildings first so bullets cannot shoot through skyscrapers
    let hitDist = w.range;
    let hitType = 'none';
    let hitVehicle = null;
    let hitPed = null;

    for (let i = 0; i < buildingColliders.length; i++) {
      const b = buildingColliders[i];
      const tMinX = dirX !== 0 ? (b.minX - origin.x) / dirX : origin.x >= b.minX && origin.x <= b.maxX ? -Infinity : Infinity;
      const tMaxX = dirX !== 0 ? (b.maxX - origin.x) / dirX : origin.x >= b.minX && origin.x <= b.maxX ? Infinity : -Infinity;
      const tMinZ = dirZ !== 0 ? (b.minZ - origin.z) / dirZ : origin.z >= b.minZ && origin.z <= b.maxZ ? -Infinity : Infinity;
      const tMaxZ = dirZ !== 0 ? (b.maxZ - origin.z) / dirZ : origin.z >= b.minZ && origin.z <= b.maxZ ? Infinity : -Infinity;
      const tEnter = Math.max(Math.min(tMinX, tMaxX), Math.min(tMinZ, tMaxZ));
      const tExit = Math.min(Math.max(tMinX, tMaxX), Math.max(tMinZ, tMaxZ));
      if (tExit >= 0 && tEnter <= tExit && tEnter > 0 && tEnter < hitDist) {
        hitDist = tEnter;
        hitType = 'wall';
      }
    }

    // Raycast against vehicles (accurate OBB projection)
    for (const v of vehicles) {
      if (v.exploded) continue;
      const toX = v.x - origin.x;
      const toZ = v.z - origin.z;
      const proj = toX * dirX + toZ * dirZ;
      if (proj > 0 && proj < hitDist) {
        const px = origin.x + dirX * proj;
        const pz = origin.z + dirZ * proj;
        const obb = getVehicleOBB(v);
        const test = resolveCircleVsOBB(px, pz, 0.45, obb);
        if (test.hit) {
          hitDist = Math.max(0.5, proj - obb.hl * 0.4);
          hitVehicle = v;
          hitPed = null;
          hitType = 'vehicle';
        }
      }
    }

    // Raycast against pedestrians
    for (const p of peds) {
      if (p.respawnTimer > 0) continue;
      const toX = p.x - origin.x;
      const toZ = p.z - origin.z;
      const proj = toX * dirX + toZ * dirZ;
      if (proj > 0 && proj < hitDist) {
        const perp = Math.abs(toX * -dirZ + toZ * dirX);
        if (perp < 0.72) {
          hitDist = proj;
          hitPed = p;
          hitVehicle = null;
          hitType = 'ped';
        }
      }
    }

    const endPt = new THREE.Vector3(origin.x + dirX * hitDist, origin.y - 0.1, origin.z + dirZ * hitDist);
    spawnTracer(origin, endPt);

    if (hitType === 'wall') {
      emitParticle(endPt.x, endPt.y, endPt.z, -dirX * 3 + (Math.random() - 0.5) * 3, 2.5, -dirZ * 3 + (Math.random() - 0.5) * 3, 0xcbd5e1, 0.28);
    } else if (hitVehicle) {
      hitVehicle.health = Math.max(0, hitVehicle.health - w.damage);
      emitParticle(endPt.x, endPt.y, endPt.z, (Math.random() - 0.5) * 6, 4, (Math.random() - 0.5) * 6, 0xfacc15, 0.35);
      // Panic traffic driver when shot!
      if (hitVehicle.role === 'traffic') {
        hitVehicle.aiSpeed = Math.min(28, hitVehicle.aiSpeed + 7);
        hitVehicle.brakeTimer = 0;
      }
      if (hitVehicle.specKey === 'police') addWanted(1);
      if (hitVehicle.health <= 0) {
        triggerVehicleExplosion(hitVehicle);
      }
    } else if (hitPed) {
      knockdownPed(hitPed, dirX, dirZ, 7, w.damage * 1.4, true);
    }

    // Scare nearby pedestrians
    for (const p of peds) {
      if (p.respawnTimer <= 0 && Math.hypot(p.x - player.x, p.z - player.z) < 28) p.fleeTimer = 6;
    }
  }

  // ==================== INPUT, CAMERA MODES & UI STATE ====================
  const keys = {};
  const CAM_MODES = ['CHASE', 'CLOSE', 'HOOD'];
  let camModeIdx = 0;
  let camYaw = 0;
  let camPitch = 0.24;
  let isDragging = false;
  let dragMoved = false;
  let mouseDownPos = { x: 0, y: 0 };
  let lastMouseX = 0;
  let lastMouseY = 0;
  let isMouseFiring = false;

  let gameMode = 'menu';
  let bannerTimer = null;
  let incomeTimer = 0;
  let payNSprayCooldown = 0;

  function showBanner(title, sub, duration = 2600) {
    dom.bannerTitle.textContent = title;
    dom.bannerSub.textContent = sub;
    dom.centerBanner.classList.remove('hidden');
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => dom.centerBanner.classList.add('hidden'), duration);
  }

  function showRadioToast(name) {
    dom.radioStationName.textContent = name;
    dom.radioToast.classList.remove('hidden');
    clearTimeout(showRadioToast._t);
    showRadioToast._t = setTimeout(() => dom.radioToast.classList.add('hidden'), 2600);
  }

  function addCash(amount) {
    saveData.cash = Math.max(0, Math.round(saveData.cash + amount));
    persistSave();
    updateHUDStats();
  }

  function getPassiveIncome() {
    return PROPERTY_DEFS.reduce(
      (sum, p) => (saveData.ownedProperties.includes(p.id) ? sum + p.income : sum),
      0
    );
  }

  function addWanted(delta) {
    const prev = player.wanted;
    player.wanted = Math.min(5, Math.max(0, player.wanted + delta));
    if (player.wanted > prev) {
      player.wantedDecayTimer = 18;
      ensurePoliceCount(Math.min(5, 1 + player.wanted));
    }
    updateHUDStats();
  }

  function buyProperty(propId) {
    const def = PROPERTY_DEFS.find((p) => p.id === propId);
    if (!def || saveData.ownedProperties.includes(def.id)) return false;
    if (saveData.cash < def.cost) {
      showBanner('INSUFFICIENT FUNDS', `Need $${def.cost.toLocaleString()} for ${def.name}`, 2200);
      return false;
    }
    saveData.cash -= def.cost;
    saveData.ownedProperties.push(def.id);
    persistSave();
    refreshPropertyVisuals();
    updateHUDStats();
    renderEmpireModal();
    window.ViceAudio.playPropertyBought();

    if (saveData.ownedProperties.length === PROPERTY_DEFS.length) {
      showBanner(
        `👑 ${saveData.ownerName.toUpperCase()} OWNS THE METROPOLIS!`,
        '100% Empire Complete — All 5 Luxury Landmarks Owned!',
        5000
      );
    } else {
      showBanner(
        '🏢 PROPERTY ACQUIRED',
        `${def.name} — Owned by ${saveData.ownerName} (+$${def.income}/15s)`,
        3400
      );
    }
    return true;
  }

  function findNearestVehicle(maxDist = 6.8) {
    let best = null;
    let bestD = maxDist;
    for (const v of vehicles) {
      if (v === player.vehicle) continue;
      const d = Math.hypot(v.x - player.x, v.z - player.z);
      if (d < bestD && Math.abs(v.y - player.y) < 4) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  function findNearestProperty(maxDist = 6.8) {
    for (const po of propertyObjects) {
      if (Math.hypot(po.def.beaconX - player.x, po.def.beaconZ - player.z) < maxDist) return po.def;
    }
    return null;
  }

  // ==================== RELIABLE ENTER & EXIT VEHICLE (F or E) ====================
  function exitCurrentVehicle() {
    if (!player.vehicle) return;
    const v = player.vehicle;

    // If helicopter is high in the sky, descend softly or step out safely
    if (v.spec.type === 'heli' && v.y > 4.5) {
      showBanner('🚁 LAND FIRST', 'Hold [C] to descend near the ground before exiting!', 1800);
      return;
    }

    v.role = v.specKey === 'police' ? 'police' : 'parked';
    v.speed *= 0.2;

    // Place Badhon safely to the left driver's side with collision check
    const offset = v.spec.width * 0.5 + 1.15;
    const tryLeftX = v.x - Math.cos(v.rotY) * offset;
    const tryLeftZ = v.z + Math.sin(v.rotY) * offset;
    let res = resolveWorldCollision(tryLeftX, tryLeftZ, 0.65, v.y, null);
    if (res.hit) {
      // Fallback to right side if driver door is against a wall
      const tryRightX = v.x + Math.cos(v.rotY) * offset;
      const tryRightZ = v.z - Math.sin(v.rotY) * offset;
      res = resolveWorldCollision(tryRightX, tryRightZ, 0.65, v.y, null);
    }

    player.x = res.x;
    player.z = res.z;
    player.y = Math.max(0, v.y);
    player.vx = 0;
    player.vz = 0;
    player.vy = 0;
    player.vehicle = null;
    playerRig.group.visible = true;
    player.interactCooldown = 0.35;

    window.ViceAudio.playDoor();
    updateHUDStats();
  }

  function handleInteract() {
    if (gameMode !== 'playing' || player.interactCooldown > 0) return;

    // 1. EXIT VEHICLE if currently driving/flying
    if (player.vehicle) {
      exitCurrentVehicle();
      return;
    }

    // 2. BUY NEARBY PROPERTY if standing on a gold marker
    const nearProp = findNearestProperty(6.8);
    if (nearProp && !saveData.ownedProperties.includes(nearProp.id)) {
      buyProperty(nearProp.id);
      player.interactCooldown = 0.35;
      return;
    }

    // 3. ENTER NEAREST VEHICLE
    const nearCar = findNearestVehicle(7.2);
    if (nearCar) {
      if (nearCar.specKey === 'police') {
        addWanted(1);
        showBanner('🚓 POLICE INTERCEPTOR STOLEN', 'Wanted Level Increased!', 2000);
      }
      player.vehicle = nearCar;
      nearCar.role = 'player';
      nearCar.speed = 0;
      playerRig.group.visible = nearCar.spec.type === 'bike';
      camYaw = nearCar.rotY + Math.PI;
      player.interactCooldown = 0.35;

      window.ViceAudio.playDoor();
      showRadioToast(window.ViceAudio.getStationName());
      if (nearCar.spec.type === 'heli') {
        showBanner('🚁 CHOPPER ONLINE', 'Hold [SPACE] to Fly Up · [C] Descend · [WASD] Fly · [F] Exit on Ground', 3400);
      }
      updateHUDStats();
    }
  }

  // ==================== REALISTIC OBB & SAT COLLISION ENGINE ====================
  function getVehicleOBB(v) {
    const fx = Math.sin(v.rotY);
    const fz = Math.cos(v.rotY);
    const rx = Math.cos(v.rotY);
    const rz = -Math.sin(v.rotY);
    return {
      x: v.x,
      z: v.z,
      fx,
      fz,
      rx,
      rz,
      hw: v.spec.width * 0.5,
      hl: v.spec.length * 0.5,
      height: v.spec.height || 1.55,
      mass: v.spec.mass || 1.6,
    };
  }

  function resolveCircleVsOBB(cx, cz, cr, obb) {
    const dx = cx - obb.x;
    const dz = cz - obb.z;
    const localF = dx * obb.fx + dz * obb.fz;
    const localR = dx * obb.rx + dz * obb.rz;

    const clampedF = Math.max(-obb.hl, Math.min(obb.hl, localF));
    const clampedR = Math.max(-obb.hw, Math.min(obb.hw, localR));
    const diffF = localF - clampedF;
    const diffR = localR - clampedR;

    if (diffF === 0 && diffR === 0) {
      // Circle center is inside OBB — push cleanly out through the nearest side
      const penF = obb.hl - Math.abs(localF);
      const penR = obb.hw - Math.abs(localR);
      if (penR < penF) {
        const s = localR >= 0 ? 1 : -1;
        return { hit: true, nx: obb.rx * s, nz: obb.rz * s, pen: penR + cr, localF, localR };
      }
      const s = localF >= 0 ? 1 : -1;
      return { hit: true, nx: obb.fx * s, nz: obb.fz * s, pen: penF + cr, localF, localR };
    }

    const distSq = diffF * diffF + diffR * diffR;
    if (distSq >= cr * cr) return { hit: false };

    const dist = Math.sqrt(distSq) || 0.0001;
    const nf = diffF / dist;
    const nr = diffR / dist;
    return {
      hit: true,
      nx: obb.fx * nf + obb.rx * nr,
      nz: obb.fz * nf + obb.rz * nr,
      pen: cr - dist,
      localF,
      localR,
    };
  }

  function resolveOBBvsOBB(a, b) {
    const axes = [
      [a.fx, a.fz],
      [a.rx, a.rz],
      [b.fx, b.fz],
      [b.rx, b.rz],
    ];
    let minOverlap = Infinity;
    let bestNx = 0;
    let bestNz = 0;
    const dcx = a.x - b.x;
    const dcz = a.z - b.z;

    for (let i = 0; i < 4; i++) {
      const ax = axes[i][0];
      const az = axes[i][1];
      const projA = a.hl * Math.abs(a.fx * ax + a.fz * az) + a.hw * Math.abs(a.rx * ax + a.rz * az);
      const projB = b.hl * Math.abs(b.fx * ax + b.fz * az) + b.hw * Math.abs(b.rx * ax + b.rz * az);
      const centerDist = Math.abs(dcx * ax + dcz * az);
      const overlap = projA + projB - centerDist;
      if (overlap <= 0) return { hit: false };
      if (overlap < minOverlap) {
        minOverlap = overlap;
        bestNx = ax;
        bestNz = az;
      }
    }

    // Orient normal from B toward A
    if (dcx * bestNx + dcz * bestNz < 0) {
      bestNx = -bestNx;
      bestNz = -bestNz;
    }
    return {
      hit: true,
      nx: bestNx,
      nz: bestNz,
      pen: minOverlap,
      contactX: (a.x + b.x) * 0.5,
      contactZ: (a.z + b.z) * 0.5,
    };
  }

  function getRampSurfaceInfo(x, z, currentY) {
    let bestY = 0;
    let onRamp = null;
    let rampSlopePitch = 0;
    for (let i = 0; i < stuntRamps.length; i++) {
      const r = stuntRamps[i];
      const fx = Math.sin(r.rotY);
      const fz = Math.cos(r.rotY);
      const rx = Math.cos(r.rotY);
      const rz = -Math.sin(r.rotY);
      const dx = x - r.x;
      const dz = z - r.z;
      const localZ = dx * fx + dz * fz; // +6 is low ground entry, -6 is high launch lip
      const localX = dx * rx + dz * rz;
      if (Math.abs(localX) < r.width * 0.5 + 0.35 && Math.abs(localZ) < r.length * 0.5 + 0.35) {
        const t = THREE.MathUtils.clamp((r.length * 0.5 - localZ) / r.length, 0, 1);
        const h = t * r.maxHeight;
        if (currentY >= h - 0.9) {
          if (h > bestY) {
            bestY = h;
            onRamp = { ramp: r, localZ, localX, t, height: h };
            rampSlopePitch = 0.26;
          }
        }
      }
    }
    return { y: bestY, onRamp, rampSlopePitch };
  }

  function getSurfaceHeight(x, z, radius, currentY, ignoreVehicle = null) {
    const rampInfo = getRampSurfaceInfo(x, z, currentY);
    let maxY = rampInfo.y;

    // Allow jumping and standing on top of vehicles instead of clipping through roofs!
    if (currentY > 0.35) {
      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        if (v === ignoreVehicle || v.exploded) continue;
        if (Math.abs(v.x - x) > 6 || Math.abs(v.z - z) > 6) continue;
        const obb = getVehicleOBB(v);
        const roofY = v.y + obb.height;
        if (currentY >= roofY - 0.65) {
          const hit = resolveCircleVsOBB(x, z, radius * 0.5, obb);
          if (hit.hit && roofY > maxY) {
            maxY = roofY;
          }
        }
      }
    }
    return { y: maxY, onRamp: rampInfo.onRamp };
  }

  function resolveWorldCollision(x, z, radius, yHeight = 0, hittingVehicle = null) {
    let rx = x;
    let rz = z;
    let hit = false;
    let hitProp = false;

    // 1. Buildings (respecting actual skyscraper height!)
    for (let i = 0; i < buildingColliders.length; i++) {
      const b = buildingColliders[i];
      if (yHeight >= (b.height || 30)) continue;
      const closestX = Math.max(b.minX, Math.min(rx, b.maxX));
      const closestZ = Math.max(b.minZ, Math.min(rz, b.maxZ));
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        hit = true;
        const dist = Math.sqrt(distSq) || 0.001;
        const push = radius - dist;
        if (distSq > 0.0001) {
          rx += (dx / dist) * push;
          rz += (dz / dist) * push;
        } else {
          const dl = Math.abs(rx - b.minX);
          const dr = Math.abs(b.maxX - rx);
          const dt = Math.abs(rz - b.minZ);
          const db = Math.abs(b.maxZ - rz);
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) rx = b.minX - radius;
          else if (m === dr) rx = b.maxX + radius;
          else if (m === dt) rz = b.minZ - radius;
          else rz = b.maxZ + radius;
        }
      }
    }

    // 2. Solid Street Props (Palm Trees, Traffic Light Poles, Pay-N-Spray Pillars)
    for (let i = 0; i < propColliders.length; i++) {
      const p = propColliders[i];
      if (p.knocked || yHeight >= p.height) continue;
      const dx = rx - p.x;
      const dz = rz - p.z;
      const minDist = radius + p.r;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        const vSpeed = hittingVehicle ? Math.hypot(hittingVehicle.vx || 0, hittingVehicle.vz || 0, hittingVehicle.speed || 0) : 0;
        if (p.kind === 'pole' && hittingVehicle && vSpeed > 13) {
          // Knock down street light pole realistically!
          p.knocked = true;
          const d = Math.sqrt(distSq) || 1;
          p.fallDirX = -dx / d;
          p.fallDirZ = -dz / d;
          window.ViceAudio.playCrash(0.55);
          if (hittingVehicle === player.vehicle) addCameraShake(0.32);
          for (let k = 0; k < 5; k++) {
            emitParticle(p.x, 1.5, p.z, (Math.random() - 0.5) * 7, 3 + Math.random() * 4, (Math.random() - 0.5) * 7, 0xfacc15, 0.4);
          }
          continue;
        }
        hit = true;
        hitProp = true;
        const dist = Math.sqrt(distSq) || 0.001;
        const push = minDist - dist;
        rx += (dx / dist) * push;
        rz += (dz / dist) * push;
      }
    }

    // 3. Solid Back/Sides of Stunt Ramps when on ground level
    for (let i = 0; i < stuntRamps.length; i++) {
      const r = stuntRamps[i];
      const fx = Math.sin(r.rotY);
      const fz = Math.cos(r.rotY);
      const rRightX = Math.cos(r.rotY);
      const rRightZ = -Math.sin(r.rotY);
      const dx = rx - r.x;
      const dz = rz - r.z;
      const localZ = dx * fx + dz * fz;
      const localX = dx * rRightX + dz * rRightZ;
      const hw = r.width * 0.5;
      const hl = r.length * 0.5;
      if (Math.abs(localX) < hw + radius && Math.abs(localZ) < hl + radius) {
        const t = THREE.MathUtils.clamp((hl - localZ) / r.length, 0, 1);
        const h = t * r.maxHeight;
        // Block hitting the tall underside/back wall (when below ramp deck)
        if (yHeight < h - 0.95) {
          hit = true;
          const penSide = hw + radius - Math.abs(localX);
          const penBack = hl + radius - Math.abs(localZ);
          if (penSide < penBack) {
            const s = localX >= 0 ? 1 : -1;
            rx += rRightX * s * penSide;
            rz += rRightZ * s * penSide;
          } else {
            const s = localZ >= 0 ? 1 : -1;
            rx += fx * s * penBack;
            rz += fz * s * penBack;
          }
        }
      }
    }

    rx = THREE.MathUtils.clamp(rx, WORLD_MIN_X, WORLD_MAX_X);
    rz = THREE.MathUtils.clamp(rz, WORLD_MIN_Z, WORLD_MAX_Z);
    return { x: rx, z: rz, hit, hitProp };
  }

  // Backward-compatible alias
  function resolveBuildingCollision(x, z, radius, yHeight = 0) {
    return resolveWorldCollision(x, z, radius, yHeight, null);
  }

  function triggerVehicleExplosion(v) {
    if (v.exploded) return;
    v.exploded = true;
    v.explodeRespawn = 14;
    v.health = 0;
    v.speed = 0;
    v.vx = 0;
    v.vz = 0;
    window.ViceAudio.playExplosion();
    addCameraShake(1.3);
    addWanted(1);

    for (let i = 0; i < 24; i++) {
      emitParticle(
        v.x + (Math.random() - 0.5) * 2.5,
        v.y + 1.0 + Math.random() * 1.4,
        v.z + (Math.random() - 0.5) * 2.5,
        (Math.random() - 0.5) * 18,
        5 + Math.random() * 12,
        (Math.random() - 0.5) * 18,
        i % 3 === 0 ? 0xf97316 : i % 3 === 1 ? 0xfacc15 : 0x334155,
        0.95
      );
    }

    // Blast shockwave knocks back player or nearby peds
    if (player.vehicle === v) {
      damagePlayer(200);
      return;
    }
    const pdx = player.x - v.x;
    const pdz = player.z - v.z;
    const pDist = Math.hypot(pdx, pdz);
    if (!player.vehicle && pDist < 11) {
      const inv = 1 / (pDist || 1);
      knockdownPlayer(pdx * inv, pdz * inv, 14, Math.round((11 - pDist) * 5));
    }
    for (const p of peds) {
      if (p.respawnTimer > 0) continue;
      const dx = p.x - v.x;
      const dz = p.z - v.z;
      const d = Math.hypot(dx, dz);
      if (d < 12) {
        knockdownPed(p, dx / (d || 1), dz / (d || 1), 15, 100, true);
      }
    }
  }

  function knockdownPlayer(dirX, dirZ, force, damage) {
    if (player.vehicle || player.invincibleTimer > 0) return;
    const len = Math.hypot(dirX, dirZ) || 1;
    const nx = dirX / len;
    const nz = dirZ / len;
    player.vx = nx * Math.min(18, Math.max(5.5, force));
    player.vz = nz * Math.min(18, Math.max(5.5, force));
    player.vy = Math.min(7.2, 2.8 + force * 0.22);
    player.onGround = false;
    player.knockdownTimer = Math.min(1.45, 0.55 + force * 0.045);
    player.knockDirX = nx;
    player.knockDirZ = nz;
    player.invincibleTimer = 0.65;
    window.ViceAudio.playImpactThud(Math.min(1.6, force / 10));
    addCameraShake(Math.min(0.95, 0.28 + force * 0.035));
    if (damage > 0) {
      triggerDamageFlash(Math.min(0.95, 0.4 + damage * 0.02));
      damagePlayer(damage);
    }
  }

  function knockdownPed(p, dirX, dirZ, force, damage, byPlayer) {
    if (p.respawnTimer > 0) return;
    const len = Math.hypot(dirX, dirZ) || 1;
    const nx = dirX / len;
    const nz = dirZ / len;
    p.vx = nx * Math.min(17, Math.max(4.5, force));
    p.vz = nz * Math.min(17, Math.max(4.5, force));
    p.vy = Math.min(6.8, 2.6 + force * 0.2);
    p.knockedTimer = Math.max(p.knockedTimer, 2.2);
    p.knockDirX = nx;
    p.knockDirZ = nz;
    p.health -= damage;
    window.ViceAudio.playImpactThud(Math.min(1.2, force / 10));
    if (byPlayer && damage >= 18) {
      addWanted(1);
    }
    if (p.health <= 0) {
      p.respawnTimer = 14;
      p.rig.group.visible = false;
      if (byPlayer && Math.random() < 0.65) {
        const drop = 45 + Math.floor(Math.random() * 85);
        addCash(drop);
        window.ViceAudio.playCash();
      }
    }
  }

  function getDistrictName(x, z) {
    if (x > 138) return 'COASTAL BEACH';
    if (x > 95) return z > 0 ? 'OCEAN BOULEVARD' : 'NORTH POINT';
    if (x > 0) return z > 0 ? 'BAYFRONT MARINA' : 'MIDTOWN PLAZA';
    return z > 0 ? 'HARBOR WEST' : 'DOWNTOWN BADHON';
  }

  // ==================== HUD & MODAL RENDERING ====================
  function updateHUDStats() {
    const owner = saveData.ownerName || 'Badhon';
    dom.hudOwnerName.textContent = owner.toUpperCase();
    dom.pauseOwnerName.textContent = owner;
    dom.ownerModalTitle.textContent = `${owner}'s Boss Panel`;

    const pct = Math.round((saveData.ownedProperties.length / PROPERTY_DEFS.length) * 100);
    dom.hudEmpirePct.textContent = `${pct}%`;
    dom.hudCash.textContent = '$' + String(Math.floor(saveData.cash)).padStart(8, '0');
    dom.hudIncomeRate.textContent = `+$${getPassiveIncome().toLocaleString()} / 15s empire income`;

    dom.hudHealthFill.style.width = `${Math.max(0, player.health)}%`;
    dom.hudHealthNum.textContent = Math.round(player.health);
    dom.hudArmorFill.style.width = `${Math.max(0, player.armor)}%`;
    dom.hudArmorNum.textContent = Math.round(player.armor);
    dom.hudCamMode.textContent = `CAM: ${CAM_MODES[camModeIdx]}`;

    const stars = dom.hudWantedStars.querySelectorAll('.star');
    stars.forEach((el, idx) => el.classList.toggle('active', idx < player.wanted));

    const w = WEAPONS[player.weaponIndex];
    dom.hudWeaponIcon.textContent = w.icon;
    dom.hudWeaponName.textContent = w.name;
    if (playerRig.gunMesh) playerRig.gunMesh.visible = w.id !== 'fist';

    const inVeh = !!player.vehicle;
    dom.btnExitVehicle.classList.toggle('hidden', !inVeh);
    dom.weaponPill.classList.toggle('hidden', inVeh);
    dom.crosshair.classList.toggle('hidden', inVeh || w.id === 'fist' || gameMode !== 'playing');

    if (inVeh) {
      dom.speedoWrap.classList.remove('hidden');
      dom.footHint.classList.add('hidden');
      dom.hudVehicleName.textContent = player.vehicle.spec.name.toUpperCase();
      dom.hudVehHp.textContent = `HP ${Math.round(player.vehicle.health)}%`;
      if (player.vehicle.spec.type === 'heli') {
        dom.hudSpeedUnit.textContent = 'ALT / KTS';
        dom.nitroLabel.textContent = 'ROTOR POWER';
        dom.vehicleHint.innerHTML =
          '<kbd>F</kbd>/<kbd>E</kbd> Exit · <kbd>Space</kbd> Up · <kbd>C</kbd> Down · <kbd>WASD</kbd> Fly';
      } else {
        dom.hudSpeedUnit.textContent = 'KM/H';
        dom.nitroLabel.textContent = 'TURBO [SHIFT]';
        dom.vehicleHint.innerHTML =
          '<kbd>F</kbd>/<kbd>E</kbd> Exit · <kbd>Space</kbd> Drift · <kbd>H</kbd> Horn · <kbd>V</kbd> Cam';
      }
    } else {
      dom.speedoWrap.classList.add('hidden');
      dom.footHint.classList.remove('hidden');
    }

    dom.menuCash.textContent = '$' + saveData.cash.toLocaleString();
    dom.menuEmpire.textContent = `${saveData.ownedProperties.length} / ${PROPERTY_DEFS.length}`;
  }

  function renderEmpireModal() {
    dom.empireList.innerHTML = '';
    const owner = saveData.ownerName || 'Badhon';
    PROPERTY_DEFS.forEach((def) => {
      const owned = saveData.ownedProperties.includes(def.id);
      const item = document.createElement('div');
      item.className = 'empire-item' + (owned ? ' owned' : '');
      item.innerHTML = `
        <div class="empire-item-info">
          <strong>${owned ? '👑 ' : '🏢 '}${def.name}</strong>
          <small>${def.district} · Passive Income: +$${def.income.toLocaleString()} / 15s</small>
        </div>
        <div class="empire-item-actions">
          <button type="button" class="btn-warp-prop" data-warp="${def.id}">📍 Go</button>
          ${
            owned
              ? `<span class="owned-tag">OWNED BY ${owner.toUpperCase()}</span>`
              : `<button type="button" class="btn-buy-prop" data-buy="${def.id}" ${
                  saveData.cash < def.cost ? 'disabled' : ''
                }>Buy $${def.cost.toLocaleString()}</button>`
          }
        </div>
      `;
      dom.empireList.appendChild(item);
    });

    const pct = Math.round((saveData.ownedProperties.length / PROPERTY_DEFS.length) * 100);
    dom.modalEmpirePct.textContent = `${pct}% (${saveData.ownedProperties.length}/${PROPERTY_DEFS.length})`;
    dom.modalIncomeRate.textContent = `$${getPassiveIncome().toLocaleString()} / 15s`;

    dom.empireList.querySelectorAll('[data-buy]').forEach((btn) => {
      btn.addEventListener('click', () => buyProperty(btn.getAttribute('data-buy')));
    });
    dom.empireList.querySelectorAll('[data-warp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const def = PROPERTY_DEFS.find((p) => p.id === btn.getAttribute('data-warp'));
        if (!def) return;
        teleportPlayer(def.beaconX, def.beaconZ + 4);
        closeModals();
        showBanner('📍 ARRIVED', def.name, 1800);
      });
    });
  }

  function teleportPlayer(x, z) {
    if (player.vehicle) {
      player.vehicle.x = x;
      player.vehicle.z = z;
      player.vehicle.y = 0;
      player.vehicle.speed = 0;
    }
    player.x = x;
    player.z = z;
    player.y = 0;
  }

  function closeModals() {
    dom.empireOverlay.classList.add('hidden');
    dom.ownerOverlay.classList.add('hidden');
    dom.pauseOverlay.classList.add('hidden');
    if (gameMode === 'modal' || gameMode === 'paused') {
      gameMode = 'playing';
      window.ViceAudio.setPlaying(true);
      updateHUDStats();
    }
  }

  function triggerEnd(type, reason) {
    gameMode = 'ended';
    window.ViceAudio.setPlaying(false);
    window.ViceAudio.playWasted();
    dom.crosshair.classList.add('hidden');
    dom.endTitle.textContent = type;
    dom.endReason.textContent = reason;
    dom.endOverlay.classList.remove('hidden');
  }

  function respawnPlayer() {
    if (player.vehicle) {
      player.vehicle.role = 'parked';
      player.vehicle = null;
      playerRig.group.visible = true;
    }
    player.x = 112;
    player.z = 24;
    player.y = 0;
    player.vx = 0;
    player.vz = 0;
    player.vy = 0;
    player.knockdownTimer = 0;
    player.invincibleTimer = 1.5;
    playerRig.group.rotation.set(0, 0, 0);
    player.health = 100;
    player.armor = 100;
    player.wanted = 0;
    player.bustedTimer = 0;
    addCash(-Math.min(200, saveData.cash));
    dom.endOverlay.classList.add('hidden');
    gameMode = 'playing';
    window.ViceAudio.setPlaying(true);
    updateHUDStats();
  }

  // ==================== SOLID PLAYER-VS-VEHICLE COLLISION ====================
  function resolvePlayerVsVehicles(dt) {
    if (player.vehicle) return;
    const playerRadius = 0.56;
    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      if (v.exploded) continue;
      const obb = getVehicleOBB(v);
      // Skip side collision if player is standing cleanly ON TOP of the car roof!
      if (player.y >= v.y + obb.height - 0.35) continue;
      if (player.y + 1.85 < v.y) continue;

      const hit = resolveCircleVsOBB(player.x, player.z, playerRadius, obb);
      if (!hit.hit) continue;

      // Always separate player cleanly OUTSIDE the vehicle's oriented hull — NEVER clip/drive over!
      player.x += hit.nx * (hit.pen + 0.03);
      player.z += hit.nz * (hit.pen + 0.03);

      // Compute vehicle's velocity vector toward player along contact normal
      const vVelX = Math.sin(v.rotY) * (v.speed || 0) + (v.vx || 0);
      const vVelZ = Math.cos(v.rotY) * (v.speed || 0) + (v.vz || 0);
      const approachSpeed = vVelX * hit.nx + vVelZ * hit.nz;
      const absVSpeed = Math.hypot(vVelX, vVelZ);

      if (approachSpeed > 3.2 || (absVSpeed > 5.0 && hit.localF > obb.hl * 0.35)) {
        // Real vehicle impact! Knock player back, slam car's brakes & honk!
        const impactSpeed = Math.max(approachSpeed, absVSpeed * 0.85);
        const knockDmg = Math.round(THREE.MathUtils.clamp(impactSpeed * 1.45, 5, 42));
        knockdownPlayer(hit.nx * 0.75 + (vVelX / (absVSpeed || 1)) * 0.45, hit.nz * 0.75 + (vVelZ / (absVSpeed || 1)) * 0.45, impactSpeed * 0.92, knockDmg);

        // Emergency braking reaction on the car that hit you
        if (v.role === 'traffic') {
          v.speed *= 0.22;
          v.brakeTimer = 2.0;
          v.isBraking = true;
          if (v.hornCooldown <= 0) {
            window.ViceAudio.playTrafficHorn(3);
            v.hornCooldown = 2.4;
          }
          if (v.screechCooldown <= 0) {
            window.ViceAudio.playTireScreech(0.95);
            v.screechCooldown = 1.6;
          }
        } else if (v.role === 'police') {
          v.speed *= 0.45;
          if (player.wanted > 0) v.brakeTimer = 0.45;
        } else {
          v.speed *= 0.4;
        }
      } else if (v.role === 'traffic' && absVSpeed > 0.5) {
        // Player bumped a slowly rolling traffic car: stop car smoothly
        v.speed *= 0.3;
        v.brakeTimer = Math.max(v.brakeTimer, 0.8);
      }

      // Ensure pushed player isn't shoved inside a building
      const safe = resolveWorldCollision(player.x, player.z, playerRadius, player.y, null);
      player.x = safe.x;
      player.z = safe.z;
    }
  }

  // ==================== SIMULATION UPDATES ====================
  function updatePlayerOnFoot(dt) {
    if (player.fireCooldown > 0) player.fireCooldown -= dt;
    if (player.invincibleTimer > 0) player.invincibleTimer -= dt;
    if (isMouseFiring && WEAPONS[player.weaponIndex].id === 'rifle') fireActiveWeapon();

    const inWater = player.x > 179.5 && player.y < 0.4;

    if (player.knockdownTimer > 0) {
      // Realistic knockdown slide & tumble recovery
      player.knockdownTimer -= dt;
      const nx = player.x + player.vx * dt;
      const nz = player.z + player.vz * dt;
      const wRes = resolveWorldCollision(nx, nz, 0.58, player.y, null);
      player.x = wRes.x;
      player.z = wRes.z;
      if (wRes.hit) {
        player.vx *= -0.25;
        player.vz *= -0.25;
      }
      const drag = Math.pow(0.06, dt);
      player.vx *= drag;
      player.vz *= drag;

      player.vy -= 26 * dt;
      const surf = getSurfaceHeight(player.x, player.z, 0.55, player.y, null);
      player.y += player.vy * dt;
      if (player.y <= surf.y) {
        player.y = surf.y;
        player.vy = 0;
        player.onGround = true;
      }

      resolvePlayerVsVehicles(dt);

      // Lay body back on pavement during knockdown, then stand smoothly back up
      const fallPhase = Math.min(1, player.knockdownTimer / 0.35);
      playerRig.group.position.set(player.x, player.y + (1 - fallPhase) * 0.0 + fallPhase * 0.22, player.z);
      playerRig.group.rotation.y = Math.atan2(-player.knockDirX, -player.knockDirZ);
      playerRig.group.rotation.x = -Math.PI * 0.46 * fallPhase;
      playerRig.leftArm.rotation.x = -1.2 * fallPhase;
      playerRig.rightArm.rotation.x = -1.0 * fallPhase;
      playerRig.leftLeg.rotation.x = 0.25 * fallPhase;
      playerRig.rightLeg.rotation.x = -0.2 * fallPhase;
      window.ViceAudio.updateContinuous(dt, 'foot', 0, player.wanted, false);
      return;
    }

    playerRig.group.rotation.x *= 0.72;

    const forward = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
    const strafe = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
    const sprinting = keys['ShiftLeft'] || keys['ShiftRight'];

    const moveSpeed = (sprinting ? 13.8 : 7.8) * (inWater ? 0.52 : 1.0);
    let moving = false;

    if (forward !== 0 || strafe !== 0) {
      moving = true;
      const sinY = Math.sin(camYaw);
      const cosY = Math.cos(camYaw);
      let mx = -sinY * forward + cosY * strafe;
      let mz = -cosY * forward - sinY * strafe;
      const len = Math.hypot(mx, mz) || 1;
      mx /= len;
      mz /= len;

      const res = resolveWorldCollision(player.x + mx * moveSpeed * dt, player.z + mz * moveSpeed * dt, 0.58, player.y, null);
      player.x = res.x;
      player.z = res.z;

      const targetAngle = Math.atan2(mx, mz);
      let diff = targetAngle - player.rotY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.rotY += diff * Math.min(1, dt * 13);

      if (inWater && Math.random() < 0.45) {
        emitParticle(player.x, 0.25, player.z, (Math.random() - 0.5) * 3, 2.2, (Math.random() - 0.5) * 3, 0xbae6fd, 0.35);
      }
    }

    if (keys['Space'] && player.onGround) {
      player.vy = 10.2;
      player.onGround = false;
      window.ViceAudio.playJump();
    }

    player.vy -= 26 * dt;
    player.y += player.vy * dt;
    const surf = getSurfaceHeight(player.x, player.z, 0.55, player.y, null);
    if (player.y <= surf.y) {
      player.y = surf.y;
      player.vy = 0;
      player.onGround = true;
    } else {
      player.onGround = false;
    }

    // Solid OBB collision with ALL vehicles (parked, traffic, police, helicopter)
    resolvePlayerVsVehicles(dt);

    // Gentle shoulder-bump separation with pedestrians
    for (let i = 0; i < peds.length; i++) {
      const p = peds[i];
      if (p.respawnTimer > 0 || p.knockedTimer > 0) continue;
      const dx = player.x - p.x;
      const dz = player.z - p.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.88 && d > 0.001) {
        const push = (0.88 - d) * 0.5;
        player.x += (dx / d) * push;
        player.z += (dz / d) * push;
        p.x -= (dx / d) * push;
        p.z -= (dz / d) * push;
      }
    }

    // Natural Articulated Walking / Aiming Pose
    const hasGun = WEAPONS[player.weaponIndex].id !== 'fist';
    if (moving) {
      player.walkCycle += dt * (sprinting ? 14 : 9.2);
      const sw = Math.sin(player.walkCycle) * 0.68;
      playerRig.leftLeg.rotation.x = sw;
      playerRig.rightLeg.rotation.x = -sw;
      playerRig.leftArm.rotation.x = -sw * 0.78;
      playerRig.rightArm.rotation.x = hasGun ? -1.15 : sw * 0.78;
    } else {
      playerRig.leftLeg.rotation.x *= 0.82;
      playerRig.rightLeg.rotation.x *= 0.82;
      playerRig.leftArm.rotation.x *= 0.82;
      playerRig.rightArm.rotation.x += ((hasGun ? -1.25 : 0) - playerRig.rightArm.rotation.x) * 0.2;
    }

    playerRig.group.position.set(player.x, player.y, player.z);
    playerRig.group.rotation.y = player.rotY;
    window.ViceAudio.updateContinuous(dt, 'foot', 0, player.wanted, false);
  }

  function updateHelicopter(dt) {
    const v = player.vehicle;
    const throttle = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
    const yawInput = (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);
    const liftUp = keys['Space'] ? 1 : 0;
    const liftDown = keys['KeyC'] || keys['ControlLeft'] ? 1 : 0;

    // Spin rotors fast
    if (v.mainRotor) v.mainRotor.rotation.y += dt * 26;
    if (v.tailRotor) v.tailRotor.rotation.x += dt * 32;

    v.rotY += yawInput * 1.95 * dt;
    v.vy += (liftUp * 22 - liftDown * 22) * dt;
    v.vy *= Math.pow(0.12, dt);
    v.y = THREE.MathUtils.clamp(v.y + v.vy * dt, 0, 95);

    if (v.y > 0.6) {
      v.speed += throttle * 26 * dt;
      v.speed *= Math.pow(0.45, dt);
      v.speed = THREE.MathUtils.clamp(v.speed, -20, v.spec.maxSpeed);
    } else {
      v.speed *= Math.pow(0.15, dt);
    }

    const nx = v.x + Math.sin(v.rotY) * v.speed * dt;
    const nz = v.z + Math.cos(v.rotY) * v.speed * dt;
    const res = resolveBuildingCollision(nx, nz, 3.0, v.y);
    v.x = res.x;
    v.z = res.z;

    v.group.position.set(v.x, v.y, v.z);
    v.group.rotation.y = v.rotY;
    v.group.rotation.x = THREE.MathUtils.clamp(v.speed * 0.008, -0.22, 0.25);
    v.group.rotation.z = yawInput * 0.16;

    player.x = v.x;
    player.y = v.y;
    player.z = v.z;
    player.rotY = v.rotY;

    if (!isDragging) {
      const targetYaw = v.rotY + Math.PI;
      let dYaw = targetYaw - camYaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      camYaw += dYaw * Math.min(1, dt * 3.0);
    }

    dom.hudSpeedNum.textContent = `${Math.round(v.y)}m`;
    dom.hudNitroFill.style.width = `${Math.min(100, Math.round(35 + v.y))}%`;
    dom.hudVehHp.textContent = `HP ${Math.round(v.health)}%`;
    window.ViceAudio.updateContinuous(dt, 'heli', Math.abs(v.speed) + v.y * 0.5, player.wanted, false);
  }

  function updatePlayerVehicle(dt) {
    const v = player.vehicle;
    if (v.spec.type === 'heli') {
      updateHelicopter(dt);
      return;
    }

    const spec = v.spec;
    const throttle = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
    const steer = (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);
    const drifting = !!keys['Space'];
    const wantsNitro = (keys['ShiftLeft'] || keys['ShiftRight']) && throttle > 0 && v.nitro > 4;
    if (v.screechCooldown > 0) v.screechCooldown -= dt;

    let topSpeed = spec.maxSpeed;
    let accel = spec.accel;
    if (wantsNitro) {
      topSpeed *= 1.36;
      accel *= 1.8;
      v.nitro = Math.max(0, v.nitro - dt * 34);
    } else {
      v.nitro = Math.min(100, v.nitro + dt * 14);
    }

    // Shoreline shallow water drag
    const inWater = v.x > 179.5 && v.y < 0.6;
    if (inWater) {
      topSpeed *= 0.42;
      if (Math.abs(v.speed) > 3 && Math.random() < 0.6) {
        emitParticle(v.x, 0.35, v.z, (Math.random() - 0.5) * 6, 3.2, (Math.random() - 0.5) * 6, 0xbae6fd, 0.4);
      }
    }

    v.prevSpeed = v.speed;
    if (throttle > 0) v.speed += accel * dt;
    else if (throttle < 0) {
      if (v.speed > 1) v.speed -= spec.brake * dt;
      else v.speed -= spec.accel * 0.55 * dt;
    } else {
      v.speed *= Math.pow(0.28, dt);
      if (Math.abs(v.speed) < 0.2) v.speed = 0;
    }

    if (drifting && Math.abs(v.speed) > 8) v.speed *= Math.pow(0.55, dt);
    v.speed = THREE.MathUtils.clamp(v.speed, -spec.maxSpeed * 0.35, topSpeed);

    // Steering, Lateral Drift Physics & Suspension Weight Transfer!
    const speedFactor = Math.min(1, Math.abs(v.speed) / 8.5);
    const dirSign = v.speed >= 0 ? 1 : -1;
    const yawRate = steer * spec.turnSpeed * (drifting ? 1.42 : 1) * speedFactor * dirSign;
    v.rotY += (yawRate + v.angVel) * dt;
    v.angVel *= Math.pow(0.04, dt);

    // Realistic lateral tire grip (lower grip when drifting or raining!)
    const lateralGrip = drifting ? 1.7 : isRaining ? 4.2 : 8.5;
    if (Math.abs(steer) > 0.1 && Math.abs(v.speed) > 10) {
      v.latVel += -steer * Math.abs(v.speed) * (drifting ? 0.48 : isRaining ? 0.22 : 0.1) * dt * 4.5;
    }
    v.latVel *= Math.exp(-lateralGrip * dt);
    v.latVel = THREE.MathUtils.clamp(v.latVel, -18, 18);

    // Residual impact velocity decay
    v.vx *= Math.pow(0.08, dt);
    v.vz *= Math.pow(0.08, dt);

    v.wheelMeshes.forEach((w) => {
      w.rotation.x += v.speed * dt * 2.4;
    });
    v.frontPivots.forEach((p) => {
      p.rotation.y = steer * 0.42;
    });
    const braking = (throttle < 0 && v.speed > 2) || drifting;
    v.isBraking = braking;
    v.brakeLights.forEach((bl) => {
      bl.material.color.setHex(braking ? 0xff1e2d : 0x7f1d1d);
    });
    if (v.headlightBeam) {
      v.headlightBeam.visible = currentSkyKey !== 'day' || isRaining;
      v.headlightBeam.material.opacity = currentSkyKey === 'night' ? 0.24 : 0.12;
    }

    const fx = Math.sin(v.rotY);
    const fz = Math.cos(v.rotY);
    const rx = Math.cos(v.rotY);
    const rz = -Math.sin(v.rotY);

    const nextX = v.x + (fx * v.speed + rx * v.latVel + v.vx) * dt;
    const nextZ = v.z + (fz * v.speed + rz * v.latVel + v.vz) * dt;
    const res = resolveWorldCollision(nextX, nextZ, spec.width * 0.56, v.y, v);
    if (res.hit && Math.abs(v.speed) > 6) {
      const impact = Math.abs(v.speed);
      window.ViceAudio.playCrash(Math.min(1.6, impact / 28));
      addCameraShake(Math.min(0.85, impact * 0.018));
      v.health = Math.max(0, v.health - impact * 0.36);
      v.speed *= -0.26;
      v.latVel *= 0.3;
      for (let k = 0; k < 5; k++) {
        emitParticle(v.x + fx * 1.4, v.y + 0.9, v.z + fz * 1.4, (Math.random() - 0.5) * 9, 4 + Math.random() * 4, (Math.random() - 0.5) * 9, 0xfacc15, 0.42);
      }
      if (v.health <= 0) {
        triggerVehicleExplosion(v);
        return;
      }
    }
    v.x = res.x;
    v.z = res.z;

    // Realistic Stunt Ramp Elevation & Natural Launch!
    const rampInfo = getRampSurfaceInfo(v.x, v.z, v.y);
    let targetSlopePitch = 0;
    if (rampInfo.onRamp && !v.airborne) {
      v.y = rampInfo.y;
      const r = rampInfo.onRamp.ramp;
      const rampUpDot = fx * -Math.sin(r.rotY) + fz * -Math.cos(r.rotY);
      targetSlopePitch = -rampUpDot * 0.26;
      if (rampInfo.onRamp.localZ < -4.2 && rampUpDot > 0.35 && v.speed > 14) {
        v.airborne = true;
        v.vy = Math.min(18.5, v.speed * 0.34);
        v.airTime = 0;
        window.ViceAudio.playJump();
      }
    } else if (v.airborne || v.y > 0) {
      v.vy -= 26 * dt;
      v.y += v.vy * dt;
      v.airTime += dt;
      const floorY = rampInfo.onRamp ? rampInfo.y : 0;
      if (v.y <= floorY) {
        v.y = floorY;
        if (v.vy < -10) {
          addCameraShake(Math.min(0.55, Math.abs(v.vy) * 0.025));
          window.ViceAudio.playImpactThud(Math.abs(v.vy) / 14);
        }
        v.vy = 0;
        v.airborne = false;
        if (v.airTime > 0.72) {
          addCash(400);
          window.ViceAudio.playCash();
          showBanner('🚀 STUNT JUMP BONUS', `Air Time ${v.airTime.toFixed(1)}s · +$400`, 2400);
        }
      }
    }

    // Suspension Pitch (squat under accel, dive under braking) & Cornering Body Roll
    const accelDelta = (v.speed - v.prevSpeed) / Math.max(dt, 0.001);
    const targetPitch = v.airborne
      ? THREE.MathUtils.clamp(-v.vy * 0.032, -0.32, 0.32)
      : targetSlopePitch + THREE.MathUtils.clamp(-accelDelta * 0.0022, -0.08, 0.08);
    const targetRoll =
      spec.type === 'bike'
        ? steer * speedFactor * 0.44
        : THREE.MathUtils.clamp(-steer * speedFactor * (drifting ? 0.11 : 0.055), -0.14, 0.14);

    v.pitch += (targetPitch - v.pitch) * Math.min(1, dt * 10);
    v.roll += (targetRoll - v.roll) * Math.min(1, dt * 10);

    v.group.position.set(v.x, v.y, v.z);
    v.group.rotation.y = v.rotY;
    v.group.rotation.z = v.roll;
    v.group.rotation.x = v.pitch;

    player.x = v.x;
    player.y = v.y;
    player.z = v.z;
    player.rotY = v.rotY;

    if (spec.type === 'bike') {
      playerRig.group.visible = true;
      playerRig.group.position.set(v.x, v.y + 0.32, v.z);
      playerRig.group.rotation.y = v.rotY;
      playerRig.group.rotation.x = 0.2;
    }

    // Tire Skid Marks, Smoke, Fire & Nitro FX
    const skidding = !v.airborne && v.y < 0.25 && ((drifting && Math.abs(v.speed) > 9) || (braking && Math.abs(v.speed) > 20) || Math.abs(v.latVel) > 5.5);
    if (skidding) {
      const rearX = v.x - fx * (spec.length * 0.35);
      const rearZ = v.z - fz * (spec.length * 0.35);
      const halfTrack = spec.width * 0.42;
      spawnSkidMark(rearX + rx * halfTrack, rearZ + rz * halfTrack, v.rotY);
      if (spec.type !== 'bike') spawnSkidMark(rearX - rx * halfTrack, rearZ - rz * halfTrack, v.rotY);
      if (v.screechCooldown <= 0) {
        window.ViceAudio.playTireScreech(Math.min(1, Math.abs(v.speed) / 28));
        v.screechCooldown = 0.55;
      }
      if (Math.random() < 0.65) {
        emitParticle(rearX, 0.22, rearZ, (Math.random() - 0.5) * 3, 2.1, (Math.random() - 0.5) * 3, 0xcbd5e1, 0.45);
      }
    }

    if (v.health < 45 && Math.random() < 0.45) {
      emitParticle(v.x + fx * 1.5, v.y + 1.15, v.z + fz * 1.5, 0, 2.8, 0, v.health < 22 ? 0xf97316 : 0x64748b, 0.6);
    }
    if (wantsNitro && Math.random() < 0.75) {
      const bx = v.x - fx * (spec.length * 0.52);
      const bz = v.z - fz * (spec.length * 0.52);
      emitParticle(bx, v.y + 0.45, bz, (Math.random() - 0.5) * 2, 1.3, (Math.random() - 0.5) * 2, 0x38bdf8, 0.22);
      emitParticle(bx, v.y + 0.45, bz, (Math.random() - 0.5) * 2, 1.1, (Math.random() - 0.5) * 2, 0xfacc15, 0.2);
    }

    if (!isDragging && Math.abs(v.speed) > 3) {
      const targetYaw = v.rotY + Math.PI;
      let dYaw = targetYaw - camYaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      camYaw += dYaw * Math.min(1, dt * 3.5);
    }

    const targetFov = wantsNitro ? 73 : 60 + Math.min(8, Math.abs(v.speed) * 0.13);
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
    camera.updateProjectionMatrix();

    dom.hudSpeedNum.textContent = Math.round(Math.abs(v.speed) * 3.6);
    dom.hudNitroFill.style.width = `${Math.round(v.nitro)}%`;
    dom.hudVehHp.textContent = `HP ${Math.round(v.health)}%`;

    window.ViceAudio.updateContinuous(
      dt,
      spec.type === 'bike' ? 'bike' : 'car',
      Math.abs(v.speed),
      player.wanted,
      wantsNitro
    );
  }

  // ==================== WORKING INTERSECTION TRAFFIC LIGHTS ====================
  function updateTrafficLights(dt) {
    trafficLightClock = (trafficLightClock + dt) % 20;
    if (trafficLightClock < 8) trafficSignalState = 'ns_green';
    else if (trafficLightClock < 10) trafficSignalState = 'ns_yellow';
    else if (trafficLightClock < 18) trafficSignalState = 'ew_green';
    else trafficSignalState = 'ew_yellow';

    const nsColor =
      trafficSignalState === 'ns_green'
        ? 0x22c55e
        : trafficSignalState === 'ns_yellow'
        ? 0xeab308
        : 0xef4444;
    for (let i = 0; i < trafficLightNodes.length; i++) {
      trafficLightNodes[i].bulbMat.color.setHex(nsColor);
    }
  }

  // ==================== SMART TRAFFIC AI + ALL-PAIRS SAT COLLISIONS ====================
  function computeTrafficTargetSpeed(v) {
    const fx = Math.sin(v.rotY);
    const fz = Math.cos(v.rotY);
    const rx = Math.cos(v.rotY);
    const rz = -Math.sin(v.rotY);
    let targetSpeed = v.aiSpeed;
    let hazardType = 'none';
    let hazardDist = 999;

    // 1. Check Red / Yellow Traffic Light Ahead!
    const myAxisGreen = v.aiAxis === 'z' ? trafficSignalState === 'ns_green' : trafficSignalState === 'ew_green';
    if (!myAxisGreen) {
      const pos = v.aiAxis === 'z' ? v.z : v.x;
      for (let i = 0; i < ROAD_COORDS.length; i++) {
        const distToInter = (ROAD_COORDS[i] - pos) * v.aiDir;
        if (distToInter > 11.2 && distToInter < 21.5) {
          const stopDist = distToInter - 11.2;
          targetSpeed = Math.min(targetSpeed, stopDist < 2.2 ? 0 : stopDist * 1.35);
          if (targetSpeed < 1.5) {
            hazardType = 'light';
            hazardDist = stopDist;
          }
        }
      }
    }

    // 2. Check Player On Foot Directly Ahead in Path — Brake & Honk instead of running over!
    if (!player.vehicle && player.y < 2.0) {
      const dx = player.x - v.x;
      const dz = player.z - v.z;
      const fwd = dx * fx + dz * fz;
      const lat = Math.abs(dx * rx + dz * rz);
      const halfL = v.spec.length * 0.5;
      if (fwd > halfL - 0.3 && fwd < halfL + 15.5 && lat < v.spec.width * 0.65 + 1.05) {
        const gap = fwd - halfL - 1.2;
        if (gap <= 2.4) {
          targetSpeed = 0;
          hazardType = 'player';
          hazardDist = Math.max(0.5, gap);
        } else {
          targetSpeed = Math.min(targetSpeed, gap * 1.15);
          if (gap < 8) {
            hazardType = 'player';
            hazardDist = gap;
          }
        }
      }
    }

    // 3. Check Pedestrians Ahead in Path
    for (let i = 0; i < peds.length; i++) {
      const p = peds[i];
      if (p.respawnTimer > 0) continue;
      const dx = p.x - v.x;
      const dz = p.z - v.z;
      const fwd = dx * fx + dz * fz;
      const lat = Math.abs(dx * rx + dz * rz);
      const halfL = v.spec.length * 0.5;
      if (fwd > halfL && fwd < halfL + 11.5 && lat < v.spec.width * 0.6 + 0.75) {
        const gap = fwd - halfL - 1.0;
        targetSpeed = Math.min(targetSpeed, gap <= 1.8 ? 0 : gap * 1.1);
        if (gap < 5 && hazardType === 'none') {
          hazardType = 'ped';
          hazardDist = gap;
        }
      }
    }

    // 4. Check ALL Other Vehicles Ahead (Traffic, Parked, Player Car, Police)
    const myHalfL = v.spec.length * 0.5;
    for (let i = 0; i < vehicles.length; i++) {
      const other = vehicles[i];
      if (other === v || other.exploded || other.y > 2.2) continue;
      const dx = other.x - v.x;
      const dz = other.z - v.z;
      const fwd = dx * fx + dz * fz;
      if (fwd <= 0 || fwd > myHalfL + 16) continue;
      const lat = Math.abs(dx * rx + dz * rz);
      const latClearance = (v.spec.width + other.spec.width) * 0.5 + 0.45;
      if (lat < latClearance) {
        const gap = fwd - myHalfL - other.spec.length * 0.5 - 1.8;
        if (gap <= 1.6) {
          targetSpeed = 0;
          if (other === player.vehicle) {
            hazardType = 'playerCar';
            hazardDist = Math.max(1, gap);
          }
        } else {
          targetSpeed = Math.min(targetSpeed, gap * 1.35);
        }
      }
    }

    return { targetSpeed, hazardType, hazardDist };
  }

  function resolveAllVehicleCollisions(dt) {
    for (let i = 0; i < vehicles.length; i++) {
      const a = vehicles[i];
      if (a.exploded || a.y > 2.5) continue;
      for (let j = i + 1; j < vehicles.length; j++) {
        const b = vehicles[j];
        if (b.exploded || b.y > 2.5) continue;
        // Fast broadphase rejection
        const dx = a.x - b.x;
        const dz = a.z - b.z;
        if (dx * dx + dz * dz > 42) continue;

        const obbA = getVehicleOBB(a);
        const obbB = getVehicleOBB(b);
        const hit = resolveOBBvsOBB(obbA, obbB);
        if (!hit.hit) continue;

        const invMassA = 1 / obbA.mass;
        const invMassB = 1 / obbB.mass;
        const invSum = invMassA + invMassB;

        // Mass-weighted positional separation (ZERO overlapping!)
        const sep = hit.pen + 0.02;
        a.x += hit.nx * sep * (invMassA / invSum);
        a.z += hit.nz * sep * (invMassA / invSum);
        b.x -= hit.nx * sep * (invMassB / invSum);
        b.z -= hit.nz * sep * (invMassB / invSum);

        // Compute world velocity vectors of both vehicles
        const vAx = obbA.fx * (a.speed || 0) + (a.vx || 0);
        const vAz = obbA.fz * (a.speed || 0) + (a.vz || 0);
        const vBx = obbB.fx * (b.speed || 0) + (b.vx || 0);
        const vBz = obbB.fz * (b.speed || 0) + (b.vz || 0);

        const relVx = vAx - vBx;
        const relVz = vAz - vBz;
        const velAlongNormal = relVx * hit.nx + relVz * hit.nz;

        if (velAlongNormal < 0) {
          const impact = -velAlongNormal;
          const restitution = 0.28;
          const impulse = (-(1 + restitution) * velAlongNormal) / invSum;

          // Apply impulse to world velocities & forward speeds
          const impAx = hit.nx * impulse * invMassA;
          const impAz = hit.nz * impulse * invMassA;
          const impBx = -hit.nx * impulse * invMassB;
          const impBz = -hit.nz * impulse * invMassB;

          const newVAx = vAx + impAx;
          const newVAz = vAz + impAz;
          const newVBx = vBx + impBx;
          const newVBz = vBz + impBz;

          a.speed = newVAx * obbA.fx + newVAz * obbA.fz;
          a.vx = (newVAx - obbA.fx * a.speed) * 0.75;
          a.vz = (newVAz - obbA.fz * a.speed) * 0.75;

          b.speed = newVBx * obbB.fx + newVBz * obbB.fz;
          b.vx = (newVBx - obbB.fx * b.speed) * 0.75;
          b.vz = (newVBz - obbB.fz * b.speed) * 0.75;

          // Subtle angular spin kick on glancing hits
          if (impact > 4) {
            const crossA = (hit.contactX - a.x) * hit.nz - (hit.contactZ - a.z) * hit.nx;
            const crossB = (hit.contactX - b.x) * -hit.nz - (hit.contactZ - b.z) * -hit.nx;
            a.angVel = THREE.MathUtils.clamp((a.angVel || 0) + crossA * impact * 0.028, -2.5, 2.5);
            b.angVel = THREE.MathUtils.clamp((b.angVel || 0) + crossB * impact * 0.028, -2.5, 2.5);
          }

          if (impact > 6.5) {
            const involvesPlayer = a === player.vehicle || b === player.vehicle;
            if (involvesPlayer || Math.hypot(hit.contactX - player.x, hit.contactZ - player.z) < 42) {
              window.ViceAudio.playCrash(Math.min(1.5, impact / 26));
            }
            if (involvesPlayer) {
              addCameraShake(Math.min(0.95, impact * 0.022));
            }

            // Sparks from collision contact point
            for (let k = 0; k < 5; k++) {
              emitParticle(
                hit.contactX,
                0.95,
                hit.contactZ,
                (Math.random() - 0.5) * 10,
                3 + Math.random() * 5,
                (Math.random() - 0.5) * 10,
                0xfacc15,
                0.42
              );
            }

            // Damage both vehicles proportionally to impact
            a.health = Math.max(0, a.health - impact * 0.32 * (obbB.mass / obbA.mass));
            b.health = Math.max(0, b.health - impact * 0.32 * (obbA.mass / obbB.mass));

            // Stun AI traffic cars briefly on crash so they react naturally instead of gliding on rails
            if (a.role === 'traffic') {
              a.stunTimer = Math.min(2.6, 0.7 + impact * 0.06);
              if (a.hornCooldown <= 0 && involvesPlayer) {
                window.ViceAudio.playTrafficHorn(4);
                a.hornCooldown = 2.5;
              }
            }
            if (b.role === 'traffic') {
              b.stunTimer = Math.min(2.6, 0.7 + impact * 0.06);
              if (b.hornCooldown <= 0 && involvesPlayer) {
                window.ViceAudio.playTrafficHorn(4);
                b.hornCooldown = 2.5;
              }
            }

            if (involvesPlayer) {
              const other = a === player.vehicle ? b : a;
              if (other.specKey === 'police' || (impact > 22 && Math.random() < 0.45)) addWanted(1);
              if (other.role === 'police' && player.wanted > 0 && impact > 10) {
                triggerDamageFlash(0.5);
                damagePlayer(Math.round(impact * 0.35));
              }
            }

            if (a.health <= 0) triggerVehicleExplosion(a);
            if (b.health <= 0) triggerVehicleExplosion(b);
          }
        }

        // Keep separated vehicles outside buildings
        const resA = resolveWorldCollision(a.x, a.z, obbA.hw * 1.05, a.y, a);
        a.x = resA.x;
        a.z = resA.z;
        const resB = resolveWorldCollision(b.x, b.z, obbB.hw * 1.05, b.y, b);
        b.x = resB.x;
        b.z = resB.z;
      }
    }
  }

  function updateTrafficAndPolice(dt, elapsed) {
    updateTrafficLights(dt);

    for (const v of vehicles) {
      if (v.exploded) {
        v.explodeRespawn -= dt;
        if (Math.random() < 0.35) {
          emitParticle(v.x, v.y + 1.1, v.z, (Math.random() - 0.5) * 1.8, 3.2, (Math.random() - 0.5) * 1.8, 0x334155, 0.75);
        }
        if (v.explodeRespawn <= 0) {
          v.exploded = false;
          v.health = 100;
          v.speed = 0;
          v.vx = 0;
          v.vz = 0;
        }
        continue;
      }

      if (v === player.vehicle) continue;

      if (v.hornCooldown > 0) v.hornCooldown -= dt;
      if (v.screechCooldown > 0) v.screechCooldown -= dt;
      if (v.stunTimer > 0) v.stunTimer -= dt;
      if (v.brakeTimer > 0) v.brakeTimer -= dt;

      if (v.headlightBeam) {
        v.headlightBeam.visible = currentSkyKey !== 'day' || isRaining;
        v.headlightBeam.material.opacity = currentSkyKey === 'night' ? 0.22 : 0.11;
      }

      if (v.spec.type === 'heli' && v.mainRotor) {
        v.mainRotor.rotation.y += dt * 1.2; // Gentle idle spin on helipad
      }

      if (v.specKey === 'police' && v.lightBarRed && v.lightBarBlue) {
        const flash = Math.sin(elapsed * 16) > 0;
        const active = player.wanted > 0;
        v.lightBarRed.material.color.setHex(active && flash ? 0xef4444 : 0x3b0d11);
        v.lightBarBlue.material.color.setHex(active && !flash ? 0x38bdf8 : 0x0c253b);
      }

      if (v.role === 'parked') {
        // Parked cars can still slide realistically if rammed by another car!
        if (Math.abs(v.speed) > 0.05 || Math.hypot(v.vx, v.vz) > 0.05 || Math.abs(v.angVel) > 0.02) {
          const fx = Math.sin(v.rotY);
          const fz = Math.cos(v.rotY);
          const nx = v.x + (fx * v.speed + v.vx) * dt;
          const nz = v.z + (fz * v.speed + v.vz) * dt;
          const res = resolveWorldCollision(nx, nz, v.spec.width * 0.55, v.y, v);
          v.x = res.x;
          v.z = res.z;
          v.rotY += v.angVel * dt;
          const drag = Math.pow(0.05, dt);
          v.speed *= drag;
          v.vx *= drag;
          v.vz *= drag;
          v.angVel *= drag;
          v.group.position.set(v.x, v.y, v.z);
          v.group.rotation.y = v.rotY;
        }
        v.brakeLights.forEach((bl) => bl.material.color.setHex(0x551212));
        continue;
      }

      if (v.role === 'traffic') {
        if (v.stunTimer > 0) {
          // Stunned after crash: skid and brake to a stop realistically
          v.isBraking = true;
          v.speed *= Math.pow(0.14, dt);
          v.vx *= Math.pow(0.1, dt);
          v.vz *= Math.pow(0.1, dt);
          v.rotY += v.angVel * dt;
          v.angVel *= Math.pow(0.06, dt);
          const fx = Math.sin(v.rotY);
          const fz = Math.cos(v.rotY);
          const res = resolveWorldCollision(v.x + (fx * v.speed + v.vx) * dt, v.z + (fz * v.speed + v.vz) * dt, v.spec.width * 0.56, 0, v);
          v.x = res.x;
          v.z = res.z;
        } else {
          // Smart lookahead traffic AI: obeys signals, stops & honks for player/peds/cars!
          const scan = computeTrafficTargetSpeed(v);
          const desiredSpeed = v.brakeTimer > 0 ? 0 : scan.targetSpeed;

          if (desiredSpeed < v.speed - 0.5) {
            const decel = scan.hazardType === 'player' ? 32 : 20;
            v.speed = Math.max(desiredSpeed, v.speed - decel * dt);
            v.isBraking = true;
            if (scan.hazardType === 'player' && v.speed > 7 && scan.hazardDist < 6 && v.screechCooldown <= 0) {
              window.ViceAudio.playTireScreech(0.75);
              v.screechCooldown = 1.8;
            }
          } else {
            v.speed = Math.min(desiredSpeed, v.speed + 9.5 * dt);
            v.isBraking = desiredSpeed < 0.8;
          }

          // Honk realistically when player blocks the lane!
          if ((scan.hazardType === 'player' || scan.hazardType === 'playerCar') && v.speed < 3.5 && v.hornCooldown <= 0) {
            const distToPlayer = Math.hypot(v.x - player.x, v.z - player.z);
            if (distToPlayer < 26) {
              window.ViceAudio.playTrafficHorn(distToPlayer);
              v.hornCooldown = 2.6 + Math.random() * 1.4;
            }
          }

          // Smoothly align back to road direction & home lane if bumped
          const targetRot =
            v.aiAxis === 'z'
              ? v.aiDir > 0
                ? 0
                : Math.PI
              : v.aiDir > 0
              ? Math.PI / 2
              : -Math.PI / 2;
          let rDiff = targetRot - v.rotY;
          while (rDiff > Math.PI) rDiff -= Math.PI * 2;
          while (rDiff < -Math.PI) rDiff += Math.PI * 2;
          v.rotY += rDiff * Math.min(1, dt * 4.5);

          if (v.aiAxis === 'z') {
            v.x += (v.homeLane - v.x) * Math.min(1, dt * 1.8);
          } else {
            v.z += (v.homeLane - v.z) * Math.min(1, dt * 1.8);
          }

          v.vx *= Math.pow(0.06, dt);
          v.vz *= Math.pow(0.06, dt);
          v.angVel *= Math.pow(0.05, dt);

          const fx = Math.sin(v.rotY);
          const fz = Math.cos(v.rotY);
          const nx = v.x + (fx * v.speed + v.vx) * dt;
          const nz = v.z + (fz * v.speed + v.vz) * dt;
          const res = resolveWorldCollision(nx, nz, v.spec.width * 0.56, 0, v);
          v.x = res.x;
          v.z = res.z;
          if (res.hit) v.speed *= 0.2;

          // Wrap cleanly around city edges
          if (v.aiAxis === 'z') {
            if (v.z > 144) v.z = -144;
            if (v.z < -144) v.z = 144;
          } else {
            if (v.x > 128) v.x = -135;
            if (v.x < -135) v.x = 128;
          }
        }

        v.wheelMeshes.forEach((w) => (w.rotation.x += v.speed * dt * 2.2));
        v.brakeLights.forEach((bl) => bl.material.color.setHex(v.isBraking ? 0xff1e2d : 0x7f1d1d));
        v.group.position.set(v.x, v.y, v.z);
        v.group.rotation.y = v.rotY;
      } else if (v.role === 'police') {
        v.vx *= Math.pow(0.08, dt);
        v.vz *= Math.pow(0.08, dt);
        v.angVel *= Math.pow(0.05, dt);

        if (player.wanted > 0 && player.y < 10) {
          const dx = player.x - v.x;
          const dz = player.z - v.z;
          const dist = Math.hypot(dx, dz) || 1;
          const chaseSpeed = 19 + player.wanted * 4.5;
          const targetRot = Math.atan2(dx, dz);
          let diff = targetRot - v.rotY;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          v.rotY += (diff * Math.min(1, dt * 4.2) + v.angVel * dt);

          const desired = dist > 5.8 && v.brakeTimer <= 0 ? chaseSpeed : 0;
          v.speed += (desired - v.speed) * Math.min(1, dt * 4.5);
          v.isBraking = desired < 1;

          const res = resolveWorldCollision(
            v.x + (Math.sin(v.rotY) * v.speed + v.vx) * dt,
            v.z + (Math.cos(v.rotY) * v.speed + v.vz) * dt,
            v.spec.width * 0.58,
            0,
            v
          );
          v.x = res.x;
          v.z = res.z;
          if (res.hit) {
            v.rotY += 0.9;
            v.speed *= 0.35;
          }
          v.wheelMeshes.forEach((w) => (w.rotation.x += v.speed * dt * 2.2));

          if (dist <= 6.2 && (!player.vehicle || Math.abs(player.vehicle.speed) < 6)) {
            player.bustedTimer += dt;
            if (player.bustedTimer > 2.4) {
              triggerEnd('BUSTED', 'VCPD arrested you! Bail fee: $200');
              return;
            }
          }
        } else {
          // Calm patrol — also brakes for player/obstacles!
          const scan = computeTrafficTargetSpeed(v);
          const patrolDesired = Math.min(9.5, scan.targetSpeed);
          v.speed += (patrolDesired - v.speed) * Math.min(1, dt * 4);
          v.isBraking = patrolDesired < 1;
          v.rotY = 0;
          const res = resolveWorldCollision(v.x + v.vx * dt, v.z + (v.speed + v.vz) * dt, v.spec.width * 0.58, 0, v);
          v.x = res.x;
          v.z = res.z;
          if (v.z > 140) v.z = -140;
          v.wheelMeshes.forEach((w) => (w.rotation.x += v.speed * dt * 2.2));
        }

        v.brakeLights.forEach((bl) => bl.material.color.setHex(v.isBraking ? 0xff1e2d : 0x7f1d1d));
        v.group.position.set(v.x, v.y, v.z);
        v.group.rotation.y = v.rotY;
      }
    }

    // Run solid SAT OBB collisions across ALL vehicle pairs (player, traffic, parked, police)
    resolveAllVehicleCollisions(dt);

    // Re-check on-foot player vs moving vehicles after traffic/police advanced so NO car ever overlaps you!
    resolvePlayerVsVehicles(dt);
    if (!player.vehicle) {
      playerRig.group.position.x = player.x;
      playerRig.group.position.z = player.z;
    }

    // Sync player transform if vehicle was pushed during SAT resolution
    if (player.vehicle && player.vehicle.spec.type !== 'heli') {
      player.vehicle.group.position.set(player.vehicle.x, player.vehicle.y, player.vehicle.z);
      player.x = player.vehicle.x;
      player.z = player.vehicle.z;
    }
  }

  function damagePlayer(amount) {
    if (player.armor > 0) {
      const absorb = Math.min(player.armor, amount);
      player.armor -= absorb;
      amount -= absorb;
    }
    if (amount > 0) player.health -= amount;
    updateHUDStats();
    if (player.health <= 0) triggerEnd('WASTED', 'You were taken to Vice Medical Center. Fee: $200');
  }

  function updatePedestrians(dt) {
    for (const p of peds) {
      if (p.respawnTimer > 0) {
        p.respawnTimer -= dt;
        if (p.respawnTimer <= 0) {
          p.health = 100;
          p.knockedTimer = 0;
          p.y = 0;
          p.vx = 0;
          p.vy = 0;
          p.vz = 0;
          p.x = p.homeX;
          p.z = -120 + Math.random() * 240;
          p.rig.group.rotation.set(0, 0, 0);
          p.rig.group.visible = true;
        }
        continue;
      }

      if (p.knockedTimer > 0) {
        p.knockedTimer -= dt;
        const nx = p.x + p.vx * dt;
        const nz = p.z + p.vz * dt;
        const res = resolveWorldCollision(nx, nz, 0.45, p.y, null);
        p.x = res.x;
        p.z = res.z;
        const drag = Math.pow(0.05, dt);
        p.vx *= drag;
        p.vz *= drag;
        p.vy -= 26 * dt;
        p.y = Math.max(0, p.y + p.vy * dt);
        if (p.y === 0) p.vy = 0;

        const fallPhase = Math.min(1, p.knockedTimer / 0.4);
        p.rig.group.position.set(p.x, p.y + fallPhase * 0.2, p.z);
        p.rig.group.rotation.y = Math.atan2(-p.knockDirX, -p.knockDirZ);
        p.rig.group.rotation.x = -Math.PI * 0.46 * fallPhase;
        continue;
      }

      p.rig.group.rotation.x *= 0.72;

      const dx = p.x - player.x;
      const dz = p.z - player.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 8.5 && player.vehicle && player.vehicle.spec.type !== 'heli' && Math.abs(player.vehicle.speed) > 9) {
        p.fleeTimer = 3.5;
      }

      if (p.fleeTimer > 0) {
        p.fleeTimer -= dt;
        const inv = 1 / (dist || 1);
        const res = resolveWorldCollision(p.x + dx * inv * 7.2 * dt, p.z + dz * inv * 7.2 * dt, 0.48, 0, null);
        p.x = res.x;
        p.z = res.z;
        p.rig.group.rotation.y = Math.atan2(dx, dz);
        p.walkPhase += dt * 13;
      } else {
        const nextZ = p.z + p.dir * p.speed * dt;
        const res = resolveWorldCollision(p.x, nextZ, 0.48, 0, null);
        p.x = res.x;
        p.z = res.z;
        if (res.hit || p.z > 135) p.dir = -1;
        if (p.z < -135) p.dir = 1;
        p.rig.group.rotation.y = p.dir > 0 ? 0 : Math.PI;
        p.walkPhase += dt * 7;
      }

      // Solid OBB collision between pedestrians & ALL vehicles — no clipping through peds!
      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        if (v.exploded || v.y > 2.0) continue;
        if (Math.abs(v.x - p.x) > 5.5 || Math.abs(v.z - p.z) > 5.5) continue;
        const obb = getVehicleOBB(v);
        const hit = resolveCircleVsOBB(p.x, p.z, 0.5, obb);
        if (!hit.hit) continue;

        p.x += hit.nx * (hit.pen + 0.03);
        p.z += hit.nz * (hit.pen + 0.03);

        const vSpeed = Math.abs(v.speed || 0) + Math.hypot(v.vx || 0, v.vz || 0);
        if (vSpeed > 4.5) {
          knockdownPed(p, hit.nx, hit.nz, vSpeed * 0.85, Math.round(vSpeed * 2.2), v === player.vehicle);
          if (v === player.vehicle) addCameraShake(0.24);
          break;
        }
      }

      const sw = Math.sin(p.walkPhase) * 0.55;
      p.rig.leftLeg.rotation.x = sw;
      p.rig.rightLeg.rotation.x = -sw;
      p.rig.leftArm.rotation.x = -sw * 0.7;
      p.rig.rightArm.rotation.x = sw * 0.7;
      p.rig.group.position.set(p.x, p.y, p.z);
    }
  }

  function updateWorldInteractions(dt, elapsed) {
    if (player.interactCooldown > 0) player.interactCooldown -= dt;
    if (oceanMesh) oceanMesh.position.y = -0.25 + Math.sin(elapsed * 1.4) * 0.14;

    // Animate 3D Rain around player
    if (rainPoints && isRaining) {
      rainPoints.visible = true;
      rainPoints.position.set(player.x, 0, player.z);
      const pos = rainPoints.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] -= 42 * dt;
        if (pos[i + 1] < 0) pos[i + 1] = 44;
      }
      rainPoints.geometry.attributes.position.needsUpdate = true;
    } else if (rainPoints) {
      rainPoints.visible = false;
    }

    propertyObjects.forEach((po) => {
      po.gem.rotation.y += dt * 2.2;
      po.gem.position.y = 2.4 + Math.sin(elapsed * 3 + po.def.blockX) * 0.35;
    });
    missionMarkerGroup.rotation.y += dt * 1.6;

    for (const c of cashPickups) {
      if (c.respawnTimer > 0) {
        c.respawnTimer -= dt;
        if (c.respawnTimer <= 0) c.mesh.visible = true;
        continue;
      }
      c.mesh.rotation.y += dt * 2.6;
      c.mesh.position.y = 1.2 + Math.sin(elapsed * 3.5 + c.x) * 0.22;
      if (Math.hypot(player.x - c.x, player.z - c.z) < 3.6 && player.y < 3) {
        c.mesh.visible = false;
        c.respawnTimer = 40;
        addCash(c.value);
        window.ViceAudio.playCash();
        showBanner('💵 CASH PICKUP', `+$${c.value}`, 1400);
      }
    }

    const passive = getPassiveIncome();
    if (passive > 0) {
      incomeTimer += dt;
      if (incomeTimer >= 15) {
        incomeTimer = 0;
        addCash(passive);
        window.ViceAudio.playCash();
        showBanner('👑 EMPIRE PAYOUT', `${saveData.ownerName}'s Properties paid +$${passive.toLocaleString()}!`, 2400);
      }
    }

    if (payNSprayCooldown > 0) payNSprayCooldown -= dt;
    if (payNSprayCooldown <= 0 && Math.hypot(player.x - PAY_N_SPRAY.x, player.z - PAY_N_SPRAY.z) < 5.5 && player.y < 3) {
      if (player.wanted > 0 || player.health < 100 || player.armor < 100 || (player.vehicle && player.vehicle.health < 100)) {
        payNSprayCooldown = 6;
        player.wanted = 0;
        player.health = 100;
        player.armor = 100;
        player.bustedTimer = 0;
        if (player.vehicle) {
          player.vehicle.health = 100;
          player.vehicle.nitro = 100;
        }
        window.ViceAudio.playPropertyBought();
        showBanner('✨ AUTO CUSTOMS REPAIR', 'Vehicle Restored & Wanted Stars Cleared!', 2600);
        updateHUDStats();
      }
    }

    if (player.wanted > 0) {
      const closestCop = policeCars.reduce(
        (min, c) => Math.min(min, Math.hypot(c.x - player.x, c.z - player.z)),
        999
      );
      if (closestCop > 52 || player.y > 22) {
        player.wantedDecayTimer -= dt;
        if (player.wantedDecayTimer <= 0) {
          player.wanted = Math.max(0, player.wanted - 1);
          player.wantedDecayTimer = 14;
          updateHUDStats();
        }
      } else {
        player.wantedDecayTimer = 16;
      }
    } else {
      player.bustedTimer = 0;
    }

    const mx = missionMarkerGroup.position.x;
    const mz = missionMarkerGroup.position.z;
    const mDist = Math.hypot(player.x - mx, player.z - mz);
    if (!activeMission) {
      if (mDist < 4.8 && player.y < 5) startNextMission();
    } else {
      activeMission.timeLeft -= dt;
      updateMissionHUD();
      if (mDist < 6.2 && player.y < 14) {
        activeMission.step++;
        window.ViceAudio.playCash();
        if (activeMission.step >= activeMission.template.checkpoints.length) {
          const reward = activeMission.template.reward;
          addCash(reward);
          saveData.missionsCleared++;
          persistSave();
          missionIndex++;
          activeMission = null;
          missionMarkerGroup.position.set(missionStartPos.x, 0, missionStartPos.z);
          missionBeam.material.color.setHex(0xeab308);
          missionRing.material.color.setHex(0xeab308);
          window.ViceAudio.playMissionPassed();
          showBanner('🏆 MISSION PASSED', `Earned $${reward.toLocaleString()}!`, 3600);
          updateMissionHUD();
        } else {
          const nextCp = activeMission.template.checkpoints[activeMission.step];
          missionMarkerGroup.position.set(nextCp[0], 0, nextCp[1]);
          updateMissionHUD();
        }
      } else if (activeMission.timeLeft <= 0) {
        activeMission = null;
        missionMarkerGroup.position.set(missionStartPos.x, 0, missionStartPos.z);
        missionBeam.material.color.setHex(0xeab308);
        missionRing.material.color.setHex(0xeab308);
        showBanner('⏱ MISSION FAILED', 'Return to the gold beacon to retry.', 2600);
        updateMissionHUD();
      }
    }

    // Context Prompt (On Foot)
    if (!player.vehicle) {
      const nearProp = findNearestProperty(6.8);
      const nearCar = findNearestVehicle(7.2);
      if (nearProp && !saveData.ownedProperties.includes(nearProp.id)) {
        dom.actionPrompt.classList.remove('hidden');
        dom.actionPrompt.innerHTML = `Press <kbd>F</kbd> or <kbd>E</kbd> to BUY <strong>${nearProp.name}</strong> ($${nearProp.cost.toLocaleString()})`;
      } else if (nearCar) {
        dom.actionPrompt.classList.remove('hidden');
        const verb = nearCar.spec.type === 'heli' ? 'fly' : 'drive';
        dom.actionPrompt.innerHTML = `Press <kbd>F</kbd> or <kbd>E</kbd> to ${verb} <strong>${nearCar.spec.name}</strong>`;
      } else {
        dom.actionPrompt.classList.add('hidden');
      }
    } else {
      dom.actionPrompt.classList.add('hidden');
    }

    dom.hudZoneName.textContent = getDistrictName(player.x, player.z);

    // Animate knocked-over traffic poles smoothly falling to ground
    for (let i = 0; i < propColliders.length; i++) {
      const p = propColliders[i];
      if (p.knocked && p.group && p.fallProgress < 1) {
        p.fallProgress = Math.min(1, p.fallProgress + dt * 2.8);
        const angle = p.fallProgress * (Math.PI * 0.48);
        p.group.rotation.x = p.fallDirZ * angle;
        p.group.rotation.z = -p.fallDirX * angle;
      }
    }

    // Smoothly fade damage vignette
    if (damageFlashAlpha > 0) {
      damageFlashAlpha = Math.max(0, damageFlashAlpha - dt * 2.2);
      if (dom.damageFlash) dom.damageFlash.style.opacity = String(damageFlashAlpha.toFixed(2));
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        scene.remove(pt.mesh);
        particles.splice(i, 1);
      } else {
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        pt.mesh.material.opacity = pt.life / pt.maxLife;
      }
    }
    for (let i = tracers.length - 1; i >= 0; i--) {
      tracers[i].life -= dt;
      if (tracers[i].life <= 0) {
        scene.remove(tracers[i].line);
        tracers.splice(i, 1);
      }
    }
  }

  function updateCamera(dt) {
    if (keys['KeyQ']) camYaw += 2.2 * dt;
    if (camShake > 0) camShake = Math.max(0, camShake - dt * 2.8);

    const shakeX = camShake > 0 ? (Math.random() - 0.5) * camShake * 0.7 : 0;
    const shakeY = camShake > 0 ? (Math.random() - 0.5) * camShake * 0.7 : 0;

    const mode = CAM_MODES[camModeIdx];

    if (mode === 'HOOD' && player.vehicle) {
      const v = player.vehicle;
      const fwd = v.spec.type === 'heli' ? 1.5 : 0.7;
      const h = v.spec.type === 'heli' ? 2.4 : 1.52;
      camera.position.set(v.x + Math.sin(v.rotY) * fwd + shakeX, v.y + h + shakeY, v.z + Math.cos(v.rotY) * fwd);
      camera.lookAt(v.x + Math.sin(v.rotY) * 35, v.y + h - 0.5, v.z + Math.cos(v.rotY) * 35);
      return;
    }

    let dist = player.vehicle ? (player.vehicle.spec.type === 'heli' ? 17.5 : 10.8) : 6.4;
    let height = player.vehicle ? (player.vehicle.spec.type === 'heli' ? 6.8 : 4.1) : 2.9;

    if (mode === 'CLOSE') {
      dist *= 0.68;
      height *= 0.76;
    } else if (mode === 'HOOD') {
      dist = 3.2;
      height = 2.0;
    }

    const desiredX = player.x + Math.sin(camYaw) * dist;
    const desiredZ = player.z + Math.cos(camYaw) * dist;
    const desiredY = player.y + height + Math.sin(camPitch) * 3.0;

    // Prevent camera from clipping inside skyscraper walls!
    let finalX = desiredX;
    let finalZ = desiredZ;
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const testX = player.x + (desiredX - player.x) * t;
      const testZ = player.z + (desiredZ - player.z) * t;
      let blocked = false;
      for (let i = 0; i < buildingColliders.length; i++) {
        const b = buildingColliders[i];
        if (desiredY >= (b.height || 30)) continue;
        if (testX > b.minX - 0.6 && testX < b.maxX + 0.6 && testZ > b.minZ - 0.6 && testZ < b.maxZ + 0.6) {
          blocked = true;
          break;
        }
      }
      if (blocked) {
        const safeT = Math.max(0.25, (s - 1) / steps);
        finalX = player.x + (desiredX - player.x) * safeT;
        finalZ = player.z + (desiredZ - player.z) * safeT;
        break;
      }
    }

    camera.position.x += (finalX - camera.position.x) * Math.min(1, dt * 10);
    camera.position.y += (desiredY - camera.position.y) * Math.min(1, dt * 10);
    camera.position.z += (finalZ - camera.position.z) * Math.min(1, dt * 10);
    camera.position.x += shakeX;
    camera.position.y += shakeY;
    camera.lookAt(player.x, player.y + 1.55, player.z);
  }

  // ==================== RADAR MINIMAP ====================
  function drawMinimap() {
    const w = dom.minimapCanvas.width;
    const h = dom.minimapCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = 0.58;

    minimapCtx.clearRect(0, 0, w, h);
    minimapCtx.fillStyle = '#0f172a';
    minimapCtx.fillRect(0, 0, w, h);

    const toMap = (wx, wz) => [cx + (wx - player.x) * scale, cy + (wz - player.z) * scale];

    const [beachX] = toMap(140, 0);
    const [oceanX] = toMap(186, 0);
    minimapCtx.fillStyle = '#c2b280';
    minimapCtx.fillRect(beachX, 0, Math.max(0, oceanX - beachX), h);
    minimapCtx.fillStyle = '#0c4a6e';
    minimapCtx.fillRect(oceanX, 0, w - oceanX, h);

    minimapCtx.strokeStyle = '#334155';
    minimapCtx.lineWidth = 8;
    ROAD_COORDS.forEach((rc) => {
      const [vx] = toMap(rc, 0);
      minimapCtx.beginPath();
      minimapCtx.moveTo(vx, 0);
      minimapCtx.lineTo(vx, h);
      minimapCtx.stroke();

      const [, hz] = toMap(0, rc);
      minimapCtx.beginPath();
      minimapCtx.moveTo(0, hz);
      minimapCtx.lineTo(beachX, hz);
      minimapCtx.stroke();
    });

    // Helipad Icon
    const [hx, hy] = toMap(HELIPAD_POS.x, HELIPAD_POS.z);
    minimapCtx.fillStyle = '#fde047';
    minimapCtx.font = 'bold 11px sans-serif';
    minimapCtx.fillText('H', hx - 4, hy + 4);

    // Properties
    PROPERTY_DEFS.forEach((p) => {
      const [px, py] = toMap(p.beaconX, p.beaconZ);
      const owned = saveData.ownedProperties.includes(p.id);
      minimapCtx.fillStyle = owned ? '#22c55e' : '#eab308';
      minimapCtx.beginPath();
      minimapCtx.arc(px, py, 4.5, 0, Math.PI * 2);
      minimapCtx.fill();
    });

    // Auto Repair
    const [psx, psy] = toMap(PAY_N_SPRAY.x, PAY_N_SPRAY.z);
    minimapCtx.fillStyle = '#38bdf8';
    minimapCtx.fillRect(psx - 4, psy - 4, 8, 8);

    // Mission Beacon
    const [mx, my] = toMap(missionMarkerGroup.position.x, missionMarkerGroup.position.z);
    minimapCtx.fillStyle = activeMission ? '#38bdf8' : '#eab308';
    minimapCtx.beginPath();
    minimapCtx.arc(mx, my, 5.5, 0, Math.PI * 2);
    minimapCtx.fill();

    // Police
    policeCars.forEach((c) => {
      const [px, py] = toMap(c.x, c.z);
      minimapCtx.fillStyle =
        player.wanted > 0 ? (Date.now() % 300 < 150 ? '#ef4444' : '#38bdf8') : '#64748b';
      minimapCtx.beginPath();
      minimapCtx.arc(px, py, 3.6, 0, Math.PI * 2);
      minimapCtx.fill();
    });

    // Player Heading Arrow
    minimapCtx.save();
    minimapCtx.translate(cx, cy);
    minimapCtx.rotate(-player.rotY + Math.PI);
    minimapCtx.fillStyle = '#ffffff';
    minimapCtx.beginPath();
    minimapCtx.moveTo(0, -7);
    minimapCtx.lineTo(5, 6);
    minimapCtx.lineTo(0, 3);
    minimapCtx.lineTo(-5, 6);
    minimapCtx.closePath();
    minimapCtx.fill();
    minimapCtx.restore();
  }

  // ==================== MAIN LOOP ====================
  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const elapsed = now / 1000;

    if (gameMode === 'playing') {
      if (player.vehicle) updatePlayerVehicle(dt);
      else updatePlayerOnFoot(dt);

      updateTrafficAndPolice(dt, elapsed);
      updateWorldInteractions(dt, elapsed);
      updatePedestrians(dt);
      updateCamera(dt);
      drawMinimap();
    } else if (gameMode === 'menu') {
      const orbit = elapsed * 0.14;
      camera.position.set(55 + Math.cos(orbit) * 115, 42, 12 + Math.sin(orbit) * 115);
      camera.lookAt(25, 14, -10);
      if (oceanMesh) oceanMesh.position.y = -0.25 + Math.sin(elapsed * 1.4) * 0.14;
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  // ==================== UI & INPUT BINDINGS ====================
  dom.ownerNameInput.value = saveData.ownerName || 'Badhon';
  updateHUDStats();
  updateMissionHUD();

  function startGame() {
    const cleanName = (dom.ownerNameInput.value || 'Badhon').trim().slice(0, 18) || 'Badhon';
    saveData.ownerName = cleanName;
    persistSave();
    refreshPropertyVisuals();
    updateHUDStats();

    window.ViceAudio.init();
    window.ViceAudio.setPlaying(true);
    dom.startOverlay.classList.add('hidden');
    dom.hud.classList.remove('hidden');
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      dom.touchControls.classList.remove('hidden');
    }
    gameMode = 'playing';
    updateHUDStats();
    showBanner(`👑 WELCOME, ${cleanName.toUpperCase()}`, 'Press F/E near any Ride or Chopper · [O] Boss Panel', 3200);
    showRadioToast(window.ViceAudio.getStationName());
  }

  document.getElementById('btnPlay').addEventListener('click', startGame);
  document.getElementById('btnResetSave').addEventListener('click', () => {
    saveData = {
      ownerName: (dom.ownerNameInput.value || 'Badhon').trim() || 'Badhon',
      cash: 2500,
      ownedProperties: [],
      missionsCleared: 0,
    };
    persistSave();
    refreshPropertyVisuals();
    updateHUDStats();
    showBanner('🔄 NEW SAVE READY', 'Starting balance set to $2,500', 1800);
  });

  dom.btnExitVehicle.addEventListener('click', exitCurrentVehicle);

  document.getElementById('btnEmpire').addEventListener('click', () => {
    if (gameMode !== 'playing') return;
    gameMode = 'modal';
    window.ViceAudio.setPlaying(false);
    renderEmpireModal();
    dom.empireOverlay.classList.remove('hidden');
  });
  document.getElementById('btnCloseEmpire').addEventListener('click', closeModals);
  document.getElementById('btnCloseEmpireBottom').addEventListener('click', closeModals);

  document.getElementById('btnOwnerMenu').addEventListener('click', () => {
    if (gameMode !== 'playing') return;
    gameMode = 'modal';
    window.ViceAudio.setPlaying(false);
    dom.ownerOverlay.classList.remove('hidden');
  });
  document.getElementById('btnCloseOwner').addEventListener('click', closeModals);

  dom.ownerOverlay.querySelectorAll('[data-spawn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-spawn');
      const sx = THREE.MathUtils.clamp(player.x + Math.sin(player.rotY) * 8, WORLD_MIN_X + 8, WORLD_MAX_X - 8);
      const sz = THREE.MathUtils.clamp(player.z + Math.cos(player.rotY) * 8, WORLD_MIN_Z + 8, WORLD_MAX_Z - 8);
      spawnVehicle(key, sx, sz, player.rotY, 'parked');
      closeModals();
      window.ViceAudio.playCash();
      showBanner('👑 OWNER DELIVERY', `${VEHICLE_SPECS[key].name} delivered ahead!`, 2000);
    });
  });

  document.getElementById('bossAddCash').addEventListener('click', () => {
    addCash(5000);
    window.ViceAudio.playCash();
    showBanner('👑 OWNER TREASURY', '+$5,000 added to your wallet!', 2000);
  });
  document.getElementById('bossClearWanted').addEventListener('click', () => {
    player.wanted = 0;
    player.bustedTimer = 0;
    updateHUDStats();
    closeModals();
    showBanner('⭐ WANTED CLEARED', 'VCPD units stood down!', 2000);
  });
  document.getElementById('bossFullHealth').addEventListener('click', () => {
    player.health = 100;
    player.armor = 100;
    if (player.vehicle) {
      player.vehicle.health = 100;
      player.vehicle.nitro = 100;
    }
    updateHUDStats();
    closeModals();
    showBanner('❤️ FULL RESTORE', 'Health, Armor & Vehicle 100%!', 1800);
  });
  document.getElementById('bossTeleportTower').addEventListener('click', () => {
    teleportPlayer(-9, -24);
    closeModals();
    showBanner(`🏢 ${saveData.ownerName.toUpperCase()} SKY TOWER`, 'Arrived at Headquarters!', 2000);
  });

  dom.ownerOverlay.querySelectorAll('[data-sky]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applySkyTheme(btn.getAttribute('data-sky'));
      closeModals();
    });
  });

  function toggleRain() {
    isRaining = !isRaining;
    applySkyTheme(currentSkyKey);
    showBanner(isRaining ? '🌧️ METRO RAIN' : '☀️ CLEAR SKIES', isRaining ? 'Wet reflective roads active!' : 'Weather cleared.', 1800);
  }
  document.getElementById('bossToggleRain').addEventListener('click', () => {
    toggleRain();
    closeModals();
  });
  document.getElementById('btnWeather').addEventListener('click', toggleRain);

  function cycleCamera() {
    camModeIdx = (camModeIdx + 1) % CAM_MODES.length;
    updateHUDStats();
  }
  document.getElementById('btnCam').addEventListener('click', cycleCamera);

  document.getElementById('btnRadio').addEventListener('click', () => {
    window.ViceAudio.init();
    showRadioToast(window.ViceAudio.nextStation());
  });

  const skyOrder = ['golden', 'day', 'night'];
  document.getElementById('btnTime').addEventListener('click', () => {
    applySkyTheme(skyOrder[(skyOrder.indexOf(currentSkyKey) + 1) % skyOrder.length]);
  });

  document.getElementById('btnMute').addEventListener('click', (e) => {
    window.ViceAudio.init();
    const muted = window.ViceAudio.toggleMute();
    e.currentTarget.textContent = muted ? '🔇' : '🔊';
  });

  document.getElementById('btnPause').addEventListener('click', () => {
    if (gameMode === 'playing') {
      gameMode = 'paused';
      window.ViceAudio.setPlaying(false);
      dom.pauseOverlay.classList.remove('hidden');
    }
  });
  document.getElementById('btnResume').addEventListener('click', closeModals);
  document.getElementById('btnMainMenu').addEventListener('click', () => {
    dom.pauseOverlay.classList.add('hidden');
    dom.hud.classList.add('hidden');
    dom.crosshair.classList.add('hidden');
    dom.startOverlay.classList.remove('hidden');
    gameMode = 'menu';
    window.ViceAudio.setPlaying(false);
    updateHUDStats();
  });
  document.getElementById('btnRespawn').addEventListener('click', respawnPlayer);

  // Keyboard Controls (Both F and E cleanly enter & exit vehicles!)
  window.addEventListener('keydown', (e) => {
    if (document.activeElement === dom.ownerNameInput) return;
    keys[e.code] = true;

    if (gameMode === 'playing') {
      if (e.code === 'KeyF' || e.code === 'KeyE') handleInteract();
      else if (e.code === 'Digit1') { player.weaponIndex = 0; updateHUDStats(); }
      else if (e.code === 'Digit2') { player.weaponIndex = 1; updateHUDStats(); }
      else if (e.code === 'Digit3') { player.weaponIndex = 2; updateHUDStats(); }
      else if (e.code === 'KeyV') cycleCamera();
      else if (e.code === 'KeyU') toggleRain();
      else if (e.code === 'KeyR') showRadioToast(window.ViceAudio.nextStation());
      else if (e.code === 'KeyH' && player.vehicle && player.vehicle.spec.type !== 'heli') window.ViceAudio.playHorn();
      else if (e.code === 'KeyT') applySkyTheme(skyOrder[(skyOrder.indexOf(currentSkyKey) + 1) % skyOrder.length]);
      else if (e.code === 'KeyM') {
        const muted = window.ViceAudio.toggleMute();
        document.getElementById('btnMute').textContent = muted ? '🔇' : '🔊';
      } else if (e.code === 'KeyB') {
        gameMode = 'modal';
        window.ViceAudio.setPlaying(false);
        renderEmpireModal();
        dom.empireOverlay.classList.remove('hidden');
      } else if (e.code === 'KeyO') {
        gameMode = 'modal';
        window.ViceAudio.setPlaying(false);
        dom.ownerOverlay.classList.remove('hidden');
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        gameMode = 'paused';
        window.ViceAudio.setPlaying(false);
        dom.pauseOverlay.classList.remove('hidden');
      }
    } else if (gameMode === 'modal' || gameMode === 'paused') {
      if (e.code === 'Escape' || e.code === 'KeyP') closeModals();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // Mouse Orbit Drag & Left-Click Shoot
  renderer.domElement.addEventListener('mousedown', (e) => {
    if (gameMode !== 'playing' || e.button !== 0) return;
    isDragging = true;
    dragMoved = false;
    mouseDownPos = { x: e.clientX, y: e.clientY };
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    if (!player.vehicle) {
      isMouseFiring = true;
      fireActiveWeapon();
    }
  });
  window.addEventListener('mouseup', () => {
    isDragging = false;
    isMouseFiring = false;
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDragging || gameMode !== 'playing') return;
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    if (Math.hypot(e.clientX - mouseDownPos.x, e.clientY - mouseDownPos.y) > 5) dragMoved = true;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    camYaw -= dx * 0.006;
    camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.004, -0.05, 0.72);
  });

  // Touch Controls
  function bindTouch(id, code) {
    const el = document.getElementById(id);
    if (!el) return;
    const down = (ev) => { ev.preventDefault(); keys[code] = true; };
    const up = (ev) => { ev.preventDefault(); keys[code] = false; };
    el.addEventListener('touchstart', down, { passive: false });
    el.addEventListener('touchend', up, { passive: false });
    el.addEventListener('mousedown', down);
    el.addEventListener('mouseup', up);
  }
  bindTouch('tLeft', 'KeyA');
  bindTouch('tRight', 'KeyD');
  bindTouch('tUp', 'KeyW');
  bindTouch('tDown', 'KeyS');
  const tEnter = document.getElementById('tEnter');
  if (tEnter) tEnter.addEventListener('click', handleInteract);
  const tFire = document.getElementById('tFire');
  if (tFire) tFire.addEventListener('click', fireActiveWeapon);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
