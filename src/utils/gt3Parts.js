import * as THREE from 'three';

/**
 * Procedural diagonal twill carbon-fiber CanvasTexture for the GT3 wing blade.
 */
export function createCarbonTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#141619';
  ctx.fillRect(0, 0, size, size);

  const cell = 16;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const diag = ((x / cell) + (y / cell)) % 4;
      const g = ctx.createLinearGradient(x, y, x + cell, y + cell);
      if (diag < 2) {
        g.addColorStop(0, '#1e2126');
        g.addColorStop(0.5, '#2b2f36');
        g.addColorStop(1, '#121417');
      } else {
        g.addColorStop(0, '#121417');
        g.addColorStop(0.5, '#20242a');
        g.addColorStop(1, '#16181c');
      }
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cell, cell);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural cross-drilled carbon-ceramic brake rotor texture (Porsche PCCB style).
 */
export function createBrakeRotorTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Outer metallic/ceramic friction ring
  const rotorGrad = ctx.createRadialGradient(cx, cy, size * 0.24, cx, cy, size * 0.49);
  rotorGrad.addColorStop(0.0, '#3a3f46');
  rotorGrad.addColorStop(0.32, '#8b929b');
  rotorGrad.addColorStop(0.55, '#a8b0b8');
  rotorGrad.addColorStop(0.88, '#777e87');
  rotorGrad.addColorStop(1.0, '#4f555e');

  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.485, 0, Math.PI * 2);
  ctx.fillStyle = rotorGrad;
  ctx.fill();

  // Concentric swept brake pad wear grooves
  ctx.strokeStyle = 'rgba(20, 24, 28, 0.28)';
  ctx.lineWidth = 1.2;
  for (let r = size * 0.28; r < size * 0.47; r += 7) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Inner dark rotor hat / bell
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.255, 0, Math.PI * 2);
  ctx.fillStyle = '#1f2328';
  ctx.fill();

  // Center mounting bolts around hat perimeter
  const boltCount = 10;
  for (let i = 0; i < boltCount; i++) {
    const a = (i / boltCount) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * size * 0.23, cy + Math.sin(a) * size * 0.23, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#9aa2ab';
    ctx.fill();
  }

  // Cross-drilled ventilation hole spirals (characteristic 911 GT3 pattern)
  const spokes = 12;
  ctx.fillStyle = '#101214';
  for (let s = 0; s < spokes; s++) {
    const baseAngle = (s / spokes) * Math.PI * 2;
    for (let h = 0; h < 4; h++) {
      const r = size * (0.295 + h * 0.044);
      const a = baseAngle + h * 0.085;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Cast a vertical ray downward onto the car body meshes to find the exact decklid surface Y.
 */
function sampleDecklidY(raycaster, bodyMeshes, x, z, fallbackY) {
  raycaster.set(new THREE.Vector3(x, 3.0, z), new THREE.Vector3(0, -1, 0));
  const hits = raycaster.intersectObjects(bodyMeshes, false);
  if (hits.length > 0) {
    return hits[0].point.y;
  }
  return fallbackY;
}

/**
 * Build a fitted, authentic Porsche 911 GT3 Swan-Neck Rear Wing & Ducktail Lip
 * whose blade + sculpted endplates pivot live with mouse pointer motion.
 */
export function buildGT3SwanNeckWing({
  carBounds,
  bodyMeshes,
  paintMaterial,
  carbonMaterial,
  accentMaterial,
}) {
  const wingGroup = new THREE.Group();
  wingGroup.name = 'gt3_swan_neck_wing_assembly';

  const geometriesToDispose = [];
  const raycaster = new THREE.Raycaster();

  const carLen = carBounds.length || 4.57;
  const carW = carBounds.width || 1.98;
  const carH = carBounds.height || 1.30;

  // Rear decklid reference positions derived from the normalized car dimensions
  const uprightSpanX = carW * 0.21;  // ~0.42m left/right from center (matches Photo 2)
  const baseZ = -carLen * 0.355;     // over rear decklid louvers, cleanly aft of rear glass
  const wingZ = -carLen * 0.435;     // tightly cantilevered over rear tail edge like 992 GT3 Photo 1
  const wingSpan = carW * 0.89;      // ~1.76m (slightly narrower than rear fenders, matching Photo 2)
  const wingChord = 0.27;

  // Sample actual decklid surface height via raycasting so mounts sit 100% flush with zero floating gap
  const mountLeftY = sampleDecklidY(raycaster, bodyMeshes, -uprightSpanX, baseZ, carH * 0.68);
  const mountRightY = sampleDecklidY(raycaster, bodyMeshes, uprightSpanX, baseZ, carH * 0.68);
  const mountY = Math.min(mountLeftY, mountRightY);
  // Iconic 992 GT3 wing height: tight, purposeful, slightly below peak roofline (Photo 1)
  const wingHingeY = mountY + 0.195;

  // --- 1. Subtle integrated ducktail lip right on the rear decklid edge ---
  const lipZ = -carLen * 0.402;
  const lipY = sampleDecklidY(raycaster, bodyMeshes, 0, lipZ, mountY - 0.04);
  const lipShape = new THREE.Shape();
  lipShape.moveTo(0, 0);
  lipShape.quadraticCurveTo(-0.06, 0.012, -0.105, 0.048);
  lipShape.quadraticCurveTo(-0.112, 0.060, -0.095, 0.064);
  lipShape.quadraticCurveTo(-0.03, 0.035, 0.03, 0.006);
  lipShape.closePath();

  const lipWidth = carW * 0.62;
  const lipGeo = new THREE.ExtrudeGeometry(lipShape, {
    depth: lipWidth,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 16,
  });
  // Rotate so shape X maps to world Z (aft = -Z), extrusion depth maps to world X
  lipGeo.rotateY(Math.PI / 2);
  lipGeo.translate(-lipWidth / 2, 0, 0);

  // Gently curve ducktail lip downward at outer edges to hug rear fenders
  const lipPos = lipGeo.attributes.position;
  for (let i = 0; i < lipPos.count; i++) {
    const x = lipPos.getX(i);
    const nx = x / (lipWidth / 2);
    lipPos.setY(i, lipPos.getY(i) - nx * nx * 0.045);
    lipPos.setZ(i, lipPos.getZ(i) + nx * nx * 0.065);
  }
  lipGeo.computeVertexNormals();
  geometriesToDispose.push(lipGeo);

  const lipMesh = new THREE.Mesh(lipGeo, paintMaterial);
  lipMesh.position.set(0, lipY - 0.012, lipZ + 0.06);
  lipMesh.castShadow = true;
  lipMesh.receiveShadow = true;
  wingGroup.add(lipMesh);

  // --- 2. Sculpted Top-Mounted Swan-Neck Uprights (true gooseneck arch over the wing!) ---
  // Drawn in 2D local space: X = forward(+)/aft(-), Y = up(+) relative to mountY
  const dyTop = wingHingeY - mountY + 0.048;
  const dzWing = wingZ - baseZ; // negative (aft)

  const swanShape = new THREE.Shape();
  // Base planted slightly inside the decklid (-0.045) for seamless contact
  swanShape.moveTo(0.05, -0.045);
  swanShape.bezierCurveTo(0.035, 0.06, -0.02, dyTop * 0.78, dzWing + 0.11, dyTop + 0.048);
  swanShape.bezierCurveTo(dzWing + 0.04, dyTop + 0.072, dzWing - 0.03, dyTop + 0.062, dzWing - 0.045, dyTop + 0.012);
  // Drop directly onto TOP hinge bracket of the wing blade (tight mechanical lock!)
  swanShape.lineTo(dzWing - 0.032, dyTop - 0.042);
  swanShape.lineTo(dzWing + 0.032, dyTop - 0.042);
  // Inner curve sweeping smoothly back down into the decklid
  swanShape.bezierCurveTo(dzWing + 0.06, dyTop + 0.004, dzWing + 0.11, dyTop + 0.002, -0.005, 0.06);
  swanShape.bezierCurveTo(-0.04, 0.015, -0.055, -0.025, -0.07, -0.045);
  swanShape.closePath();

  const uprightThickness = 0.026;
  const swanGeo = new THREE.ExtrudeGeometry(swanShape, {
    depth: uprightThickness,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 20,
  });
  // Map shape X -> world Z (+X forward = +Z), extrusion depth -> centered on X
  swanGeo.rotateY(-Math.PI / 2);
  swanGeo.translate(uprightThickness / 2, 0, 0);
  swanGeo.computeVertexNormals();
  geometriesToDispose.push(swanGeo);

  // Anodized upright mounting brackets on top of the wing blade
  const bracketGeo = new THREE.BoxGeometry(0.044, 0.034, 0.11);
  geometriesToDispose.push(bracketGeo);

  const boltGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.052, 12);
  boltGeo.rotateZ(Math.PI / 2);
  geometriesToDispose.push(boltGeo);

  [-uprightSpanX, uprightSpanX].forEach((ux) => {
    const upright = new THREE.Mesh(swanGeo, carbonMaterial);
    upright.position.set(ux, mountY, baseZ);
    upright.castShadow = true;
    upright.receiveShadow = true;
    wingGroup.add(upright);

    // Small base plinth flange hugging the decklid cleanly
    const plinthGeo = new THREE.BoxGeometry(0.062, 0.026, 0.175);
    geometriesToDispose.push(plinthGeo);
    const plinth = new THREE.Mesh(plinthGeo, carbonMaterial);
    plinth.position.set(ux, mountY - 0.008, baseZ - 0.015);
    plinth.rotation.x = 0.14;
    wingGroup.add(plinth);

    const hingeBolt = new THREE.Mesh(boltGeo, accentMaterial);
    hingeBolt.position.set(ux, wingHingeY + 0.018, wingZ);
    wingGroup.add(hingeBolt);
  });

  // --- 3. Pivoting GT3 Airfoil Wing Blade & Sculpted Endplates (moves live with mouse!) ---
  const wingPivot = new THREE.Group();
  wingPivot.name = 'gt3_wing_blade_pivot';
  wingPivot.position.set(0, wingHingeY, wingZ);
  wingGroup.add(wingPivot);

  // Inverted cambered motorsport airfoil profile (leading edge at +Z, trailing edge at -Z)
  const foil = new THREE.Shape();
  foil.moveTo(wingChord * 0.48, 0.0); // leading edge
  // Upper surface (relatively flat/slightly curved)
  foil.bezierCurveTo(wingChord * 0.25, 0.022, -wingChord * 0.15, 0.026, -wingChord * 0.52, 0.042);
  // Subtle Gurney flap lip at trailing edge
  foil.lineTo(-wingChord * 0.52, 0.026);
  // Lower surface (deep curved Venturi underside for real downforce)
  foil.bezierCurveTo(-wingChord * 0.14, -0.008, wingChord * 0.24, -0.026, wingChord * 0.48, 0.0);
  foil.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(foil, {
    depth: wingSpan,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 20,
    steps: 18,
  });
  // Rotate so profile X -> world Z (+Z forward) and extrusion spans X symmetrically
  bladeGeo.rotateY(-Math.PI / 2);
  bladeGeo.translate(wingSpan / 2, 0, 0);

  // Apply gentle iconic 992 GT3 spanwise camber (subtle upward arch & rearward sweep toward tips)
  const bPos = bladeGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const nx = x / (wingSpan / 2); // -1 .. +1
    const absNx = Math.abs(nx);
    // Subtle graceful upward curve + rearward sweep toward outer tips
    bPos.setY(i, bPos.getY(i) + absNx * absNx * 0.028);
    bPos.setZ(i, bPos.getZ(i) - absNx * absNx * 0.075);
  }
  bladeGeo.computeVertexNormals();
  geometriesToDispose.push(bladeGeo);

  const bladeMesh = new THREE.Mesh(bladeGeo, carbonMaterial);
  bladeMesh.castShadow = true;
  bladeMesh.receiveShadow = true;
  wingPivot.add(bladeMesh);

  // Top-mounted attachment saddles seated onto the wing blade
  [-uprightSpanX, uprightSpanX].forEach((ux) => {
    const saddle = new THREE.Mesh(bracketGeo, carbonMaterial);
    saddle.position.set(ux, 0.025, 0.0);
    wingPivot.add(saddle);
  });

  // Crisp trailing-edge Gurney accent strip synced to the theme bar color
  const gurneyGeo = new THREE.BoxGeometry(wingSpan - 0.04, 0.012, 0.014);
  const gPos = gurneyGeo.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    const x = gPos.getX(i);
    const nx = x / (wingSpan / 2);
    const absNx = Math.abs(nx);
    gPos.setY(i, gPos.getY(i) + absNx * absNx * 0.028);
    gPos.setZ(i, gPos.getZ(i) - absNx * absNx * 0.075);
  }
  gurneyGeo.computeVertexNormals();
  geometriesToDispose.push(gurneyGeo);

  const gurneyStrip = new THREE.Mesh(gurneyGeo, accentMaterial);
  gurneyStrip.position.set(0, 0.036, -wingChord * 0.52);
  wingPivot.add(gurneyStrip);

  // --- 4. Sculpted GT3 Wing Endplates (swept fins flush with blade tips like Photo 1 & 2) ---
  const plateShape = new THREE.Shape();
  plateShape.moveTo(0.155, -0.036);
  plateShape.lineTo(-0.185, -0.024);
  plateShape.quadraticCurveTo(-0.205, -0.016, -0.198, 0.024);
  plateShape.lineTo(-0.165, 0.095);
  plateShape.quadraticCurveTo(-0.150, 0.106, -0.125, 0.106);
  plateShape.lineTo(0.09, 0.056);
  plateShape.quadraticCurveTo(0.16, 0.034, 0.168, -0.016);
  plateShape.closePath();

  const plateThick = 0.014;
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: plateThick,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 14,
  });
  plateGeo.rotateY(-Math.PI / 2);
  plateGeo.translate(plateThick / 2, 0, 0);
  plateGeo.computeVertexNormals();
  geometriesToDispose.push(plateGeo);

  const stripeGeo = new THREE.BoxGeometry(0.024, 0.011, 0.30);
  geometriesToDispose.push(stripeGeo);

  [-wingSpan / 2, wingSpan / 2].forEach((ex, idx) => {
    const sign = idx === 0 ? -1 : 1;
    const plate = new THREE.Mesh(plateGeo, paintMaterial);
    // Seated cleanly flush on the swept wing blade tip
    plate.position.set(ex + sign * 0.004, 0.018, -0.048);
    plate.rotation.z = sign * -0.10;
    plate.castShadow = true;
    plate.receiveShadow = true;
    wingPivot.add(plate);

    // Theme-color accent fin stripe along lower outer edge of each endplate
    const plateAccent = new THREE.Mesh(stripeGeo, accentMaterial);
    plateAccent.position.set(ex + sign * 0.010, -0.012, -0.058);
    plateAccent.rotation.z = sign * -0.10;
    plateAccent.rotation.x = -0.035;
    wingPivot.add(plateAccent);
  });

  return {
    wingGroup,
    wingPivot,
    dispose: () => {
      geometriesToDispose.forEach((g) => g.dispose());
    },
  };
}

/**
 * Split a merged left+right axle mesh into two separate BufferGeometries (side < 0 and side > 0)
 * in detached assemblyGroup identity space so each steered front wheel can spin independently
 * around its own kingpin/axle vector without wobbling or clipping!
 */
function splitMeshByX(mesh, assemblyInvMatrix) {
  const geo = mesh.geometry;
  if (!geo || !geo.attributes || !geo.attributes.position) return { left: null, right: null };

  const matWorldToAssembly = new THREE.Matrix4().multiplyMatrices(assemblyInvMatrix, mesh.matrixWorld);
  const posAttr = geo.attributes.position;
  const normAttr = geo.attributes.normal;
  const uvAttr = geo.attributes.uv;
  const indexAttr = geo.index;
  const normalMat = new THREE.Matrix3().getNormalMatrix(matWorldToAssembly);

  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const nTmp = new THREE.Vector3();

  const buildSide = (wantRight) => {
    const positions = [];
    const normals = [];
    const uvs = [];

    const pushVertex = (idx) => {
      vA.fromBufferAttribute(posAttr, idx).applyMatrix4(matWorldToAssembly);
      positions.push(vA.x, vA.y, vA.z);
      if (normAttr) {
        nTmp.fromBufferAttribute(normAttr, idx).applyMatrix3(normalMat).normalize();
        normals.push(nTmp.x, nTmp.y, nTmp.z);
      }
      if (uvAttr) {
        uvs.push(uvAttr.getX(idx), uvAttr.getY(idx));
      }
    };

    const triCount = indexAttr ? indexAttr.count / 3 : posAttr.count / 3;
    for (let t = 0; t < triCount; t++) {
      const i0 = indexAttr ? indexAttr.getX(t * 3) : t * 3;
      const i1 = indexAttr ? indexAttr.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = indexAttr ? indexAttr.getX(t * 3 + 2) : t * 3 + 2;

      vA.fromBufferAttribute(posAttr, i0).applyMatrix4(matWorldToAssembly);
      vB.fromBufferAttribute(posAttr, i1).applyMatrix4(matWorldToAssembly);
      vC.fromBufferAttribute(posAttr, i2).applyMatrix4(matWorldToAssembly);
      const cx = (vA.x + vB.x + vC.x) / 3;
      if ((wantRight && cx >= 0) || (!wantRight && cx < 0)) {
        pushVertex(i0);
        pushVertex(i1);
        pushVertex(i2);
      }
    }

    if (positions.length === 0) return null;
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    if (normals.length > 0) out.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    else out.computeVertexNormals();
    if (uvs.length > 0) out.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    return out;
  };

  return {
    left: buildSide(false),
    right: buildSide(true),
  };
}

/**
 * Compute exact wheel hub center, true steered axle direction (unit vector with nx > 0),
 * radius, and tire width in the wheel's own local frame using 2x2 XZ covariance PCA.
 */
function analyzeWheelGeometry(tireGeo) {
  const pos = tireGeo.attributes.position;
  const count = pos.count;
  if (count === 0) return null;

  let sx = 0, sy = 0, sz = 0;
  let minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    sx += x; sy += y; sz += z;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const cx = sx / count;
  const cy = (minY + maxY) * 0.5;
  const cz = sz / count;
  const radius = (maxY - minY) * 0.5;

  // 2x2 XZ covariance matrix: smallest variance direction is the exact wheel axle normal!
  let cxx = 0, czz = 0, cxz = 0;
  for (let i = 0; i < count; i++) {
    const dx = pos.getX(i) - cx;
    const dz = pos.getZ(i) - cz;
    cxx += dx * dx;
    czz += dz * dz;
    cxz += dx * dz;
  }
  const majorTheta = 0.5 * Math.atan2(2 * cxz, cxx - czz);
  // Test both majorTheta and majorTheta + PI/2; pick the smaller variance (the true axle!)
  const varAt = (t) => {
    const ct = Math.cos(t), st = Math.sin(t);
    return ct * ct * cxx + 2 * ct * st * cxz + st * st * czz;
  };
  let axleTheta = varAt(majorTheta) < varAt(majorTheta + Math.PI / 2)
    ? majorTheta
    : majorTheta + Math.PI / 2;

  let nx = Math.cos(axleTheta);
  let nz = Math.sin(axleTheta);
  if (nx < 0) { nx = -nx; nz = -nz; }

  // Project onto axle normal to measure true unskewed tire width & outer/inner face positions
  let minProj = Infinity, maxProj = -Infinity;
  for (let i = 0; i < count; i++) {
    const p = (pos.getX(i) - cx) * nx + (pos.getZ(i) - cz) * nz;
    if (p < minProj) minProj = p;
    if (p > maxProj) maxProj = p;
  }

  return {
    center: new THREE.Vector3(cx, cy, cz),
    radius,
    width: maxProj - minProj,
    minProj,
    maxProj,
    axleNormal: new THREE.Vector3(nx, 0, nz),
    steerRotY: Math.atan2(-nz, nx), // maps local +X onto exact steered axleNormal
  };
}

/**
 * Split ALL 4 wheels into exact individual steered local frames (zero wobble even for
 * the steered front wheels in car.glb!), handle BOTH dotted ("Cylinder.000") and
 * Three.js-sanitized dot-stripped ("Cylinder000") node names, mount flush cross-drilled
 * GT3 brake rotors & recessed flat centerlock caps inside every rim face, and keep
 * painted brake calipers (Material.001) bolted strictly stationary!
 */
export function buildGT3BrakeDiscs({
  assemblyGroup,
  loadedModel,
  rotorTexture,
  accentMaterial,
}) {
  const brakeGroup = new THREE.Group();
  brakeGroup.name = 'gt3_brake_discs';
  const geometriesToDispose = [];
  const materialsToDispose = [];
  const wheelPivots = [];
  const rearTireOffsets = [];

  const rootTarget = assemblyGroup || loadedModel;
  rootTarget.add(brakeGroup);
  rootTarget.updateMatrixWorld(true);
  const assemblyInvMatrix = new THREE.Matrix4().copy(rootTarget.matrixWorld).invert();

  const rotorMat = new THREE.MeshStandardMaterial({
    map: rotorTexture,
    transparent: true,
    metalness: 0.78,
    roughness: 0.34,
    side: THREE.DoubleSide,
  });
  materialsToDispose.push(rotorMat);

  // Collect pure wheel axle nodes — matching BOTH "Cylinder.000"/"Cylinder000" and "Cylinder.001"/"Cylinder001"
  const axleMap = new Map();
  const normName = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  loadedModel.traverse((child) => {
    if (!child.isMesh) return;
    const matName = (child.userData.origMatName || (child.material && child.material.name) || '').toLowerCase();
    const pName = normName(child.parent && child.parent.name);
    const mName = normName(child.name);

    const isAxle0 = pName.startsWith('cylinder000') || mName.startsWith('cylinder000');
    const isAxle1 = pName.startsWith('cylinder001') || mName.startsWith('cylinder001');
    if (!isAxle0 && !isAxle1) return;

    const axleKey = isAxle0 ? 'axle0' : 'axle1';
    if (!axleMap.has(axleKey)) {
      axleMap.set(axleKey, { tireMesh: null, rimMesh: null, rotatingMeshes: [] });
    }
    const entry = axleMap.get(axleKey);

    // Keep brake calipers (material.001) strictly bolted stationary!
    if (matName === 'material.001') return;

    if (matName === 'rubber' || matName === 'silver' || matName === 'plastic') {
      entry.rotatingMeshes.push(child);
    }
    if (matName === 'rubber') entry.tireMesh = child;
    if (matName === 'silver') entry.rimMesh = child;
  });

  let validHubCount = 0;

  axleMap.forEach((entry) => {
    if (!entry.tireMesh || entry.rotatingMeshes.length === 0) return;

    // Split tire mesh into left & right wheels to analyze each wheel's exact hub & steering angle
    const splitTires = splitMeshByX(entry.tireMesh, assemblyInvMatrix);
    if (splitTires.left) geometriesToDispose.push(splitTires.left);
    if (splitTires.right) geometriesToDispose.push(splitTires.right);

    const sideEntries = [
      { side: -1, tireGeo: splitTires.left },
      { side: 1, tireGeo: splitTires.right },
    ].filter((s) => s.tireGeo !== null);

    // Analyze each wheel's exact rim outer face (for flush recessed centerlock cap)
    const splitRims = entry.rimMesh ? splitMeshByX(entry.rimMesh, assemblyInvMatrix) : { left: null, right: null };
    if (splitRims.left) geometriesToDispose.push(splitRims.left);
    if (splitRims.right) geometriesToDispose.push(splitRims.right);

    // Split every rotating mesh (rubber, silver, plastic) into independent left & right wheel geometries
    const perSideGeos = { '-1': [], '1': [] };
    entry.rotatingMeshes.forEach((mesh) => {
      const split = splitMeshByX(mesh, assemblyInvMatrix);
      if (split.left) {
        geometriesToDispose.push(split.left);
        perSideGeos['-1'].push({ geo: split.left, material: mesh.material });
      }
      if (split.right) {
        geometriesToDispose.push(split.right);
        perSideGeos['1'].push({ geo: split.right, material: mesh.material });
      }
      // Hide the original merged pair mesh so only the 2 true independent wheels render!
      mesh.visible = false;
      mesh.castShadow = false;
    });

    sideEntries.forEach(({ side, tireGeo }) => {
      const info = analyzeWheelGeometry(tireGeo);
      if (!info || info.radius < 0.18 || info.radius > 0.50) return;

      validHubCount += 1;
      const isRear = info.center.z < 0;

      // Measure exact outer rim face offset along the steered axle normal so centerlock sits FLUSH
      const rimGeo = side < 0 ? splitRims.left : splitRims.right;
      let outerRimFaceX = side > 0 ? info.maxProj * 0.80 : info.minProj * 0.80;
      if (rimGeo) {
        const rp = rimGeo.attributes.position;
        let maxR = -Infinity;
        let minR = Infinity;
        for (let i = 0; i < rp.count; i++) {
          const p =
            (rp.getX(i) - info.center.x) * info.axleNormal.x +
            (rp.getZ(i) - info.center.z) * info.axleNormal.z;
          if (p > maxR) maxR = p;
          if (p < minR) minR = p;
        }
        // Place centerlock slightly RECESSED inside the wheel's true outer rim plane (zero sticking out!)
        outerRimFaceX = side > 0 ? maxR - 0.022 : minR + 0.022;
      }

      // 1. Steer Frame: sits at exact wheel hub center, oriented to match steered kingpin yaw!
      const steerFrame = new THREE.Group();
      steerFrame.name = `wheel_steer_${isRear ? 'rear' : 'front'}_${side < 0 ? 'L' : 'R'}`;
      steerFrame.position.copy(info.center);
      steerFrame.rotation.y = info.steerRotY;
      brakeGroup.add(steerFrame);

      // 2. Spin Pivot: rotates ONLY around local +X (the wheel's EXACT steered axle vector!)
      const spinPivot = new THREE.Group();
      spinPivot.name = `wheel_spin_${isRear ? 'rear' : 'front'}_${side < 0 ? 'L' : 'R'}`;
      steerFrame.add(spinPivot);

      // Pre-transform each split mesh geometry from assembly space into steerFrame's local space
      steerFrame.updateMatrixWorld(true);
      const toSteerLocal = new THREE.Matrix4().copy(steerFrame.matrixWorld).invert().multiply(rootTarget.matrixWorld);

      perSideGeos[String(side)].forEach(({ geo, material }) => {
        const cloned = geo.clone();
        cloned.applyMatrix4(toSteerLocal);
        geometriesToDispose.push(cloned);
        const m = new THREE.Mesh(cloned, material);
        m.castShadow = true;
        m.receiveShadow = true;
        spinPivot.add(m);
      });

      // 3. Flush Cross-Drilled Ceramic Brake Rotor (in steerFrame local space, behind spokes & caliper!)
      const rotorRadius = info.radius * 0.60;
      const discGeo = new THREE.CircleGeometry(rotorRadius, 40);
      geometriesToDispose.push(discGeo);
      const discMesh = new THREE.Mesh(discGeo, rotorMat);
      discMesh.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      discMesh.position.set(side * (info.width * 0.04), 0, 0);
      spinPivot.add(discMesh);

      // 4. Flush Recessed Centerlock Wheel Cap (thin flat disc seated cleanly inside hub — NO protruding bolt!)
      const capRadius = info.radius * 0.088;
      const capGeo = new THREE.CylinderGeometry(capRadius, capRadius, 0.008, 24);
      capGeo.rotateZ(Math.PI / 2);
      geometriesToDispose.push(capGeo);
      const capMesh = new THREE.Mesh(capGeo, accentMaterial);
      capMesh.position.set(outerRimFaceX, 0, 0);
      spinPivot.add(capMesh);

      if (isRear) {
        rearTireOffsets.push(new THREE.Vector3(info.center.x, 0.08, info.center.z));
      }

      wheelPivots.push({
        pivot: spinPivot,
        isRear,
        radius: info.radius,
        steerDeg: +(info.steerRotY * 180 / Math.PI).toFixed(1),
      });
    });
  });

  return {
    brakeGroup,
    wheelPivots,
    rearTireOffsets,
    hubCount: validHubCount,
    dispose: () => {
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
    },
  };
}
