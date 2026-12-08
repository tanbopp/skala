import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  LUAS_PER_ORANG,
  SISI_MINIMAL,
  TINGGI_DINDING,
  TINGGI_ORANG,
  RASIO_LEBAR_ORANG,
  MAKS_ORANG,
  STORAGE_KEY,
  PRESET_GROUP_COLORS
} from './constants.js';
import {
  escapeHtml,
  parsePositiveFloat,
  parseMmToMeters,
  parseCmToMeters
} from './utils.js';
import { createPersonTexture } from './textures.js';
import { initCustomSelects } from './customSelect.js';

export function initSimulation() {

    // =========================================================================
    // REFERENSI ELEMEN DOM
    // =========================================================================
    const container = document.getElementById('canvas-container');
    const modeSelect = document.getElementById('modeSelect');
    const personControls = document.getElementById('personControls');
    const openPersonModalBtn = document.getElementById('openPersonModalBtn');
    const personModal = document.getElementById('personModal');
    const closePersonModalBtn = document.getElementById('closePersonModalBtn');
    const savePersonModalBtn = document.getElementById('savePersonModalBtn');
    const modalPeopleInput = document.getElementById('modalPeopleInput');
    const personHeightInput = document.getElementById('personHeightInput');
    const personRandomSelect = document.getElementById('personRandomSelect');
    const personFormationSelect = document.getElementById('personFormationSelect');
    const personOrientSelect = document.getElementById('personOrientSelect');
    const densityPresetSelect = document.getElementById('densityPresetSelect');
    const boxControls = document.getElementById('boxControls');
    const openBoxModalBtn = document.getElementById('openBoxModalBtn');
    const boxModal = document.getElementById('boxModal');
    const closeBoxModalBtn = document.getElementById('closeBoxModalBtn');
    const saveBoxModalBtn = document.getElementById('saveBoxModalBtn');
    const openRoomModalBtn = document.getElementById('openRoomModalBtn');
    const roomModal = document.getElementById('roomModal');
    const closeRoomModalBtn = document.getElementById('closeRoomModalBtn');
    const saveRoomModalBtn = document.getElementById('saveRoomModalBtn');
    const peopleInput = document.getElementById('peopleInput');
    const boxLengthInput = document.getElementById('boxLengthInput');
    const boxWidthInput = document.getElementById('boxWidthInput');
    const boxHeightInput = document.getElementById('boxHeightInput');
    const boxGapInput = document.getElementById('boxGapInput');
    const boxCountInput = document.getElementById('boxCountInput');
    const boxQuickCountInput = document.getElementById('boxQuickCountInput');
    const refPersonToggle = document.getElementById('refPersonToggle');
    let refPersonVisible = true;
    refPersonToggle.addEventListener('click', () => {
      refPersonVisible = !refPersonVisible;
      refPersonToggle.classList.toggle('active', refPersonVisible);
      refPersonToggle.setAttribute('aria-checked', String(refPersonVisible));
      if (currentMode === 'box') {
        refPersonMesh.visible = refPersonVisible;
        requestRender();
      }
    });

    const boxStackToggle = document.getElementById('boxStackToggle');
    let boxStackEnabled = true;
    boxStackToggle.addEventListener('click', () => {
      boxStackEnabled = !boxStackEnabled;
      boxStackToggle.classList.toggle('active', boxStackEnabled);
      boxStackToggle.setAttribute('aria-checked', String(boxStackEnabled));
      updateSimulation(false);
    });

    const boxColorSelect = document.getElementById('boxColorSelect');
    const roomModeSelect = document.getElementById('roomModeSelect');
    const customRoomControls = document.getElementById('customRoomControls');
    const roomLengthInput = document.getElementById('roomLengthInput');
    const roomWidthInput = document.getElementById('roomWidthInput');
    const roomHeightInput = document.getElementById('roomHeightInput');
    const noticeBanner = document.getElementById('noticeBanner');
    const statsBar = document.getElementById('statsBar');
    const heightTooltip = document.getElementById('heightTooltip');

    // =========================================================================
    // INISIALISASI SCENE THREE.JS (RINGAN, ON-DEMAND RENDER)
    // =========================================================================
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf9f9f8);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      500
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minPolarAngle = 0.05; // Izinkan sudut pandang atas penuh (tampak denah)
    controls.maxPolarAngle = Math.PI / 2 - 0.02; // Cegah kamera menembus ke bawah lantai
    controls.minDistance = 2;
    controls.maxDistance = 220;
    controls.addEventListener('start', () => container.classList.add('is-orbiting'));
    controls.addEventListener('end', () => container.classList.remove('is-orbiting'));
    controls.autoRotateSpeed = 1.2;
    const autoRotateToggle = document.getElementById('autoRotateToggle');
    function setAutoRotateEnabled(val, notify = false) {
      controls.autoRotate = Boolean(val);
      if (autoRotateToggle) {
        autoRotateToggle.classList.toggle('active', controls.autoRotate);
        autoRotateToggle.setAttribute('aria-checked', String(controls.autoRotate));
      }
      if (controls.autoRotate) requestRender();
      if (notify) showToast(controls.autoRotate ? 'Putar otomatis aktif' : 'Putar otomatis mati');
    }
    if (autoRotateToggle) {
      autoRotateToggle.addEventListener('click', () => {
        setAutoRotateEnabled(!controls.autoRotate, true);
      });
    }

    // =========================================================================
    // TEKSTUR SILUET ORANG 2D DARI SVG
    // =========================================================================
    const personTexture = createPersonTexture(() => {
      if (typeof requestRender === 'function') requestRender();
    });

    // =========================================================================
    // GRUP OBJEK RUANGAN & INSTANCED MESH ORANG (BILLBOARD 2D)
    // =========================================================================
    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    // Geometri bidang 2D untuk 1 orang, titik pangkal (0,0,0) tepat di telapak kaki
    const personWidth = TINGGI_ORANG * RASIO_LEBAR_ORANG * (62 / 54);
    const personGeom = new THREE.PlaneGeometry(personWidth, TINGGI_ORANG * (166 / 158));
    personGeom.translate(0, (TINGGI_ORANG * (166 / 158)) / 2 - 0.02, 0);

    // Material custom ringan agar setiap instance otomatis menghadap kamera (cylindrical billboard)
    const personMat = new THREE.MeshBasicMaterial({
      map: personTexture,
      color: 0xffffff,
      transparent: true,
      alphaTest: 0.45,
      side: THREE.DoubleSide
    });

    personMat.onBeforeCompile = (shader) => {
      // Gunakan vUv karena aplikasi menggunakan Three.js r128
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #ifdef USE_MAP
          vec4 texelColor = texture2D( map, vUv );
          diffuseColor.a *= texelColor.a;
        #endif
        `
      );

      // Pisahkan area isi siluet (texelColor.r mendekati 1) dan area stroke tepi (texelColor.r mendekati 0):
      // Isi mengikuti warna instanceColor (hitam / abu-abu), sedangkan stroke tepi menjadi putih murni (#ffffff).
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        #ifdef USE_MAP
          vec4 strokeSample = texture2D( map, vUv );
          float fillMask = smoothstep(0.35, 0.85, strokeSample.r);
          diffuseColor.rgb = mix(vec3(1.0), diffuseColor.rgb, fillMask);
        #endif
        `
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        // Arah hadap mengikuti arah horizontal kamera (sejajar bidang kamera di sumbu XZ, tetap berdiri tegak di sumbu Y)
        vec3 camForward = vec3(viewMatrix[0][2], 0.0, viewMatrix[2][2]);
        if (length(camForward) < 0.0001) camForward = vec3(0.0, 0.0, 1.0);
        vec3 forward = normalize(camForward);
        vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), forward));
        transformed = right * position.x + vec3(0.0, 1.0, 0.0) * position.y + forward * position.z;
        `
      );
    };

    const peopleMesh = new THREE.InstancedMesh(personGeom, personMat, MAKS_ORANG);
    peopleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    peopleMesh.frustumCulled = false;
    peopleMesh.renderOrder = 1;
    scene.add(peopleMesh);

    // Siluet orang referensi di pojok luar ruangan saat mode Box aktif
    const refPersonMesh = new THREE.Mesh(personGeom, personMat);
    refPersonMesh.visible = false;
    refPersonMesh.renderOrder = 2;
    scene.add(refPersonMesh);

    // =========================================================================
    // INSTANCED MESH UNTUK BOX (DINDING PUTIH HALUS + GARIS TEPI HITAM/ABU)
    // =========================================================================
    const boxUnitGeom = new THREE.BoxGeometry(1, 1, 1);
    boxUnitGeom.translate(0, 0.5, 0); // Pangkal bawah tepat di y = 0

    const boxMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92
    });

    const boxMesh = new THREE.InstancedMesh(boxUnitGeom, boxMat, MAKS_ORANG);
    boxMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    boxMesh.frustumCulled = false;
    boxMesh.renderOrder = 1;
    boxMesh.visible = false;
    for (let i = 0; i < MAKS_ORANG; i++) {
      boxMesh.setColorAt(i, new THREE.Color(0xf5f5f5));
    }
    if (boxMesh.instanceColor) {
      boxMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
      boxMesh.instanceColor.needsUpdate = true;
    }
    scene.add(boxMesh);

    // Garis tepi (edges) untuk setiap box agar bentuknya tegas dan mudah dibaca
    const boxEdgeGeom = new THREE.EdgesGeometry(boxUnitGeom);
    const boxEdgeMat = new THREE.LineBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 1
    });
    const boxEdgesInstanced = new THREE.LineSegments(boxEdgeGeom, boxEdgeMat);
    // Gunakan grup garis tepi terpisah per box agar setiap box punya garis tepi akurat
    const boxEdgesGroup = new THREE.Group();
    boxEdgesGroup.visible = false;
    boxEdgesGroup.renderOrder = 2;
    scene.add(boxEdgesGroup);

    function rebuildBoxEdges(count, bx, by, bz, positions) {
      while (boxEdgesGroup.children.length > 0) {
        const c = boxEdgesGroup.children[0];
        if (c.geometry) c.geometry.dispose();
        boxEdgesGroup.remove(c);
      }

      if (count <= 0) return;

      const edgePositions = [];
      const localEdgeVerts = boxEdgeGeom.attributes.position.array;

      for (let i = 0; i < count; i++) {
        const p = positions[i];
        const baseY = p.y || 0;
        for (let k = 0; k < localEdgeVerts.length; k += 3) {
          edgePositions.push(
            p.x + localEdgeVerts[k] * bx,
            baseY + localEdgeVerts[k + 1] * by,
            p.z + localEdgeVerts[k + 2] * bz
          );
        }
      }

      const mergedGeom = new THREE.BufferGeometry();
      mergedGeom.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
      const lines = new THREE.LineSegments(mergedGeom, boxEdgeMat);
      lines.renderOrder = 2;
      boxEdgesGroup.add(lines);
    }

    // =========================================================================
    // GARIS UKUR TINGGI & DETEKSI HOVER 1 DETIK PADA ORANG / BOX
    // =========================================================================
    const measureGroup = new THREE.Group();
    measureGroup.visible = false;
    measureGroup.renderOrder = 999;
    scene.add(measureGroup);

    const measureMat = new THREE.LineBasicMaterial({
      color: 0x000000,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      opacity: 0
    });
    const tickHalf = 0.08;
    const measurePoints = [
      // Garis vertikal tinggi badan
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, TINGGI_ORANG, 0),
      // Garis batas bawah (kaki/bawah)
      new THREE.Vector3(-tickHalf, 0, 0),
      new THREE.Vector3(tickHalf, 0, 0),
      // Garis batas atas (kepala/atas)
      new THREE.Vector3(-tickHalf, TINGGI_ORANG, 0),
      new THREE.Vector3(tickHalf, TINGGI_ORANG, 0)
    ];
    const measureGeom = new THREE.BufferGeometry().setFromPoints(measurePoints);
    const measureLines = new THREE.LineSegments(measureGeom, measureMat);
    measureLines.renderOrder = 999;
    measureGroup.add(measureLines);

    function setMeasureHeightGeometry(heightMeters) {
      const h = Math.max(0.05, heightMeters);
      const posAttr = measureGeom.attributes.position;
      // Titik 1: ujung atas garis vertikal
      posAttr.setXYZ(1, 0, h, 0);
      // Titik 4 & 5: garis tick atas
      posAttr.setXYZ(4, -tickHalf, h, 0);
      posAttr.setXYZ(5, tickHalf, h, 0);
      posAttr.needsUpdate = true;
    }

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    const personPositions = [];
    const personHeights = [];
    let currentMode = 'person';
    let currentPersonBaseHeight = TINGGI_ORANG;
    let currentPersonRandom = false;
    let currentBoxDims = { l: 1, w: 1, h: 1, gap: 0.08 };
    let currentRoomDims = { l: 5, w: 5, h: TINGGI_DINDING };
    let hoverCandidateId = -1;
    let activeMeasuredId = -1;
    let hoverTimer = null;
    let roomEdgesMat = null;
    let doorMat = null;
    let windowMat = null;
    let overloadMesh = null;
    let targetOverloadOpacity = 0;
    let gridLines1m = null;
    let gridLines5m = null;
    let gridVisible = true;
    let roomLineOpacity = 1;
    let doorLinesObj = null;
    let windowLinesObj = null;
    let archVisible = true;
    let spacingRingsEnabled = false;
    const spacingRingsMat = new THREE.LineBasicMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.65 });
    const spacingRingsLines = new THREE.LineSegments(new THREE.BufferGeometry(), spacingRingsMat);
    spacingRingsLines.visible = false;
    scene.add(spacingRingsLines);

    function rebuildSpacingRings() {
      if (!spacingRingsEnabled || currentMode !== 'person' || personPositions.length === 0) {
        spacingRingsLines.visible = false;
        return;
      }
      const segs = 24;
      const radius = 0.5;
      const pts = [];
      for (let i = 0; i < personPositions.length; i++) {
        const p = personPositions[i];
        if (!p) continue;
        for (let s = 0; s < segs; s++) {
          const a1 = (s / segs) * Math.PI * 2;
          const a2 = ((s + 1) / segs) * Math.PI * 2;
          pts.push(
            new THREE.Vector3(p.x + Math.cos(a1) * radius, 0.008, p.z + Math.sin(a1) * radius),
            new THREE.Vector3(p.x + Math.cos(a2) * radius, 0.008, p.z + Math.sin(a2) * radius)
          );
        }
      }
      spacingRingsLines.geometry.dispose();
      spacingRingsLines.geometry = new THREE.BufferGeometry().setFromPoints(pts);
      spacingRingsLines.visible = true;
    }

    // Status animasi fade transisi warna
    const defaultPersonColor = new THREE.Color(0x000000);
    const dimmedPersonColor = new THREE.Color(0xc4c4c4);
    const defaultBoxFillColor = new THREE.Color(0xf3f4f6);
    const dimmedBoxFillColor = new THREE.Color(0xe5e7eb);
    const defaultRoomColor = new THREE.Color(0x000000);
    const dimmedRoomColor = new THREE.Color(0xcfcfcf);
    const currentPersonColors = Array.from({ length: MAKS_ORANG }, () => defaultPersonColor.clone());
    const targetPersonColors = Array.from({ length: MAKS_ORANG }, () => defaultPersonColor.clone());
    const currentRoomColor = defaultRoomColor.clone();
    const targetRoomColor = defaultRoomColor.clone();
    let targetMeasureOpacity = 0;
    let colorTransitionActive = false;

    let nextGroupId = 2;
    const personGroups = [
      { id: 1, name: 'Umum', color: '#111111', count: 0 }
    ];
    const personAssignments = new Map(); // index -> { name: string, groupId: number }

    function getPersonGroup(index) {
      const assign = personAssignments.get(index);
      if (assign && assign.groupId) {
        const found = personGroups.find((g) => g.id === assign.groupId);
        if (found) return found;
      }
      let cursor = 0;
      for (let i = 0; i < personGroups.length; i++) {
        const c = Math.max(0, parseInt(personGroups[i].count, 10) || 0);
        if (c > 0 && index >= cursor && index < cursor + c) {
          return personGroups[i];
        }
        cursor += c;
      }
      return personGroups[0] || null;
    }

    function getPersonColor(index) {
      if (!groupModeEnabled) return defaultPersonColor;
      const grp = getPersonGroup(index);
      return grp ? new THREE.Color(grp.color) : defaultPersonColor;
    }

    function applyHighlightState(selectedId, immediate = false) {
      const activeMesh = currentMode === 'person' ? peopleMesh : boxMesh;
      const count = activeMesh.count;

      if (currentMode === 'person') {
        if (selectedId === -1) {
          for (let i = 0; i < count; i++) {
            targetPersonColors[i].copy(getPersonColor(i));
          }
          targetRoomColor.copy(defaultRoomColor);
          targetMeasureOpacity = 0;
        } else {
          for (let i = 0; i < count; i++) {
            targetPersonColors[i].copy(i === selectedId ? getPersonColor(i) : dimmedPersonColor);
          }
          targetRoomColor.copy(dimmedRoomColor);
          targetMeasureOpacity = 1;
        }
      } else {
        if (selectedId === -1) {
          for (let i = 0; i < count; i++) {
            targetPersonColors[i].copy(defaultBoxFillColor);
          }
          boxEdgeMat.color.setHex(0x000000);
          refPersonMesh.material.color.setHex(0x000000);
          targetRoomColor.copy(defaultRoomColor);
          targetMeasureOpacity = 0;
        } else {
          for (let i = 0; i < count; i++) {
            targetPersonColors[i].copy(i === selectedId ? new THREE.Color(0xe5e5e5) : dimmedBoxFillColor);
          }
          boxEdgeMat.color.setHex(0x525252);
          refPersonMesh.material.color.setHex(0xc4c4c4);
          targetRoomColor.copy(dimmedRoomColor);
          targetMeasureOpacity = 1;
        }
      }

      if (typeof renderPersonLabels === 'function') {
        renderPersonLabels();
      }

      if (immediate) {
        for (let i = 0; i < count; i++) {
          currentPersonColors[i].copy(targetPersonColors[i]);
          activeMesh.setColorAt(i, currentPersonColors[i]);
        }
        if (activeMesh.instanceColor) activeMesh.instanceColor.needsUpdate = true;
        currentRoomColor.copy(targetRoomColor);
        if (roomEdgesMat) roomEdgesMat.color.copy(currentRoomColor);
        if (doorMat) doorMat.color.copy(currentRoomColor);
        if (windowMat) windowMat.color.copy(currentRoomColor);
        measureMat.opacity = targetMeasureOpacity;
        measureGroup.visible = targetMeasureOpacity > 0.01;
        colorTransitionActive = false;
      } else {
        colorTransitionActive = true;
        requestRender();
      }
    }

    function updateColorTransitions() {
      if (!colorTransitionActive) return false;

      const activeMesh = currentMode === 'person' ? peopleMesh : boxMesh;
      const lerpFactor = 0.16;
      let stillAnimating = false;
      const count = activeMesh.count;

      for (let i = 0; i < count; i++) {
        const curr = currentPersonColors[i];
        const targ = targetPersonColors[i];
        if (Math.abs(curr.r - targ.r) > 0.004) {
          curr.lerp(targ, lerpFactor);
          stillAnimating = true;
        } else {
          curr.copy(targ);
        }
        activeMesh.setColorAt(i, curr);
      }
      if (activeMesh.instanceColor) {
        activeMesh.instanceColor.needsUpdate = true;
      }

      if (Math.abs(currentRoomColor.r - targetRoomColor.r) > 0.004) {
        currentRoomColor.lerp(targetRoomColor, lerpFactor);
        stillAnimating = true;
      } else {
        currentRoomColor.copy(targetRoomColor);
      }
      if (roomEdgesMat) {
        roomEdgesMat.color.copy(currentRoomColor);
        if (doorMat) doorMat.color.copy(currentRoomColor);
        if (windowMat) windowMat.color.copy(currentRoomColor);
      }

      if (Math.abs(measureMat.opacity - targetMeasureOpacity) > 0.01) {
        measureMat.opacity += (targetMeasureOpacity - measureMat.opacity) * lerpFactor;
        stillAnimating = true;
      } else {
        measureMat.opacity = targetMeasureOpacity;
      }

      measureGroup.visible = measureMat.opacity > 0.01;
      colorTransitionActive = stillAnimating;
      return stillAnimating;
    }

    function clearMeasurement(immediate = false) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
      hoverCandidateId = -1;
      if (activeMeasuredId !== -1 || immediate) {
        activeMeasuredId = -1;
        applyHighlightState(-1, immediate);
        heightTooltip.classList.remove('visible');
        requestRender();
      }
    }

    function showMeasurement(instanceId) {
      if (instanceId < 0 || instanceId >= personPositions.length) return;
      activeMeasuredId = instanceId;

      if (currentMode === 'person') {
        const hMeters = personHeights[instanceId] || currentPersonBaseHeight;
        setMeasureHeightGeometry(hMeters);
        heightTooltip.textContent = `${Math.round(hMeters * 1000).toLocaleString('id-ID')} mm`;
      } else {
        setMeasureHeightGeometry(currentBoxDims.h);
        const hCm = Math.round(currentBoxDims.h * 100);
        heightTooltip.textContent = `${hCm.toLocaleString('id-ID')} cm`;
      }

      applyHighlightState(instanceId, false);
      measureGroup.visible = true;
      updateMeasurementVisuals();
      heightTooltip.classList.add('visible');
      requestRender();
    }

    function updateMeasurementVisuals() {
      if (!measureGroup.visible || activeMeasuredId < 0 || activeMeasuredId >= personPositions.length) return;

      const pPos = personPositions[activeMeasuredId];
      const baseY = pPos.y || 0;
      const objHeight = currentMode === 'person'
        ? (personHeights[activeMeasuredId] || currentPersonBaseHeight)
        : currentBoxDims.h;
      const objScaleY = currentMode === 'person' ? (objHeight / TINGGI_ORANG) : 1;
      const objHalfWidth = currentMode === 'person'
        ? personWidth * 0.5 * objScaleY
        : Math.max(currentBoxDims.l, currentBoxDims.w) * 0.5;

      // Arah horizontal kamera agar garis ukur selalu berdiri di sisi kanan objek dari sudut pandang kamera
      const camForward = new THREE.Vector3();
      camera.getWorldDirection(camForward);
      camForward.y = 0;
      if (camForward.lengthSq() < 0.0001) camForward.set(0, 0, -1);
      camForward.normalize();

      const camRight = new THREE.Vector3().crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();
      const offsetDist = objHalfWidth + 0.12;

      const anchorPos = new THREE.Vector3(
        pPos.x + camRight.x * offsetDist,
        baseY,
        pPos.z + camRight.z * offsetDist
      );

      measureGroup.position.copy(anchorPos);
      // Putar garis batas (tick) agar sejajar horizontal kamera
      measureGroup.rotation.y = Math.atan2(camRight.z, -camRight.x);

      // Proyeksikan titik tengah garis ukur ke koordinat layar untuk posisi tooltip
      const midWorld = anchorPos.clone().setY(baseY + objHeight * 0.55);
      const projected = midWorld.project(camera);

      const screenX = (projected.x * 0.5 + 0.5) * container.clientWidth;
      const screenY = (-projected.y * 0.5 + 0.5) * container.clientHeight;

      heightTooltip.style.left = `${screenX}px`;
      heightTooltip.style.top = `${screenY}px`;
    }

    const hoverMeasureToggle = document.getElementById('hoverMeasureToggle');
    let hoverMeasureEnabled = true;
    if (hoverMeasureToggle) {
      hoverMeasureToggle.addEventListener('click', () => {
        hoverMeasureEnabled = !hoverMeasureEnabled;
        hoverMeasureToggle.classList.toggle('active', hoverMeasureEnabled);
        hoverMeasureToggle.setAttribute('aria-checked', String(hoverMeasureEnabled));
        if (!hoverMeasureEnabled) clearMeasurement(true);
      });
    }

    function checkHoverPerson(clientX, clientY) {
      if (!hoverMeasureEnabled) {
        clearMeasurement();
        return;
      }
      const rect = container.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      camera.updateMatrixWorld();
      raycaster.setFromCamera(pointerNDC, camera);

      const activeMesh = currentMode === 'person' ? peopleMesh : boxMesh;
      const count = Math.min(activeMesh.count, personPositions.length);
      if (count <= 0) {
        clearMeasurement();
        return;
      }

      let hitId = -1;
      let minDist = Infinity;

      if (currentMode === 'person') {
        const camForward = new THREE.Vector3();
        camera.getWorldDirection(camForward);
        camForward.y = 0;
        if (camForward.lengthSq() < 0.0001) camForward.set(0, 0, -1);
        camForward.normalize();
        const camRight = new THREE.Vector3().crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();

        const halfW = personWidth * 0.5;
        const planeNormal = camForward.clone().negate();
        const denom = raycaster.ray.direction.dot(planeNormal);

        if (Math.abs(denom) > 0.0001) {
          for (let i = 0; i < count; i++) {
            const p = personPositions[i];
            if (!p) continue;
            const diffX = p.x - raycaster.ray.origin.x;
            const diffY = -raycaster.ray.origin.y;
            const diffZ = p.z - raycaster.ray.origin.z;

            const t = (diffX * planeNormal.x + diffY * planeNormal.y + diffZ * planeNormal.z) / denom;
            if (t > 0 && t < minDist) {
              const hitX = raycaster.ray.origin.x + raycaster.ray.direction.x * t - p.x;
              const hitY = raycaster.ray.origin.y + raycaster.ray.direction.y * t;
              const hitZ = raycaster.ray.origin.z + raycaster.ray.direction.z * t - p.z;

              if (hitY >= 0 && hitY <= TINGGI_ORANG) {
                const localX = hitX * camRight.x + hitZ * camRight.z;
                if (Math.abs(localX) <= halfW) {
                  minDist = t;
                  hitId = i;
                }
              }
            }
          }
        }
      } else {
        // Uji perpotongan ray dengan AABB tiap box
        const hx = currentBoxDims.l * 0.5;
        const hz = currentBoxDims.w * 0.5;
        const hy = currentBoxDims.h;
        const aabbBox = new THREE.Box3();
        const hitPoint = new THREE.Vector3();

        for (let i = 0; i < count; i++) {
          const p = personPositions[i];
          if (!p) continue;
          const by = p.y || 0;
          aabbBox.min.set(p.x - hx, by, p.z - hz);
          aabbBox.max.set(p.x + hx, by + hy, p.z + hz);

          if (raycaster.ray.intersectBox(aabbBox, hitPoint)) {
            const dist = raycaster.ray.origin.distanceTo(hitPoint);
            if (dist < minDist) {
              minDist = dist;
              hitId = i;
            }
          }
        }
      }

      if (hitId !== -1) {
        if (hitId !== hoverCandidateId) {
          clearMeasurement();
          hoverCandidateId = hitId;
          hoverTimer = setTimeout(() => {
            showMeasurement(hitId);
          }, 1000);
        }
      } else {
        clearMeasurement();
      }
    }

    // =========================================================================
    // MENGGAMBAR WIREFRAME RUANGAN & GRID LANTAI (1M & 5M)
    // =========================================================================
    const floorShadowToggle = document.getElementById('floorShadowToggle');
    let floorShadowEnabled = false;
    let floorShadowMesh = null;
    if (floorShadowToggle) {
      floorShadowToggle.addEventListener('click', () => {
        floorShadowEnabled = !floorShadowEnabled;
        floorShadowToggle.classList.toggle('active', floorShadowEnabled);
        floorShadowToggle.setAttribute('aria-checked', String(floorShadowEnabled));
        if (floorShadowMesh) floorShadowMesh.visible = floorShadowEnabled;
        saveStateToStorage();
        requestRender();
      });
    }

    function buildRoom(roomL, roomW, roomH) {
      while (roomGroup.children.length > 0) {
        const child = roomGroup.children[0];
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
        roomGroup.remove(child);
      }

      const halfL = roomL / 2;
      const halfW = roomW / 2;

      // Lantai putih halus
      const floorGeom = new THREE.PlaneGeometry(roomL, roomW);
      floorGeom.rotateX(-Math.PI / 2);
      const floorColorMap = { white: 0xffffff, cream: 0xfbf7ef, gray: 0xf3f4f6 };
      const floorColorHex = (typeof roomFloorSelect !== 'undefined' && floorColorMap[roomFloorSelect.value]) || 0xffffff;
      const floorMat = new THREE.MeshBasicMaterial({ color: floorColorHex });
      const floorMesh = new THREE.Mesh(floorGeom, floorMat);
      floorMesh.position.y = -0.004;
      roomGroup.add(floorMesh);

      const shadowGeom = new THREE.PlaneGeometry(roomL + 0.45, roomW + 0.45);
      shadowGeom.rotateX(-Math.PI / 2);
      const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.06, depthWrite: false });
      floorShadowMesh = new THREE.Mesh(shadowGeom, shadowMat);
      floorShadowMesh.position.y = -0.012;
      floorShadowMesh.visible = floorShadowEnabled;
      roomGroup.add(floorShadowMesh);

      // Grid lantai bagian dalam (lewati batas tepi agar tidak berhimpitan dengan garis kerangka ruangan)
      const gridPoints1m = [];
      const gridPoints5m = [];

      for (let i = 1; i < Math.ceil(roomL); i++) {
        if (i >= roomL) break;
        const posX = -halfL + i;
        const targetArr = (i % 5 === 0) ? gridPoints5m : gridPoints1m;
        targetArr.push(new THREE.Vector3(posX, 0, -halfW), new THREE.Vector3(posX, 0, halfW));
      }

      for (let j = 1; j < Math.ceil(roomW); j++) {
        if (j >= roomW) break;
        const posZ = -halfW + j;
        const targetArr = (j % 5 === 0) ? gridPoints5m : gridPoints1m;
        targetArr.push(new THREE.Vector3(-halfL, 0, posZ), new THREE.Vector3(halfL, 0, posZ));
      }

      gridLines1m = null;
      gridLines5m = null;
      if (gridPoints1m.length > 0) {
        const g1 = new THREE.BufferGeometry().setFromPoints(gridPoints1m);
        const m1 = new THREE.LineBasicMaterial({ color: 0xefefef });
        gridLines1m = new THREE.LineSegments(g1, m1);
        gridLines1m.visible = gridVisible;
        roomGroup.add(gridLines1m);
      }

      if (gridPoints5m.length > 0) {
        const g5 = new THREE.BufferGeometry().setFromPoints(gridPoints5m);
        const m5 = new THREE.LineBasicMaterial({ color: 0xdcdcdc });
        gridLines5m = new THREE.LineSegments(g5, m5);
        gridLines5m.visible = gridVisible;
        roomGroup.add(gridLines5m);
      }

      // Garis kerangka kubus ruangan (lantai, tiang sudut, langit-langit)
      const boxGeom = new THREE.BoxGeometry(roomL, roomH, roomW);
      const edgesGeom = new THREE.EdgesGeometry(boxGeom);
      boxGeom.dispose();

      roomEdgesMat = new THREE.LineBasicMaterial({ color: currentRoomColor.getHex(), transparent: true, opacity: roomLineOpacity });
      const roomEdges = new THREE.LineSegments(edgesGeom, roomEdgesMat);
      roomEdges.position.y = roomH / 2 + 0.002;
      roomEdges.renderOrder = 2;
      roomGroup.add(roomEdges);

      // Lapisan merah transparan saat ruangan overload
      const overloadGeom = new THREE.BoxGeometry(roomL, roomH, roomW);
      const overloadMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      overloadMesh = new THREE.Mesh(overloadGeom, overloadMat);
      overloadMesh.position.y = roomH / 2;
      overloadMesh.visible = false;
      overloadMesh.renderOrder = 1;
      roomGroup.add(overloadMesh);

      // 1 Pintu pada dinding belakang (z = -halfW) & 2 Jendela pada dinding kiri (x = -halfL)
      const doorPoints = [];
      const windowPoints = [];
      const pushRectZ = (arr, x1, x2, y1, y2, z) => {
        arr.push(
          new THREE.Vector3(x1, y1, z), new THREE.Vector3(x2, y1, z),
          new THREE.Vector3(x2, y1, z), new THREE.Vector3(x2, y2, z),
          new THREE.Vector3(x2, y2, z), new THREE.Vector3(x1, y2, z),
          new THREE.Vector3(x1, y2, z), new THREE.Vector3(x1, y1, z)
        );
      };
      const pushRectX = (arr, z1, z2, y1, y2, x) => {
        arr.push(
          new THREE.Vector3(x, y1, z1), new THREE.Vector3(x, y1, z2),
          new THREE.Vector3(x, y1, z2), new THREE.Vector3(x, y2, z2),
          new THREE.Vector3(x, y2, z2), new THREE.Vector3(x, y2, z1),
          new THREE.Vector3(x, y2, z1), new THREE.Vector3(x, y1, z1)
        );
      };

      // Pintu (ukuran realistis ~0.9m x 2.1m, hanya tampil jika dinding cukup)
      const doorW = Math.min(0.9, roomL * 0.6);
      const doorH = 2.1;
      if (roomL >= 1.2 && roomH >= 2.25) {
        const dx1 = -halfL + Math.min(0.6, Math.max(0.2, (roomL - doorW) * 0.2));
        const dx2 = dx1 + doorW;
        pushRectZ(doorPoints, dx1, dx2, 0, doorH, -halfW);
        // Gagang pintu kecil
        const hx = dx2 - doorW * 0.14;
        const hy = doorH * 0.48;
        doorPoints.push(
          new THREE.Vector3(hx - 0.04, hy, -halfW),
          new THREE.Vector3(hx + 0.04, hy, -halfW)
        );
      }

      // Jendela pada dinding kiri (x = -halfL): 2 jendela jika lebar >= 3.6m, 1 jendela jika >= 1.8m
      const winW = 1.1;
      const winH = 1.1;
      const winY1 = 0.9;
      const winY2 = winY1 + winH;
      if (roomH >= 2.25 && roomW >= 1.8) {
        const centersZ = roomW >= 3.6 ? [-roomW * 0.24, roomW * 0.24] : [0];
        centersZ.forEach((cz) => {
          const z1 = cz - winW / 2;
          const z2 = cz + winW / 2;
          pushRectX(windowPoints, z1, z2, winY1, winY2, -halfL);
          // Garis tengah jendela
          windowPoints.push(
            new THREE.Vector3(-halfL, winY1, cz),
            new THREE.Vector3(-halfL, winY2, cz)
          );
        });
      }

      doorLinesObj = null;
      windowLinesObj = null;
      doorMat = new THREE.LineBasicMaterial({ color: currentRoomColor.getHex(), transparent: true, opacity: 1 });
      if (doorPoints.length > 0) {
        const doorGeom = new THREE.BufferGeometry().setFromPoints(doorPoints);
        doorLinesObj = new THREE.LineSegments(doorGeom, doorMat);
        doorLinesObj.renderOrder = 2;
        doorLinesObj.visible = archVisible;
        roomGroup.add(doorLinesObj);
      }

      windowMat = new THREE.LineBasicMaterial({ color: currentRoomColor.getHex(), transparent: true, opacity: 1 });
      if (windowPoints.length > 0) {
        const windowGeom = new THREE.BufferGeometry().setFromPoints(windowPoints);
        windowLinesObj = new THREE.LineSegments(windowGeom, windowMat);
        windowLinesObj.renderOrder = 2;
        windowLinesObj.visible = archVisible;
        roomGroup.add(windowLinesObj);
      }
    }

    // =========================================================================
    // PENEMPATAN POSISI ORANG ATAU BOX DI DALAM RUANGAN
    // =========================================================================
    const dummyObj = new THREE.Object3D();

    let layoutSeed = 0;
    function distributePeople(count, roomL, roomW) {
      personPositions.length = 0;
      personHeights.length = 0;
      peopleMesh.visible = true;
      refPersonMesh.visible = false;
      boxMesh.visible = false;
      boxEdgesGroup.visible = false;
      peopleMesh.count = count;
      boxMesh.count = 0;

      const margin = 0.55;
      const usableL = Math.max(1, roomL - margin * 2);
      const usableW = Math.max(1, roomW - margin * 2);
      const cols = Math.ceil(Math.sqrt(count * (usableL / usableW)));
      const rows = Math.ceil(count / cols);
      const cellW = usableL / cols;
      const cellD = usableW / rows;

      // Generator acak deterministik agar posisi natural namun stabil saat ukuran berubah
      let seed = count * 9301 + 49297 + layoutSeed * 7919;
      function pseudoRandom() {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      }

      const formation = personFormationSelect ? personFormationSelect.value : 'natural';
      const maxRadiusX = usableL * 0.48;
      const maxRadiusZ = usableW * 0.48;

      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);

        let x, z;
        if (formation === 'circle') {
          if (count === 1) {
            x = 0;
            z = 0;
          } else {
            const angle = i * 2.39996323;
            const frac = Math.sqrt((i + 0.5) / count);
            x = Math.cos(angle) * maxRadiusX * frac;
            z = Math.sin(angle) * maxRadiusZ * frac;
          }
        } else {
          const jitterFactor = formation === 'grid' ? 0 : 0.55;
          const jitterX = (pseudoRandom() - 0.5) * cellW * jitterFactor;
          const jitterZ = (pseudoRandom() - 0.5) * cellD * jitterFactor;
          x = -usableL / 2 + (col + 0.5) * cellW + jitterX;
          z = -usableW / 2 + (row + 0.5) * cellD + jitterZ;
        }

        let hMeters = currentPersonBaseHeight;
        if (currentPersonRandom) {
          const offsetMeters = (pseudoRandom() - 0.5) * 0.24; // ±12 cm
          hMeters = Math.max(0.5, currentPersonBaseHeight + offsetMeters);
        }
        const scaleRatio = hMeters / TINGGI_ORANG;

        personPositions.push({ x, y: 0, z });
        personHeights.push(hMeters);

        const rotY = (personOrientSelect && personOrientSelect.value === 'random') ? (pseudoRandom() - 0.5) * 1.4 : 0;
        dummyObj.position.set(x, 0, z);
        dummyObj.rotation.set(0, rotY, 0);
        dummyObj.scale.set(scaleRatio, scaleRatio, scaleRatio);
        dummyObj.updateMatrix();
        peopleMesh.setMatrixAt(i, dummyObj.matrix);
      }

      peopleMesh.instanceMatrix.needsUpdate = true;
      applyHighlightState(-1, true);
      rebuildSpacingRings();
    }

    function distributeBoxes(count, boxL, boxW, boxH, roomL, roomW, roomH, boxGap = 0.08) {
      personPositions.length = 0;
      peopleMesh.visible = false;
      refPersonMesh.visible = refPersonVisible;
      boxMesh.visible = true;
      boxEdgesGroup.visible = true;
      spacingRingsLines.visible = false;
      peopleMesh.count = 0;
      boxMesh.count = count;

      // Tempatkan siluet orang referensi di pojok luar depan ruangan
      refPersonMesh.position.set(roomL / 2 + 0.55, 0, roomW / 2 + 0.55);
      refPersonMesh.rotation.set(0, 0, 0);
      refPersonMesh.scale.set(1, 1, 1);

      const gap = Math.max(0, boxGap);
      const stepX = Math.max(0.02, boxL + gap);
      const stepY = Math.max(0.02, boxH + gap);
      const stepZ = Math.max(0.02, boxW + gap);

      const usableL = Math.max(boxL, roomL - 0.4);
      const usableW = Math.max(boxW, roomW - 0.4);
      const maxCols = Math.max(1, Math.floor((usableL + gap) / stepX));
      const maxRows = Math.max(1, Math.floor((usableW + gap) / stepZ));
      const maxLayers = Math.max(1, Math.floor((roomH + gap) / stepY));
      const perLayer = maxCols * maxRows;
      const maxFit = perLayer * maxLayers;
      const boxCapEl = document.getElementById('boxCapacitySummary');
      if (boxCapEl) {
        const totalBoxVol = count * boxL * boxW * boxH;
        const roomVol = Math.max(0.001, roomL * roomW * roomH);
        const fillPct = Math.min(999, (totalBoxVol / roomVol) * 100);
        const volStr = totalBoxVol.toLocaleString('id-ID', { maximumFractionDigits: 2 });
        const pctStr = fillPct.toLocaleString('id-ID', { maximumFractionDigits: 1 });
        boxCapEl.textContent = `Muat: ±${maxFit.toLocaleString('id-ID')} box (${maxCols}×${maxRows}×${maxLayers}) · Vol: ${volStr} m³ (${pctStr}% ruang)`;
      }

      for (let i = 0; i < count; i++) {
        const layer = boxStackEnabled ? Math.floor(i / perLayer) : 0;
        const rem = boxStackEnabled ? (i % perLayer) : i;
        const row = Math.floor(rem / maxCols);
        const col = rem % maxCols;

        const colsInThisLayout = Math.min(maxCols, count);
        const rowsInThisLayout = Math.min(maxRows, Math.ceil(count / maxCols));

        const spanX = (colsInThisLayout - 1) * stepX;
        const spanZ = (rowsInThisLayout - 1) * stepZ;

        const x = -spanX / 2 + col * stepX;
        const z = -spanZ / 2 + row * stepZ;
        const y = layer * stepY;

        personPositions.push({ x, y, z });

        dummyObj.position.set(x, y, z);
        dummyObj.rotation.set(0, 0, 0);
        dummyObj.scale.set(boxL, boxH, boxW);
        dummyObj.updateMatrix();
        boxMesh.setMatrixAt(i, dummyObj.matrix);
      }

      boxMesh.instanceMatrix.needsUpdate = true;
      rebuildBoxEdges(count, boxL, boxH, boxW, personPositions);
      applyHighlightState(-1, true);
    }

    // =========================================================================
    // RENDER LOOP (ON-DEMAND + DAMPING + ANIMASI FADE WARNA)
    // =========================================================================
    let renderRequested = false;
    let camAnimActive = false;
    const camAnimTargetPos = new THREE.Vector3();
    const camAnimTargetLook = new THREE.Vector3();

    controls.addEventListener('start', () => {
      camAnimActive = false;
    });

    function requestRender() {
      if (!renderRequested) {
        renderRequested = true;
        requestAnimationFrame(renderLoop);
      }
    }

    function renderLoop() {
      renderRequested = false;

      if (camAnimActive) {
        camera.position.lerp(camAnimTargetPos, 0.16);
        controls.target.lerp(camAnimTargetLook, 0.16);
        if (camera.position.distanceTo(camAnimTargetPos) < 0.02 && controls.target.distanceTo(camAnimTargetLook) < 0.02) {
          camera.position.copy(camAnimTargetPos);
          controls.target.copy(camAnimTargetLook);
          camAnimActive = false;
        }
      }

      const dampingChanged = controls.update();
      const colorAnimating = updateColorTransitions();

      if (measureGroup.visible) {
        updateMeasurementVisuals();
      }

      if (doorMat) {
        doorMat.opacity = camera.position.z < -currentRoomDims.w / 2 ? 0.15 : 1.0;
      }
      if (windowMat) {
        windowMat.opacity = camera.position.x < -currentRoomDims.l / 2 ? 0.15 : 1.0;
      }

      if (typeof updateInlineNamePosition === 'function') {
        updateInlineNamePosition();
      }
      if (typeof updatePersonLabelsPositions === 'function') {
        updatePersonLabelsPositions();
      }
      if (typeof updateRoomDimLabels === 'function') {
        updateRoomDimLabels();
      }
      if (typeof updateAxisGizmo === 'function') {
        updateAxisGizmo();
      }

      if (overloadMesh) {
        const curOp = overloadMesh.material.opacity;
        const nextOp = curOp + (targetOverloadOpacity - curOp) * 0.14;
        overloadMesh.material.opacity = Math.abs(targetOverloadOpacity - nextOp) < 0.004 ? targetOverloadOpacity : nextOp;
        overloadMesh.visible = overloadMesh.material.opacity > 0.004;
      }

      renderer.render(scene, camera);

      if (dampingChanged || colorAnimating || camAnimActive || controls.autoRotate || (overloadMesh && Math.abs(targetOverloadOpacity - overloadMesh.material.opacity) > 0.004)) {
        requestRender();
      }
    }

    // =========================================================================
    // KONTROL KAMERA, RESIZE & EVENT LISTENER
    // =========================================================================
    let lastRoomSignature = '';
    let useMetersUnit = true;

    function fitCameraToRoom(roomL, roomW, roomH, immediate = false) {
      const maxSpan = Math.max(roomL, roomW, roomH);
      const dist = Math.max(8, maxSpan * 1.45);
      controls.minDistance = Math.max(1.2, maxSpan * 0.25);
      controls.maxDistance = Math.max(40, maxSpan * 5);
      controls.target.set(0, Math.min(roomH * 0.4, TINGGI_DINDING * 0.45), 0);
      if (typeof renderPersonLabels === 'function') {
        renderPersonLabels();
      }

      if (immediate) {
        camera.position.set(dist * 0.72, dist * 0.58, dist * 0.72);
        controls.update();
      }
    }

    function syncControlVisibility() {
      const isPerson = modeSelect.value === 'person';
      personControls.classList.toggle('hidden-group', !isPerson);
      boxControls.classList.toggle('hidden-group', isPerson);
      if (isPerson) {
        closeBoxModal();
      } else {
        closePersonModal();
      }

      const isCustomRoom = roomModeSelect.value === 'custom';
      customRoomControls.classList.toggle('hidden-group', !isCustomRoom);

      const isRandomHeight = personRandomSelect.value === 'yes';
      personHeightInput.disabled = isRandomHeight;
      if (typeof syncNamingModeBanner === 'function') syncNamingModeBanner();
    }

    function closeAllModals() {
      document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
    }

    function openPersonModal() {
      closeAllModals();
      modalPeopleInput.value = peopleInput.value;
      personModal.classList.add('open');
    }

    function closePersonModal() {
      personModal.classList.remove('open');
    }

    function openBoxModal() {
      closeAllModals();
      boxModal.classList.add('open');
    }

    function closeBoxModal() {
      boxModal.classList.remove('open');
    }

    function openRoomModal() {
      closeAllModals();
      roomModal.classList.add('open');
    }

    function closeRoomModal() {
      roomModal.classList.remove('open');
    }

    openPersonModalBtn.addEventListener('click', openPersonModal);
    closePersonModalBtn.addEventListener('click', closePersonModal);
    savePersonModalBtn.addEventListener('click', () => {
      peopleInput.value = modalPeopleInput.value;
      updateSimulation(false);
      closePersonModal();
    });

    openBoxModalBtn.addEventListener('click', openBoxModal);
    closeBoxModalBtn.addEventListener('click', closeBoxModal);
    saveBoxModalBtn.addEventListener('click', () => {
      updateSimulation(false);
      closeBoxModal();
    });

    openRoomModalBtn.addEventListener('click', openRoomModal);
    closeRoomModalBtn.addEventListener('click', closeRoomModal);
    saveRoomModalBtn.addEventListener('click', () => {
      updateSimulation(false);
      closeRoomModal();
    });

    [personModal, boxModal, roomModal].forEach((modalEl) => {
      modalEl.addEventListener('click', (e) => {
        if (e.target === modalEl) {
          modalEl.classList.remove('open');
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const hadOpenModal = document.querySelectorAll('.modal-backdrop.open').length > 0;
        document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
        if (typeof inlineNameBox !== 'undefined' && inlineNameBox.classList.contains('visible')) {
          editingPersonIndex = -1;
          inlineNameBox.classList.remove('visible');
        } else if (!hadOpenModal && document.body.classList.contains('zen-mode')) {
          document.body.classList.remove('zen-mode');
          showToast('Tampilan UI aktif');
        }
      } else if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') {
        const openModal = e.target.closest('.modal-backdrop.open');
        if (openModal) {
          e.preventDefault();
          const saveBtn = openModal.querySelector('#savePersonModalBtn, #saveBoxModalBtn, #saveRoomModalBtn, #savePersonDetailBtn');
          if (saveBtn) {
            saveBtn.click();
          } else {
            updateSimulation(false);
            openModal.classList.remove('open');
          }
        }
      }
    });

    function updateSimulation(immediateCamera = false) {
      syncControlVisibility();
      if (typeof syncGroupAndPeopleCounts === 'function') {
        syncGroupAndPeopleCounts();
      }
      currentMode = modeSelect.value;
      currentPersonBaseHeight = parseCmToMeters(personHeightInput, 158, 50, 260);
      currentPersonRandom = personRandomSelect.value === 'yes';

      let count = 1;
      if (currentMode === 'person') {
        count = parseInt(peopleInput.value, 10);
        if (isNaN(count) || count < 1) count = 1;
        if (count > MAKS_ORANG) {
          count = MAKS_ORANG;
          peopleInput.value = MAKS_ORANG;
          noticeBanner.classList.add('visible');
        } else {
          noticeBanner.classList.remove('visible');
        }
        modalPeopleInput.value = count;
      } else {
        const bL = parseCmToMeters(boxLengthInput, 100, 1, 5000);
        const bW = parseCmToMeters(boxWidthInput, 100, 1, 5000);
        const bH = parseCmToMeters(boxHeightInput, 100, 1, 5000);
        const bGap = parseCmToMeters(boxGapInput, 8, 0, 2000);
        currentBoxDims = { l: bL, w: bW, h: bH, gap: bGap };

        count = parseInt(boxCountInput.value, 10);
        if (isNaN(count) || count < 1) count = 1;
        if (count > MAKS_ORANG) {
          count = MAKS_ORANG;
          boxCountInput.value = MAKS_ORANG;
          boxQuickCountInput.value = MAKS_ORANG;
          noticeBanner.classList.add('visible');
        } else {
          noticeBanner.classList.remove('visible');
        }
      }

      let roomL;
      let roomW;
      let roomH;

      if (roomModeSelect.value === 'custom') {
        roomL = parsePositiveFloat(roomLengthInput, 6, 0.5, 100);
        roomW = parsePositiveFloat(roomWidthInput, 6, 0.5, 100);
        roomH = parsePositiveFloat(roomHeightInput, 3, 0.5, 50);
      } else {
        if (currentMode === 'person') {
          const areaPerPerson = densityPresetSelect ? (parseFloat(densityPresetSelect.value) || LUAS_PER_ORANG) : LUAS_PER_ORANG;
          const requiredArea = Math.max(SISI_MINIMAL * SISI_MINIMAL, count * areaPerPerson);
          const side = Math.ceil(Math.sqrt(requiredArea));
          roomL = side;
          roomW = side;
          roomH = TINGGI_DINDING;
        } else {
          const unitFootprint = Math.max(0.25, (currentBoxDims.l + currentBoxDims.gap) * (currentBoxDims.w + currentBoxDims.gap));
          const requiredArea = Math.max(SISI_MINIMAL * SISI_MINIMAL, count * unitFootprint);
          const side = Math.ceil(Math.sqrt(requiredArea));
          roomL = side;
          roomW = side;
          roomH = Math.max(TINGGI_DINDING, Math.ceil(currentBoxDims.h + 0.5));
        }
      }

      currentRoomDims = { l: roomL, w: roomW, h: roomH };
      const floorArea = roomL * roomW;
      const roomVolume = roomL * roomW * roomH;
      const roomLText = roomL.toLocaleString('id-ID', { maximumFractionDigits: 2 });
      const roomWText = roomW.toLocaleString('id-ID', { maximumFractionDigits: 2 });
      const roomHText = roomH.toLocaleString('id-ID', { maximumFractionDigits: 2 });
      const roomCapEl = document.getElementById('roomCapacitySummary');
      if (roomCapEl) {
        const comfyCap = Math.max(1, Math.floor(floorArea * 2));
        const areaStr = floorArea.toLocaleString('id-ID', { maximumFractionDigits: 2 });
        const volStr = roomVolume.toLocaleString('id-ID', { maximumFractionDigits: 1 });
        roomCapEl.textContent = `Luas: ${areaStr} m² · Vol: ${volStr} m³ · Tinggi: ${roomHText} m · Nyaman: ±${comfyCap.toLocaleString('id-ID')} org`;
      }

      clearMeasurement(true);
      if (typeof inlineNameBox !== 'undefined' && inlineNameBox.classList.contains('visible')) {
        editingPersonIndex = -1;
        inlineNameBox.classList.remove('visible');
      }
      hoverCandidateId = -1;
      if (hoverTimer) {
        clearTimeout(hoverTimer);
        hoverTimer = null;
      }

      const sig = `${roomL}x${roomW}x${roomH}`;
      if (sig !== lastRoomSignature) {
        lastRoomSignature = sig;
        buildRoom(roomL, roomW, roomH);
        fitCameraToRoom(roomL, roomW, roomH, immediateCamera);
      }

      const roomDimsText = useMetersUnit
        ? `${roomLText} × ${roomWText} × ${roomHText} m`
        : `${Math.round(roomL * 1000).toLocaleString('id-ID')} × ${Math.round(roomW * 1000).toLocaleString('id-ID')} × ${Math.round(roomH * 1000).toLocaleString('id-ID')} mm`;

      if (currentMode === 'person') {
        distributePeople(count, roomL, roomW);
        const density = count / floorArea;
        const isOverload = density > 3;
        targetOverloadOpacity = isOverload ? 0.24 : 0;
        statsBar.innerHTML = `
          <span>${count.toLocaleString('id-ID')} orang</span>
          <span class="sep">·</span>
          <span>${roomDimsText} (${floorArea.toLocaleString('id-ID', { maximumFractionDigits: 2 })} m²)</span>
          <span class="sep">·</span>
          <span>${density.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} orang/m²</span>
          ${isOverload ? '<span class="overload-badge">Overload</span>' : ''}
        `;
      } else {
        const boxColorMap = { white: 0xf3f4f6, kraft: 0xe6ccb2, blue: 0xdbeafe, gray: 0xd4d4d8 };
        defaultBoxFillColor.setHex(boxColorMap[boxColorSelect.value] || 0xf3f4f6);
        distributeBoxes(count, currentBoxDims.l, currentBoxDims.w, currentBoxDims.h, roomL, roomW, roomH, currentBoxDims.gap);
        const boxLCm = Math.round(currentBoxDims.l * 100);
        const boxWCm = Math.round(currentBoxDims.w * 100);
        const boxHCm = Math.round(currentBoxDims.h * 100);
        const boxVolEach = currentBoxDims.l * currentBoxDims.w * currentBoxDims.h;
        const totalBoxVol = boxVolEach * count;
        const volRatio = (totalBoxVol / roomVolume) * 100;
        const isOverload = volRatio > 100;
        targetOverloadOpacity = isOverload ? 0.24 : 0;
        statsBar.innerHTML = `
          <span>${count.toLocaleString('id-ID')} box (${boxLCm.toLocaleString('id-ID')}×${boxWCm.toLocaleString('id-ID')}×${boxHCm.toLocaleString('id-ID')} cm)</span>
          <span class="sep">·</span>
          <span>Ruang ${roomDimsText} (${roomVolume.toLocaleString('id-ID', { maximumFractionDigits: 1 })} m³)</span>
          <span class="sep">·</span>
          <span>${volRatio.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} % volume</span>
          ${isOverload ? '<span class="overload-badge">Overload</span>' : ''}
        `;
      }

      renderPersonLabels();
      renderGroupLegend();
      if (typeof saveStateToStorage === 'function') {
        saveStateToStorage();
      }
      requestRender();
    }

    // Preset Ruangan, Kontrol Kamera Cepat, Export PNG, & Simpan Otomatis
    const setActivePreset = (groupSelector, activeBtn) => {
      document.querySelectorAll(groupSelector).forEach((el) => {
        el.classList.toggle('active', el === activeBtn);
      });
    };

    [peopleInput, modalPeopleInput].forEach((el) => {
      el.addEventListener('input', () => setActivePreset('.people-preset-btn', null));
    });
    personHeightInput.addEventListener('input', () => setActivePreset('.height-preset-btn', null));
    [roomLengthInput, roomWidthInput, roomHeightInput].forEach((el) => {
      el.addEventListener('input', () => setActivePreset('.room-preset-btn[data-l]', null));
    });
    [boxLengthInput, boxWidthInput, boxHeightInput].forEach((el) => {
      el.addEventListener('input', () => setActivePreset('.box-preset-btn', null));
    });

    document.querySelectorAll('.people-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (peopleInput.disabled) return;
        setActivePreset('.people-preset-btn', btn);
        peopleInput.value = btn.dataset.n;
        modalPeopleInput.value = btn.dataset.n;
        updateSimulation(false);
      });
    });

    document.querySelectorAll('.height-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setActivePreset('.height-preset-btn', btn);
        personHeightInput.value = btn.dataset.h;
        personRandomSelect.value = 'no';
        personRandomSelect.dispatchEvent(new Event('change', { bubbles: true }));
        updateSimulation(false);
      });
    });

    document.querySelectorAll('.room-preset-btn[data-l]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setActivePreset('.room-preset-btn[data-l]', btn);
        roomModeSelect.value = 'custom';
        roomModeSelect.dispatchEvent(new Event('change', { bubbles: true }));
        roomLengthInput.value = btn.dataset.l;
        roomWidthInput.value = btn.dataset.w;
        roomHeightInput.value = btn.dataset.h;
        updateSimulation(true);
      });
    });

    const swapRoomDimsBtn = document.getElementById('swapRoomDimsBtn');
    if (swapRoomDimsBtn) {
      swapRoomDimsBtn.addEventListener('click', () => {
        const tmp = roomLengthInput.value;
        roomLengthInput.value = roomWidthInput.value;
        roomWidthInput.value = tmp;
        updateSimulation(false);
        showToast('Panjang & Lebar ruangan ditukar');
      });
    }

    document.querySelectorAll('.box-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setActivePreset('.box-preset-btn', btn);
        boxLengthInput.value = btn.dataset.l;
        boxWidthInput.value = btn.dataset.w;
        boxHeightInput.value = btn.dataset.h;
        updateSimulation(false);
      });
    });

    const swapBoxDimsBtn = document.getElementById('swapBoxDimsBtn');
    if (swapBoxDimsBtn) {
      swapBoxDimsBtn.addEventListener('click', () => {
        const tmp = boxLengthInput.value;
        boxLengthInput.value = boxWidthInput.value;
        boxWidthInput.value = tmp;
        updateSimulation(false);
        showToast('Box diputar 90° (P↔L)');
      });
    }

    function setCameraPreset(mode, silent = false) {
      const { l, w, h } = currentRoomDims;
      const dist = Math.max(l, w, h) * 1.45;
      camAnimTargetLook.set(0, h * 0.35, 0);
      if (mode === 'y') {
        camAnimTargetPos.set(0, dist * 1.35, 0.01);
        if (!silent) showToast('Tampak Atas');
      } else if (mode === 'z') {
        camAnimTargetPos.set(0, h * 0.55, dist);
        if (!silent) showToast('Tampak Depan');
      } else if (mode === 'x') {
        camAnimTargetPos.set(dist, h * 0.55, 0);
        if (!silent) showToast('Tampak Samping');
      } else if (mode === 'back') {
        camAnimTargetPos.set(0, h * 0.55, -dist);
        if (!silent) showToast('Tampak Belakang');
      } else if (mode === 'left') {
        camAnimTargetPos.set(-dist, h * 0.55, 0);
        if (!silent) showToast('Tampak Kiri');
      } else {
        camAnimTargetPos.set(dist * 0.72, dist * 0.62, dist * 0.85);
        if (!silent) showToast('Sudut Isometrik');
      }
      camAnimActive = true;
      requestRender();
    }

    const axisLineX = document.getElementById('axisLineX');
    const axisLineY = document.getElementById('axisLineY');
    const axisLineZ = document.getElementById('axisLineZ');
    const axisNodeX = document.getElementById('axisNodeX');
    const axisNodeY = document.getElementById('axisNodeY');
    const axisNodeZ = document.getElementById('axisNodeZ');
    const axisCenter = document.getElementById('axisCenter');

    function updateAxisGizmo() {
      const invQuat = camera.quaternion.clone().invert();
      const len = 21;
      const vx = new THREE.Vector3(1, 0, 0).applyQuaternion(invQuat);
      const vy = new THREE.Vector3(0, 1, 0).applyQuaternion(invQuat);
      const vz = new THREE.Vector3(0, 0, 1).applyQuaternion(invQuat);

      const setAxis = (line, node, v) => {
        const px = v.x * len;
        const py = -v.y * len;
        line.setAttribute('x2', px.toFixed(1));
        line.setAttribute('y2', py.toFixed(1));
        const dot = node.querySelector('circle');
        const txt = node.querySelector('text');
        dot.setAttribute('cx', px.toFixed(1));
        dot.setAttribute('cy', py.toFixed(1));
        txt.setAttribute('x', px.toFixed(1));
        txt.setAttribute('y', (py + 3).toFixed(1));
      };

      setAxis(axisLineX, axisNodeX, vx);
      setAxis(axisLineY, axisNodeY, vy);
      setAxis(axisLineZ, axisNodeZ, vz);
    }

    axisNodeX.addEventListener('click', () => setCameraPreset('x'));
    axisNodeY.addEventListener('click', () => setCameraPreset('y'));
    axisNodeZ.addEventListener('click', () => setCameraPreset('z'));
    axisCenter.addEventListener('click', () => setCameraPreset('iso'));
    const resetCameraBtn = document.getElementById('resetCameraBtn');
    if (resetCameraBtn) {
      resetCameraBtn.addEventListener('click', () => setCameraPreset('iso'));
    }
    const toggleFullscreen = () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    };
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', toggleFullscreen);
    }

    const transparentPngToggle = document.getElementById('transparentPngToggle');
    let transparentPngEnabled = false;
    if (transparentPngToggle) {
      transparentPngToggle.addEventListener('click', () => {
        transparentPngEnabled = !transparentPngEnabled;
        transparentPngToggle.classList.toggle('active', transparentPngEnabled);
        transparentPngToggle.setAttribute('aria-checked', String(transparentPngEnabled));
      });
    }

    function renderExportCanvas() {
      const prevBg = scene.background;
      if (transparentPngEnabled) {
        scene.background = null;
        renderer.setClearColor(0x000000, 0);
      }
      renderer.render(scene, camera);
      const srcCanvas = renderer.domElement;
      const out = document.createElement('canvas');
      out.width = srcCanvas.width;
      out.height = srcCanvas.height;
      const ctx = out.getContext('2d');
      if (!transparentPngEnabled) {
        ctx.fillStyle = '#f9f9f8';
        ctx.fillRect(0, 0, out.width, out.height);
      }
      ctx.drawImage(srcCanvas, 0, 0);
      if (transparentPngEnabled) {
        scene.background = prevBg;
        renderer.render(scene, camera);
      }

      if (currentMode === 'person') {
        const dpr = out.width / Math.max(1, srcCanvas.clientWidth);
        ctx.font = `700 ${Math.round(13 * dpr)}px "Playpen Sans", cursive, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        const proj = new THREE.Vector3();
        camera.updateMatrixWorld();
        personLabelNodes.forEach((_, idx) => {
          const pPos = personPositions[idx];
          const assign = personAssignments.get(idx);
          const name = assign && assign.name ? assign.name.trim() : '';
          if (!pPos || !name) return;
          const ph = personHeights[idx] || currentPersonBaseHeight;
          proj.set(pPos.x, ph + 0.1, pPos.z).project(camera);
          if (proj.z > 1) return;
          const sx = (proj.x * 0.5 + 0.5) * out.width;
          const sy = (-proj.y * 0.5 + 0.5) * out.height;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
          const tw = ctx.measureText(name).width + 10 * dpr;
          const th = 16 * dpr;
          ctx.fillRect(sx - tw / 2, sy - th, tw, th);
          ctx.fillStyle = '#1a1a1a';
          ctx.fillText(name, sx, sy - 2 * dpr);
        });
      }
      return out;
    }

    document.getElementById('exportPngBtn').addEventListener('click', () => {
      const out = renderExportCanvas();
      const link = document.createElement('a');
      link.download = `skala-${currentMode}-${new Date().toISOString().slice(0, 10)}.png`;
      link.href = out.toDataURL('image/png');
      link.click();
      showToast('Gambar PNG berhasil diunduh!');
    });

    const exportTxtBtn = document.getElementById('exportTxtBtn');
    if (exportTxtBtn) {
      exportTxtBtn.addEventListener('click', () => {
        const statsText = statsBar.innerText.replace(/\s+/g, ' ').trim();
        const { l, w, h } = currentRoomDims;
        const lines = [
          'SKALA — RINGKASAN SIMULASI RUANG 3D',
          '===================================',
          `Mode: ${currentMode === 'person' ? 'Orang' : 'Box'}`,
          `Ruangan: ${l.toFixed(2)} x ${w.toFixed(2)} x ${h.toFixed(2)} m (Luas ${(l * w).toFixed(2)} m², Volume ${(l * w * h).toFixed(2)} m³)`,
          `Statistik: ${statsText}`,
          `Tanggal: ${new Date().toLocaleString('id-ID')}`
        ];
        const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `skala-ringkasan-${new Date().toISOString().slice(0, 10)}.txt`;
        link.click();
        URL.revokeObjectURL(link.href);
        showToast('Ringkasan TXT berhasil diunduh!');
      });
    }

    const exportSvgBtn = document.getElementById('exportSvgBtn');
    if (exportSvgBtn) {
      exportSvgBtn.addEventListener('click', () => {
        const { l, w } = currentRoomDims;
        const scale = 60;
        const pad = 24;
        const svgW = Math.round(l * scale + pad * 2);
        const svgH = Math.round(w * scale + pad * 2);
        const items = [];
        if (currentMode === 'person') {
          for (let i = 0; i < peopleMesh.count && i < personPositions.length; i++) {
            const p = personPositions[i];
            const cx = (pad + (p.x + l / 2) * scale).toFixed(1);
            const cy = (pad + (p.z + w / 2) * scale).toFixed(1);
            const grp = groupModeEnabled ? getPersonGroup(i) : null;
            const fill = grp ? grp.color : '#1a1a1a';
            items.push(`<circle cx="${cx}" cy="${cy}" r="7" fill="${fill}" />`);
          }
        } else {
          const bw = (currentBoxDims.l * scale).toFixed(1);
          const bh = (currentBoxDims.w * scale).toFixed(1);
          for (let i = 0; i < boxMesh.count && i < personPositions.length; i++) {
            const p = personPositions[i];
            const x = (pad + (p.x + l / 2) * scale - (currentBoxDims.l * scale) / 2).toFixed(1);
            const y = (pad + (p.z + w / 2) * scale - (currentBoxDims.w * scale) / 2).toFixed(1);
            items.push(`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="#f3f4f6" stroke="#1a1a1a" stroke-width="1.2" />`);
          }
        }
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">
  <rect width="100%" height="100%" fill="#f9f9f8"/>
  <rect x="${pad}" y="${pad}" width="${(l * scale).toFixed(1)}" height="${(w * scale).toFixed(1)}" fill="#ffffff" stroke="#1a1a1a" stroke-width="2"/>
  ${items.join('\n  ')}
</svg>`;
        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `skala-denah-${currentMode}-${new Date().toISOString().slice(0, 10)}.svg`;
        link.click();
        URL.revokeObjectURL(link.href);
        showToast('Denah SVG berhasil diunduh!');
      });
    }

    const copyJsonBtn = document.getElementById('copyJsonBtn');
    if (copyJsonBtn) {
      copyJsonBtn.addEventListener('click', () => {
        const jsonStr = JSON.stringify(buildStatePayload(), null, 2);
        navigator.clipboard?.writeText(jsonStr)
          .then(() => showToast('JSON skenario disalin!'))
          .catch(() => showToast('Gagal menyalin JSON'));
      });
    }

    const copyMdBtn = document.getElementById('copyMdBtn');
    if (copyMdBtn) {
      copyMdBtn.addEventListener('click', () => {
        const { l, w, h } = currentRoomDims;
        const statsText = statsBar.innerText.replace(/\s+/g, ' ').trim();
        const md = [
          `### Simulasi Skala (${currentMode === 'person' ? 'Orang' : 'Box'})`,
          `- **Dimensi Ruangan**: ${l.toFixed(2)} × ${w.toFixed(2)} × ${h.toFixed(2)} m (${(l * w).toFixed(2)} m²)`,
          `- **Ringkasan**: ${statsText}`
        ].join('\n');
        navigator.clipboard?.writeText(md)
          .then(() => showToast('Ringkasan Markdown disalin!'))
          .catch(() => showToast('Gagal menyalin Markdown'));
      });
    }

    const exportCsvBtn = document.getElementById('exportCsvBtn');
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', () => {
        const rows = ['Nomor,Nama,Kelompok,Tinggi_cm'];
        const total = peopleMesh.count;
        for (let i = 0; i < total; i++) {
          const assign = personAssignments.get(i);
          const name = assign && assign.name ? assign.name.trim() : '';
          const grp = getPersonGroup(i);
          const grpName = grp ? grp.name : 'Umum';
          const hCm = Math.round((personHeights[i] || currentPersonBaseHeight) * 100);
          if (name || groupModeEnabled) {
            rows.push(`${i + 1},"${name.replace(/"/g, '""')}","${grpName.replace(/"/g, '""')}",${hCm}`);
          }
        }
        if (rows.length === 1) {
          showToast('Belum ada nama atau kelompok untuk diekspor');
          return;
        }
        const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `skala-daftar-orang-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
        showToast('Daftar orang CSV berhasil diekspor!');
      });
    }

    const copyPngBtn = document.getElementById('copyPngBtn');
    if (copyPngBtn) {
      copyPngBtn.addEventListener('click', () => {
        const out = renderExportCanvas();
        out.toBlob((blob) => {
          if (!blob || !navigator.clipboard || typeof ClipboardItem === 'undefined') {
            showToast('Browser tidak mendukung salin gambar');
            return;
          }
          navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
            .then(() => showToast('Gambar 3D disalin ke clipboard!'))
            .catch(() => showToast('Gagal menyalin gambar'));
        }, 'image/png');
      });
    }

    const gridVisibleToggle = document.getElementById('gridVisibleToggle');
    function setGridVisible(val) {
      gridVisible = Boolean(val);
      gridVisibleToggle.classList.toggle('active', gridVisible);
      gridVisibleToggle.setAttribute('aria-checked', String(gridVisible));
      if (gridLines1m) gridLines1m.visible = gridVisible;
      if (gridLines5m) gridLines5m.visible = gridVisible;
    }
    gridVisibleToggle.addEventListener('click', () => {
      setGridVisible(!gridVisible);
      saveStateToStorage();
      requestRender();
    });

    const dimLabelsToggle = document.getElementById('dimLabelsToggle');
    const roomDimLabelL = document.getElementById('roomDimLabelL');
    const roomDimLabelW = document.getElementById('roomDimLabelW');
    let dimLabelsEnabled = false;

    function updateRoomDimLabels() {
      if (!dimLabelsEnabled) {
        roomDimLabelL.style.display = 'none';
        roomDimLabelW.style.display = 'none';
        return;
      }
      const { l, w } = currentRoomDims;
      const cw = renderer.domElement.clientWidth;
      const ch = renderer.domElement.clientHeight;
      camera.updateMatrixWorld();

      _labelProjVec.set(0, 0.02, w / 2 + 0.18).project(camera);
      if (_labelProjVec.z <= 1) {
        roomDimLabelL.style.display = 'flex';
        roomDimLabelL.querySelector('span').textContent = `${l.toLocaleString('id-ID', { maximumFractionDigits: 2 })} m`;
        roomDimLabelL.style.transform = `translate3d(${(_labelProjVec.x * 0.5 + 0.5) * cw}px, ${(-_labelProjVec.y * 0.5 + 0.5) * ch}px, 0) translate(-50%, -50%)`;
      } else {
        roomDimLabelL.style.display = 'none';
      }

      _labelProjVec.set(l / 2 + 0.18, 0.02, 0).project(camera);
      if (_labelProjVec.z <= 1) {
        roomDimLabelW.style.display = 'flex';
        roomDimLabelW.querySelector('span').textContent = `${w.toLocaleString('id-ID', { maximumFractionDigits: 2 })} m`;
        roomDimLabelW.style.transform = `translate3d(${(_labelProjVec.x * 0.5 + 0.5) * cw}px, ${(-_labelProjVec.y * 0.5 + 0.5) * ch}px, 0) translate(-50%, -50%)`;
      } else {
        roomDimLabelW.style.display = 'none';
      }
    }

    dimLabelsToggle.addEventListener('click', () => {
      dimLabelsEnabled = !dimLabelsEnabled;
      dimLabelsToggle.classList.toggle('active', dimLabelsEnabled);
      dimLabelsToggle.setAttribute('aria-checked', String(dimLabelsEnabled));
      updateRoomDimLabels();
      requestRender();
    });

    const roomFloorSelect = document.getElementById('roomFloorSelect');
    roomFloorSelect.addEventListener('change', () => {
      buildRoom(currentRoomDims.l, currentRoomDims.w, currentRoomDims.h);
      requestRender();
    });

    const roomOpacitySlider = document.getElementById('roomOpacitySlider');
    function setRoomLineOpacity(val) {
      roomLineOpacity = Math.min(1, Math.max(0.2, parseFloat(val) || 1));
      roomOpacitySlider.value = String(roomLineOpacity);
      if (roomEdgesMat) roomEdgesMat.opacity = roomLineOpacity;
    }
    roomOpacitySlider.addEventListener('input', () => {
      setRoomLineOpacity(roomOpacitySlider.value);
      saveStateToStorage();
      requestRender();
    });

    const archVisibleToggle = document.getElementById('archVisibleToggle');
    function setArchVisible(val) {
      archVisible = Boolean(val);
      archVisibleToggle.classList.toggle('active', archVisible);
      archVisibleToggle.setAttribute('aria-checked', String(archVisible));
      if (doorLinesObj) doorLinesObj.visible = archVisible;
      if (windowLinesObj) windowLinesObj.visible = archVisible;
    }
    archVisibleToggle.addEventListener('click', () => {
      setArchVisible(!archVisible);
      saveStateToStorage();
      requestRender();
    });

    function buildStatePayload() {
      return {
        mode: modeSelect.value,
        people: peopleInput.value,
        personHeight: personHeightInput.value,
        personRandom: personRandomSelect.value,
        personFormation: personFormationSelect.value,
        personOrient: personOrientSelect.value,
        densityPreset: densityPresetSelect ? densityPresetSelect.value : '1.0',
        boxL: boxLengthInput.value,
        boxW: boxWidthInput.value,
        boxH: boxHeightInput.value,
        boxGap: boxGapInput.value,
        boxCount: boxCountInput.value,
        boxColor: boxColorSelect.value,
        boxStack: boxStackEnabled,
        refPerson: refPersonVisible,
        roomMode: roomModeSelect.value,
        roomL: roomLengthInput.value,
        roomW: roomWidthInput.value,
        roomH: roomHeightInput.value,
        roomFloor: roomFloorSelect.value,
        floorShadow: floorShadowEnabled,
        useMetersUnit,
        dimLabels: dimLabelsEnabled,
        gridVisible,
        archVisible,
        roomLineOpacity,
        spacingRingsEnabled,
        hoverMeasure: hoverMeasureEnabled,
        transparentPng: transparentPngEnabled,
        personLabelsHidden: personLabelsLayer ? personLabelsLayer.classList.contains('hidden-group') : false,
        groupModeEnabled,
        groupCountMode: groupCountModeSelect.value,
        personGroups,
        assignments: Array.from(personAssignments.entries())
      };
    }

    function applyStatePayload(data) {
      if (!data || typeof data !== 'object') return;
      if (data.mode) modeSelect.value = data.mode;
      if (data.people) {
        peopleInput.value = data.people;
        modalPeopleInput.value = data.people;
      }
      if (data.personHeight) personHeightInput.value = data.personHeight;
      if (data.personRandom) personRandomSelect.value = data.personRandom;
      if (data.personFormation) personFormationSelect.value = data.personFormation;
      if (data.personOrient) personOrientSelect.value = data.personOrient;
      if (data.densityPreset && densityPresetSelect) densityPresetSelect.value = data.densityPreset;
      if (data.boxL) boxLengthInput.value = data.boxL;
      if (data.boxW) boxWidthInput.value = data.boxW;
      if (data.boxH) boxHeightInput.value = data.boxH;
      if (data.boxGap !== undefined) boxGapInput.value = data.boxGap;
      if (data.boxCount) {
        boxCountInput.value = data.boxCount;
        boxQuickCountInput.value = data.boxCount;
      }
      if (data.boxColor) boxColorSelect.value = data.boxColor;
      if (typeof data.boxStack === 'boolean') {
        boxStackEnabled = data.boxStack;
        boxStackToggle.classList.toggle('active', boxStackEnabled);
        boxStackToggle.setAttribute('aria-checked', String(boxStackEnabled));
      }
      if (typeof data.refPerson === 'boolean') {
        refPersonVisible = data.refPerson;
        refPersonToggle.classList.toggle('active', refPersonVisible);
        refPersonToggle.setAttribute('aria-checked', String(refPersonVisible));
      }
      if (data.roomMode) roomModeSelect.value = data.roomMode;
      if (data.roomL) roomLengthInput.value = data.roomL;
      if (data.roomW) roomWidthInput.value = data.roomW;
      if (data.roomH) roomHeightInput.value = data.roomH;
      if (data.roomFloor) roomFloorSelect.value = data.roomFloor;
      if (typeof data.useMetersUnit === 'boolean') useMetersUnit = data.useMetersUnit;
      if (typeof data.floorShadow === 'boolean') {
        floorShadowEnabled = data.floorShadow;
        if (floorShadowToggle) {
          floorShadowToggle.classList.toggle('active', floorShadowEnabled);
          floorShadowToggle.setAttribute('aria-checked', String(floorShadowEnabled));
        }
        if (floorShadowMesh) floorShadowMesh.visible = floorShadowEnabled;
      }
      if (typeof data.dimLabels === 'boolean') {
        dimLabelsEnabled = data.dimLabels;
        dimLabelsToggle.classList.toggle('active', dimLabelsEnabled);
        dimLabelsToggle.setAttribute('aria-checked', String(dimLabelsEnabled));
        updateRoomDimLabels();
      }
      if (typeof data.gridVisible === 'boolean') setGridVisible(data.gridVisible);
      if (typeof data.archVisible === 'boolean') setArchVisible(data.archVisible);
      if (typeof data.roomLineOpacity === 'number') setRoomLineOpacity(data.roomLineOpacity);
      if (typeof data.spacingRingsEnabled === 'boolean') setSpacingRingsEnabled(data.spacingRingsEnabled);
      if (typeof data.hoverMeasure === 'boolean') {
        hoverMeasureEnabled = data.hoverMeasure;
        if (hoverMeasureToggle) {
          hoverMeasureToggle.classList.toggle('active', hoverMeasureEnabled);
          hoverMeasureToggle.setAttribute('aria-checked', String(hoverMeasureEnabled));
        }
        if (!hoverMeasureEnabled) clearMeasurement(true);
      }
      if (typeof data.transparentPng === 'boolean') {
        transparentPngEnabled = data.transparentPng;
        if (transparentPngToggle) {
          transparentPngToggle.classList.toggle('active', transparentPngEnabled);
          transparentPngToggle.setAttribute('aria-checked', String(transparentPngEnabled));
        }
      }
      if (typeof data.personLabelsHidden === 'boolean' && personLabelsLayer) {
        personLabelsLayer.classList.toggle('hidden-group', data.personLabelsHidden);
      }
      if (typeof data.groupModeEnabled === 'boolean') {
        groupModeEnabled = data.groupModeEnabled;
        groupModeToggle.classList.toggle('active', groupModeEnabled);
        groupModeToggle.setAttribute('aria-checked', String(groupModeEnabled));
        groupSectionEl.classList.toggle('hidden-group', !groupModeEnabled);
      }
      if (data.groupCountMode) groupCountModeSelect.value = data.groupCountMode;
      if (Array.isArray(data.personGroups) && data.personGroups.length > 0) {
        personGroups.length = 0;
        data.personGroups.slice(0, 6).forEach((g) => personGroups.push(g));
        nextGroupId = Math.max(2, ...personGroups.map((g) => g.id + 1));
        renderGroupList();
      }
      if (Array.isArray(data.assignments)) {
        personAssignments.clear();
        data.assignments.forEach(([k, v]) => personAssignments.set(k, v));
      }
      [modeSelect, personRandomSelect, personFormationSelect, personOrientSelect, densityPresetSelect, boxColorSelect, roomModeSelect, roomFloorSelect, groupCountModeSelect].forEach((sel) => {
        if (sel) sel.dispatchEvent(new Event('change'));
      });
    }

    let saveStorageTimer = null;
    function saveStateToStorage() {
      if (saveStorageTimer) clearTimeout(saveStorageTimer);
      saveStorageTimer = setTimeout(() => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(buildStatePayload()));
          const lastSavedEl = document.getElementById('lastSavedLabel');
          if (lastSavedEl) {
            const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            lastSavedEl.textContent = `Tersimpan otomatis · ${now}`;
          }
        } catch (_) {}
      }, 250);
    }

    (function loadStateFromStorage() {
      try {
        if (location.hash && location.hash.startsWith('#s=')) {
          const encoded = location.hash.slice(3);
          const jsonStr = decodeURIComponent(escape(atob(decodeURIComponent(encoded))));
          applyStatePayload(JSON.parse(jsonStr));
          return;
        }
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        applyStatePayload(JSON.parse(raw));
      } catch (_) {}
    })();

    const scenarioModal = document.getElementById('scenarioModal');
    const scenarioBtn = document.getElementById('scenarioBtn');
    const closeScenarioModalBtn = document.getElementById('closeScenarioModalBtn');
    const exportJsonBtn = document.getElementById('exportJsonBtn');
    const importJsonBtn = document.getElementById('importJsonBtn');
    const importJsonFile = document.getElementById('importJsonFile');

    scenarioBtn.addEventListener('click', () => {
      closeAllModals();
      if (typeof refreshSlotStatuses === 'function') refreshSlotStatuses();
      scenarioModal.classList.add('open');
    });
    closeScenarioModalBtn.addEventListener('click', () => scenarioModal.classList.remove('open'));
    scenarioModal.addEventListener('click', (e) => {
      if (e.target === scenarioModal) scenarioModal.classList.remove('open');
    });

    statsBar.title = 'Klik untuk salin ringkasan';
    statsBar.addEventListener('click', (e) => {
      if (e.shiftKey) {
        useMetersUnit = !useMetersUnit;
        updateSimulation(false);
        showToast(useMetersUnit ? 'Satuan statistik: Meter (m)' : 'Satuan statistik: Milimeter (mm)');
        return;
      }
      const txt = statsBar.innerText.replace(/\s+/g, ' ').trim();
      if (txt && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt);
        showToast('Ringkasan disalin!');
      }
    });

    const toastBanner = document.getElementById('toastBanner');
    let toastTimer = null;
    if (toastBanner) {
      toastBanner.addEventListener('click', () => {
        if (toastTimer) clearTimeout(toastTimer);
        toastBanner.classList.remove('visible');
      });
    }
    function showToast(msg) {
      toastBanner.textContent = msg;
      toastBanner.classList.add('visible');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastBanner.classList.remove('visible'), 1800);
    }

    document.getElementById('shareLinkBtn').addEventListener('click', () => {
      try {
        const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(buildStatePayload())))));
        location.hash = 's=' + encoded;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(location.href);
        }
        showToast('Link skenario disalin!');
      } catch (_) {}
    });

    exportJsonBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(buildStatePayload(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'skenario-ruang.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    importJsonBtn.addEventListener('click', () => importJsonFile.click());
    importJsonFile.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          applyStatePayload(parsed);
          updateSimulation(true);
          scenarioModal.classList.remove('open');
        } catch (_) {}
      };
      reader.readAsText(file);
      importJsonFile.value = '';
    });

    const resetAllBtn = document.getElementById('resetAllBtn');
    let resetConfirmTimer = null;
    resetAllBtn.addEventListener('click', () => {
      if (resetAllBtn.dataset.confirm !== '1') {
        resetAllBtn.dataset.confirm = '1';
        resetAllBtn.textContent = 'Yakin Reset?';
        if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
        resetConfirmTimer = setTimeout(() => {
          resetAllBtn.dataset.confirm = '0';
          resetAllBtn.textContent = 'Reset Default';
        }, 3000);
        return;
      }
      if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
      resetAllBtn.dataset.confirm = '0';
      resetAllBtn.textContent = 'Reset Default';
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      modeSelect.value = 'person';
      peopleInput.value = '25';
      modalPeopleInput.value = '25';
      personHeightInput.value = '158';
      personRandomSelect.value = 'no';
      personFormationSelect.value = 'natural';
      personOrientSelect.value = 'front';
      if (densityPresetSelect) densityPresetSelect.value = '1.0';
      roomModeSelect.value = 'auto';
      roomLengthInput.value = '6';
      roomWidthInput.value = '6';
      roomHeightInput.value = '3';
      boxLengthInput.value = '100';
      boxWidthInput.value = '100';
      boxHeightInput.value = '100';
      boxGapInput.value = '8';
      boxCountInput.value = '10';
      boxQuickCountInput.value = '10';
      boxColorSelect.value = 'white';
      boxStackEnabled = true;
      boxStackToggle.classList.add('active');
      boxStackToggle.setAttribute('aria-checked', 'true');
      refPersonVisible = true;
      refPersonToggle.classList.add('active');
      refPersonToggle.setAttribute('aria-checked', 'true');
      roomOpacitySlider.value = '1';
      setRoomLineOpacity(1);
      roomFloorSelect.value = 'white';
      useMetersUnit = true;
      setAutoRotateEnabled(false);
      layoutSeed = 0;
      document.querySelectorAll('.room-preset-btn.active').forEach((el) => el.classList.remove('active'));
      floorShadowEnabled = false;
      if (floorShadowToggle) {
        floorShadowToggle.classList.remove('active');
        floorShadowToggle.setAttribute('aria-checked', 'false');
      }
      if (floorShadowMesh) floorShadowMesh.visible = false;
      dimLabelsEnabled = false;
      dimLabelsToggle.classList.remove('active');
      dimLabelsToggle.setAttribute('aria-checked', 'false');
      updateRoomDimLabels();
      personSearchInput.value = '';
      personSearchInput.dispatchEvent(new Event('input'));
      setGridVisible(true);
      setArchVisible(true);
      setSpacingRingsEnabled(false);
      hoverMeasureEnabled = true;
      if (hoverMeasureToggle) {
        hoverMeasureToggle.classList.add('active');
        hoverMeasureToggle.setAttribute('aria-checked', 'true');
      }
      transparentPngEnabled = false;
      if (transparentPngToggle) {
        transparentPngToggle.classList.remove('active');
        transparentPngToggle.setAttribute('aria-checked', 'false');
      }
      if (personLabelsLayer) {
        personLabelsLayer.classList.remove('hidden-group');
      }
      namingModeEnabled = false;
      namingModeToggle.classList.remove('active');
      namingModeToggle.setAttribute('aria-checked', 'false');
      syncNamingModeBanner();
      groupModeEnabled = false;
      groupModeToggle.classList.remove('active');
      groupModeToggle.setAttribute('aria-checked', 'false');
      groupSectionEl.classList.add('hidden-group');
      groupCountModeSelect.value = 'static';
      personGroups.length = 0;
      personGroups.push({ id: 1, name: 'Umum', color: '#111111', count: 0 });
      nextGroupId = 2;
      personAssignments.clear();
      renderGroupList();
      [modeSelect, personRandomSelect, personFormationSelect, personOrientSelect, densityPresetSelect, boxColorSelect, roomModeSelect, roomFloorSelect, groupCountModeSelect].forEach((sel) => {
        if (sel) sel.dispatchEvent(new Event('change'));
      });
      updateSimulation(true);
      const lastSavedEl = document.getElementById('lastSavedLabel');
      if (lastSavedEl) lastSavedEl.textContent = 'Tersimpan otomatis';
      scenarioModal.classList.remove('open');
      showToast('Pengaturan direset ke default');
    });

    function refreshSlotStatuses() {
      ['1', '2', '3'].forEach((slot) => {
        const badge = document.getElementById(`slotStatus${slot}`);
        if (!badge) return;
        let hasData = false;
        try { hasData = Boolean(localStorage.getItem(`skala_slot_${slot}`)); } catch (_) {}
        badge.textContent = hasData ? 'Terisi' : 'Kosong';
        badge.classList.toggle('filled', hasData);
      });
    }
    refreshSlotStatuses();

    document.querySelectorAll('.slot-save-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = btn.dataset.slot;
        try {
          localStorage.setItem(`skala_slot_${slot}`, JSON.stringify(buildStatePayload()));
          refreshSlotStatuses();
          showToast(`Disimpan ke Slot ${slot}`);
        } catch (_) {
          showToast('Gagal menyimpan slot');
        }
      });
    });

    document.querySelectorAll('.slot-load-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = btn.dataset.slot;
        try {
          const raw = localStorage.getItem(`skala_slot_${slot}`);
          if (!raw) {
            showToast(`Slot ${slot} masih kosong`);
            return;
          }
          applyStatePayload(JSON.parse(raw));
          updateSimulation(true);
          saveStateToStorage();
          scenarioModal.classList.remove('open');
          showToast(`Slot ${slot} dimuat`);
        } catch (_) {
          showToast(`Slot ${slot} tidak valid`);
        }
      });
    });

    document.querySelectorAll('.slot-clear-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = btn.dataset.slot;
        try {
          localStorage.removeItem(`skala_slot_${slot}`);
          refreshSlotStatuses();
          showToast(`Slot ${slot} dihapus`);
        } catch (_) {}
      });
    });

    const exitZenBtn = document.getElementById('exitZenBtn');
    if (exitZenBtn) {
      exitZenBtn.addEventListener('click', () => {
        document.body.classList.remove('zen-mode');
      });
    }

    const helpModal = document.getElementById('helpModal');
    const helpBtn = document.getElementById('helpBtn');
    const closeHelpModalBtn = document.getElementById('closeHelpModalBtn');
    helpBtn.addEventListener('click', () => {
      closeAllModals();
      helpModal.classList.add('open');
    });
    closeHelpModalBtn.addEventListener('click', () => helpModal.classList.remove('open'));
    helpModal.addEventListener('click', (e) => {
      if (e.target === helpModal) helpModal.classList.remove('open');
    });

    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const anyModalOpen = document.querySelector('.modal-backdrop.open');
      if (anyModalOpen) {
        if (e.key === '?' && helpModal.classList.contains('open')) {
          helpModal.classList.remove('open');
        }
        return;
      }
      if (e.repeat && e.key !== '+' && e.key !== '=' && e.key !== '-' && !e.key.startsWith('Arrow')) return;
      if (e.key === '1' || e.key === 'r' || e.key === 'R' || e.key === 'Home') {
        setCameraPreset('iso');
      } else if (e.key === '0') {
        fitCameraToRoom(currentRoomDims.l, currentRoomDims.w, currentRoomDims.h, false);
        showToast('Kamera disesuaikan ke ruangan');
      } else if (e.key === '2') {
        setCameraPreset('y');
      } else if (e.key === '3') {
        setCameraPreset('z');
      } else if (e.key === '4') {
        setCameraPreset('x');
      } else if (e.key === '5') {
        setCameraPreset('back');
      } else if (e.key === '6') {
        setCameraPreset('left');
      } else if (e.key === 'g' || e.key === 'G') {
        setGridVisible(!gridVisible);
        saveStateToStorage();
        requestRender();
        showToast(gridVisible ? 'Grid lantai tampil' : 'Grid lantai disembunyikan');
      } else if (e.key === 'm' || e.key === 'M') {
        modeSelect.value = modeSelect.value === 'person' ? 'box' : 'person';
        modeSelect.dispatchEvent(new Event('change', { bubbles: true }));
        showToast(modeSelect.value === 'person' ? 'Mode: Orang' : 'Mode: Box');
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 'k' || e.key === 'K') {
        closeAllModals();
        if (typeof refreshSlotStatuses === 'function') refreshSlotStatuses();
        scenarioModal.classList.add('open');
      } else if (e.key === 'p' || e.key === 'P') {
        if (e.shiftKey) {
          document.getElementById('exportPngBtn')?.click();
        } else {
          if (currentMode === 'person') openPersonModal();
          else openBoxModal();
        }
      } else if (e.key === 'o' || e.key === 'O') {
        openRoomModal();
      } else if (e.key === 't' || e.key === 'T') {
        if (e.shiftKey) {
          const speeds = [0.6, 1.2, 2.4];
          const labels = ['Lambat', 'Normal', 'Cepat'];
          const idx = speeds.findIndex((s) => Math.abs(controls.autoRotateSpeed - s) < 0.1);
          const nextIdx = (idx + 1) % speeds.length;
          controls.autoRotateSpeed = speeds[nextIdx];
          if (!controls.autoRotate) setAutoRotateEnabled(true, false);
          showToast(`Kecepatan putar: ${labels[nextIdx]}`);
        } else {
          setAutoRotateEnabled(!controls.autoRotate, true);
        }
      } else if (e.key === 'u' || e.key === 'U') {
        useMetersUnit = !useMetersUnit;
        updateSimulation(false);
        showToast(useMetersUnit ? 'Satuan statistik: Meter (m)' : 'Satuan statistik: Milimeter (mm)');
      } else if (e.key === 'h' || e.key === 'H') {
        const zen = document.body.classList.toggle('zen-mode');
        showToast(zen ? 'Mode Presentasi aktif (tekan H untuk kembali)' : 'Tampilan UI aktif');
      } else if (e.key === 's' || e.key === 'S') {
        if (e.shiftKey) {
          document.getElementById('shareLinkBtn')?.click();
        } else {
          setSpacingRingsEnabled(!spacingRingsEnabled);
          saveStateToStorage();
          showToast(spacingRingsEnabled ? 'Lingkar jarak 1 m aktif' : 'Lingkar jarak 1 m mati');
        }
      } else if (e.key === 'd' || e.key === 'D') {
        if (e.shiftKey && currentMode === 'person' && densityPresetSelect) {
          const vals = ['2.0', '1.0', '0.5'];
          const labels = ['Longgar (2 m²)', 'Normal (1 m²)', 'Padat (0,5 m²)'];
          const nextIdx = (vals.indexOf(densityPresetSelect.value) + 1) % vals.length;
          densityPresetSelect.value = vals[nextIdx];
          densityPresetSelect.dispatchEvent(new Event('change', { bubbles: true }));
          showToast(`Kepadatan: ${labels[nextIdx]}`);
        } else {
          setArchVisible(!archVisible);
          saveStateToStorage();
          requestRender();
          showToast(archVisible ? 'Pintu & jendela tampil' : 'Pintu & jendela disembunyikan');
        }
      } else if (e.key === 'l' || e.key === 'L') {
        dimLabelsEnabled = !dimLabelsEnabled;
        dimLabelsToggle.classList.toggle('active', dimLabelsEnabled);
        dimLabelsToggle.setAttribute('aria-checked', String(dimLabelsEnabled));
        updateRoomDimLabels();
        saveStateToStorage();
        requestRender();
        showToast(dimLabelsEnabled ? 'Label ukuran lantai tampil' : 'Label ukuran lantai mati');
      } else if (e.key === 'n' || e.key === 'N') {
        if (currentMode === 'person') {
          setNamingMode(!namingModeEnabled);
          showToast(namingModeEnabled ? 'Mode penamaan aktif' : 'Mode penamaan mati');
        }
      } else if (e.key === 'b' || e.key === 'B') {
        if (currentMode === 'box' && boxStackToggle) {
          boxStackToggle.click();
          showToast(boxStackEnabled ? 'Tumpuk box aktif' : 'Tumpuk box mati');
        }
      } else if (e.key === 'v' || e.key === 'V') {
        if (currentMode === 'box' && refPersonToggle) {
          refPersonToggle.click();
          showToast(refPersonVisible ? 'Orang pembanding tampil' : 'Orang pembanding disembunyikan');
        }
      } else if (e.key === 'w' || e.key === 'W') {
        if (floorShadowToggle) {
          floorShadowToggle.click();
          showToast(floorShadowEnabled ? 'Bayangan lantai aktif' : 'Bayangan lantai mati');
        }
      } else if (e.key === 'i' || e.key === 'I') {
        if (hoverMeasureToggle) {
          hoverMeasureToggle.click();
          showToast(hoverMeasureEnabled ? 'Tooltip tinggi 3D aktif' : 'Tooltip tinggi 3D mati');
        }
      } else if (e.key === 'q' || e.key === 'Q') {
        if (personLabelsLayer) {
          const isHidden = personLabelsLayer.classList.toggle('hidden-group');
          showToast(isHidden ? 'Label nama 3D disembunyikan' : 'Label nama 3D tampil');
        }
      } else if (e.key === 'a' || e.key === 'A') {
        roomModeSelect.value = roomModeSelect.value === 'auto' ? 'custom' : 'auto';
        roomModeSelect.dispatchEvent(new Event('change', { bubbles: true }));
        showToast(roomModeSelect.value === 'auto' ? 'Ukuran ruangan: Otomatis' : 'Ukuran ruangan: Kustom');
      } else if (e.key === 'e' || e.key === 'E') {
        const floors = ['white', 'cream', 'gray'];
        const labels = ['Putih', 'Krem Kertas', 'Abu Terang'];
        const nextIdx = (floors.indexOf(roomFloorSelect.value) + 1) % floors.length;
        roomFloorSelect.value = floors[nextIdx];
        roomFloorSelect.dispatchEvent(new Event('change', { bubbles: true }));
        showToast(`Lantai: ${labels[nextIdx]}`);
      } else if (e.key === 'x' || e.key === 'X') {
        if (currentMode === 'box') {
          const colors = ['white', 'kraft', 'blue', 'gray'];
          const labels = ['Putih Klasik', 'Kraft Kardus', 'Biru Arsip', 'Abu Minimalis'];
          const nextIdx = (colors.indexOf(boxColorSelect.value) + 1) % colors.length;
          boxColorSelect.value = colors[nextIdx];
          boxColorSelect.dispatchEvent(new Event('change', { bubbles: true }));
          showToast(`Warna box: ${labels[nextIdx]}`);
        }
      } else if (e.key === 'y' || e.key === 'Y') {
        if (currentMode === 'person') {
          const forms = ['natural', 'grid', 'circle'];
          const labels = ['Acak Natural', 'Rapi (Grid)', 'Melingkar'];
          const nextIdx = (forms.indexOf(personFormationSelect.value) + 1) % forms.length;
          personFormationSelect.value = forms[nextIdx];
          personFormationSelect.dispatchEvent(new Event('change', { bubbles: true }));
          showToast(`Formasi: ${labels[nextIdx]}`);
        }
      } else if (e.key === 'z' || e.key === 'Z') {
        if (currentMode === 'person') {
          personRandomSelect.value = personRandomSelect.value === 'no' ? 'yes' : 'no';
          personRandomSelect.dispatchEvent(new Event('change', { bubbles: true }));
          showToast(personRandomSelect.value === 'yes' ? 'Tinggi: Acak (±12 cm)' : 'Tinggi: Seragam');
        }
      } else if (e.key === 'j' || e.key === 'J') {
        if (currentMode === 'person') {
          personOrientSelect.value = personOrientSelect.value === 'front' ? 'random' : 'front';
          personOrientSelect.dispatchEvent(new Event('change', { bubbles: true }));
          showToast(personOrientSelect.value === 'front' ? 'Arah hadap: Depan' : 'Arah hadap: Bervariasi');
        }
      } else if (e.key === 'c' || e.key === 'C') {
        if (currentMode === 'person' && groupModeToggle) {
          groupModeToggle.click();
          showToast(groupModeEnabled ? 'Kelompok warna aktif' : 'Kelompok warna mati');
        }
      } else if (e.code === 'Space' && tag !== 'BUTTON' && tag !== 'A') {
        if (currentMode === 'person') {
          e.preventDefault();
          layoutSeed += 1;
          updateSimulation(false);
          showToast('Posisi diacak ulang');
        }
      } else if (e.key === '+' || e.key === '=' || e.key === '-') {
        const factor = e.key === '-' ? 1.15 : 0.85;
        const offset = camera.position.clone().sub(controls.target);
        const nextDist = Math.max(controls.minDistance, Math.min(controls.maxDistance, offset.length() * factor));
        offset.setLength(nextDist);
        camAnimTargetLook.copy(controls.target);
        camAnimTargetPos.copy(controls.target).add(offset);
        camAnimActive = true;
        requestRender();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const offset = camera.position.clone().sub(controls.target);
        const spherical = new THREE.Spherical().setFromVector3(offset);
        if (e.key === 'ArrowLeft') spherical.theta -= 0.12;
        if (e.key === 'ArrowRight') spherical.theta += 0.12;
        if (e.key === 'ArrowUp') spherical.phi = Math.max(controls.minPolarAngle, spherical.phi - 0.08);
        if (e.key === 'ArrowDown') spherical.phi = Math.min(controls.maxPolarAngle, spherical.phi + 0.08);
        offset.setFromSpherical(spherical);
        camera.position.copy(controls.target).add(offset);
        controls.update();
        requestRender();
      } else if (e.key === '[' || e.key === ']') {
        const delta = e.key === ']' ? 5 : -5;
        if (currentMode === 'person') {
          if (!peopleInput.disabled) {
            const next = Math.max(1, Math.min(MAKS_ORANG, (parseInt(peopleInput.value, 10) || 1) + delta));
            peopleInput.value = next;
            modalPeopleInput.value = next;
            updateSimulation(false);
          }
        } else {
          const next = Math.max(1, Math.min(MAKS_ORANG, (parseInt(boxCountInput.value, 10) || 1) + delta));
          syncBoxCountValue(next);
        }
      } else if (e.key === ',' || e.key === '.') {
        const delta = e.key === '.' ? 1 : -1;
        if (currentMode === 'person') {
          if (!peopleInput.disabled) {
            const next = Math.max(1, Math.min(MAKS_ORANG, (parseInt(peopleInput.value, 10) || 1) + delta));
            peopleInput.value = next;
            modalPeopleInput.value = next;
            updateSimulation(false);
          }
        } else {
          const next = Math.max(1, Math.min(MAKS_ORANG, (parseInt(boxCountInput.value, 10) || 1) + delta));
          syncBoxCountValue(next);
        }
      } else if (e.key === '?') {
        helpModal.classList.toggle('open');
      }
    });

    const allInputs = [
      modeSelect,
      peopleInput,
      modalPeopleInput,
      personHeightInput,
      personRandomSelect,
      personFormationSelect,
      personOrientSelect,
      densityPresetSelect,
      boxLengthInput,
      boxWidthInput,
      boxHeightInput,
      boxGapInput,
      boxCountInput,
      boxColorSelect,
      roomModeSelect,
      roomLengthInput,
      roomWidthInput,
      roomHeightInput
    ];

    initCustomSelects();

    // =========================================================================
    // MANAJEMEN KELOMPOK WARNA (MAKS 6) & NAMA PER ORANG
    // =========================================================================
    const reshuffleLayoutBtn = document.getElementById('reshuffleLayoutBtn');
    if (reshuffleLayoutBtn) {
      reshuffleLayoutBtn.addEventListener('click', () => {
        layoutSeed += 1;
        updateSimulation(false);
        showToast('Posisi diacak ulang');
      });
    }

    const fillSampleNamesBtn = document.getElementById('fillSampleNamesBtn');
    if (fillSampleNamesBtn) {
      fillSampleNamesBtn.addEventListener('click', () => {
        const sampleNames = ['Budi', 'Siti', 'Andi', 'Dewi', 'Rudi', 'Rina', 'Agus', 'Maya', 'Dian', 'Fajar'];
        const limit = Math.min(peopleMesh.count, sampleNames.length);
        for (let i = 0; i < limit; i++) {
          const cur = personAssignments.get(i) || { name: '', groupId: personGroups[0]?.id || 1 };
          cur.name = sampleNames[i];
          personAssignments.set(i, cur);
        }
        renderPersonLabels();
        saveStateToStorage();
        requestRender();
        showToast(`${limit} contoh nama diisi`);
      });
    }

    document.getElementById('clearNamesBtn').addEventListener('click', () => {
      let clearedCount = 0;
      personAssignments.forEach((val, key) => {
        if (val && val.name) {
          val.name = '';
          clearedCount++;
          if (!val.groupId) personAssignments.delete(key);
        }
      });
      renderPersonLabels();
      saveStateToStorage();
      requestRender();
      showToast(clearedCount > 0 ? 'Semua nama dihapus' : 'Belum ada nama untuk dihapus');
    });

    [peopleInput, modalPeopleInput].forEach((inp) => {
      inp.addEventListener('wheel', (e) => {
        if (inp.disabled) return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? 1 : -1;
        const cur = parseInt(inp.value, 10) || 1;
        const next = Math.min(MAKS_ORANG, Math.max(1, cur + delta));
        peopleInput.value = next;
        modalPeopleInput.value = next;
        updateSimulation(false);
      }, { passive: false });
    });

    document.getElementById('peopleDecBtn').addEventListener('click', () => {
      if (peopleInput.disabled) return;
      const val = Math.max(1, (parseInt(peopleInput.value, 10) || 1) - 1);
      peopleInput.value = val;
      modalPeopleInput.value = val;
      updateSimulation(false);
    });
    document.getElementById('peopleIncBtn').addEventListener('click', () => {
      if (peopleInput.disabled) return;
      const val = Math.min(MAKS_ORANG, (parseInt(peopleInput.value, 10) || 1) + 1);
      peopleInput.value = val;
      modalPeopleInput.value = val;
      updateSimulation(false);
    });

    const syncBoxCountValue = (rawVal) => {
      const val = Math.max(1, Math.min(MAKS_ORANG, parseInt(rawVal, 10) || 1));
      boxCountInput.value = val;
      boxQuickCountInput.value = val;
      updateSimulation(false);
    };
    boxQuickCountInput.addEventListener('input', () => {
      boxCountInput.value = boxQuickCountInput.value;
      updateSimulation(false);
    });
    boxQuickCountInput.addEventListener('change', () => syncBoxCountValue(boxQuickCountInput.value));
    boxCountInput.addEventListener('input', () => {
      boxQuickCountInput.value = boxCountInput.value;
    });
    boxQuickCountInput.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 1 : -1;
      syncBoxCountValue((parseInt(boxQuickCountInput.value, 10) || 1) + delta);
    }, { passive: false });
    document.getElementById('boxQuickDecBtn').addEventListener('click', () => {
      syncBoxCountValue((parseInt(boxQuickCountInput.value, 10) || 1) - 1);
    });
    document.getElementById('boxQuickIncBtn').addEventListener('click', () => {
      syncBoxCountValue((parseInt(boxQuickCountInput.value, 10) || 1) + 1);
    });

    const clampPeopleOnBlur = (src, dst) => {
      src.addEventListener('blur', () => {
        const val = Math.max(1, Math.min(MAKS_ORANG, parseInt(src.value, 10) || 1));
        src.value = val;
        dst.value = val;
        updateSimulation(false);
      });
    };
    clampPeopleOnBlur(peopleInput, modalPeopleInput);
    clampPeopleOnBlur(modalPeopleInput, peopleInput);
    boxQuickCountInput.addEventListener('blur', () => syncBoxCountValue(boxQuickCountInput.value));
    boxCountInput.addEventListener('blur', () => syncBoxCountValue(boxCountInput.value));

    const clampFloatOnBlur = (el, fallback, minVal, maxVal) => {
      el.addEventListener('blur', () => {
        el.value = parsePositiveFloat(el, fallback, minVal, maxVal);
        updateSimulation(false);
      });
    };
    clampFloatOnBlur(roomLengthInput, 6, 0.5, 100);
    clampFloatOnBlur(roomWidthInput, 6, 0.5, 100);
    clampFloatOnBlur(roomHeightInput, 3, 0.5, 50);
    clampFloatOnBlur(boxLengthInput, 100, 1, 5000);
    clampFloatOnBlur(boxWidthInput, 100, 1, 5000);
    clampFloatOnBlur(boxHeightInput, 100, 1, 5000);
    clampFloatOnBlur(boxGapInput, 8, 0, 2000);
    clampFloatOnBlur(personHeightInput, 158, 50, 260);
    peopleInput.addEventListener('input', () => {
      modalPeopleInput.value = peopleInput.value;
    });

    [peopleInput, modalPeopleInput, boxQuickCountInput, boxCountInput].forEach((inp) => {
      inp.addEventListener('keydown', (e) => {
        if (!e.shiftKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
        e.preventDefault();
        const delta = e.key === 'ArrowUp' ? 10 : -10;
        const next = Math.max(1, Math.min(MAKS_ORANG, (parseInt(inp.value, 10) || 1) + delta));
        if (inp === peopleInput || inp === modalPeopleInput) {
          if (peopleInput.disabled) return;
          peopleInput.value = next;
          modalPeopleInput.value = next;
          updateSimulation(false);
        } else {
          syncBoxCountValue(next);
        }
      });
    });

    const personSearchInput = document.getElementById('personSearchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        personSearchInput.value = '';
        personSearchInput.dispatchEvent(new Event('input'));
        personSearchInput.focus();
      });
    }
    personSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && personSearchInput.value.trim().length > 0) {
        e.stopPropagation();
        personSearchInput.value = '';
        personSearchInput.dispatchEvent(new Event('input'));
      }
    });
    personSearchInput.addEventListener('input', () => {
      const q = personSearchInput.value.trim().toLowerCase();
      if (clearSearchBtn) {
        clearSearchBtn.classList.toggle('hidden-group', q.length === 0);
      }
      if (!q || currentMode !== 'person') {
        applyHighlightState(-1, false);
        requestRender();
        return;
      }
      const count = peopleMesh.count;
      let anyMatch = false;
      for (let i = 0; i < count; i++) {
        const assign = personAssignments.get(i);
        const name = assign && assign.name ? assign.name.toLowerCase() : '';
        const match = name.includes(q);
        if (match) anyMatch = true;
        targetPersonColors[i].copy(match ? getPersonColor(i) : dimmedPersonColor);
      }
      targetRoomColor.copy(anyMatch ? dimmedRoomColor : defaultRoomColor);
      colorTransitionActive = true;
      personLabelNodes.forEach((el, idx) => {
        const assign = personAssignments.get(idx);
        const name = assign && assign.name ? assign.name.toLowerCase() : '';
        el.classList.toggle('dimmed', !name.includes(q));
      });
      requestRender();
    });

    const groupListEl = document.getElementById('groupList');
    const groupSectionEl = document.getElementById('groupSection');
    const addGroupBtn = document.getElementById('addGroupBtn');
    const groupModeToggle = document.getElementById('groupModeToggle');
    const groupCountModeSelect = document.getElementById('groupCountModeSelect');
    let groupModeEnabled = false;

    function syncGroupAndPeopleCounts() {
      const isGroupDriven = groupModeEnabled && groupCountModeSelect.value === 'group';
      peopleInput.disabled = isGroupDriven;
      modalPeopleInput.disabled = isGroupDriven;

      if (!groupModeEnabled || personGroups.length === 0) return;

      if (isGroupDriven) {
        let total = 0;
        personGroups.forEach((g) => {
          g.count = Math.max(1, parseInt(g.count, 10) || 1);
          total += g.count;
        });
        total = Math.min(MAKS_ORANG, total);
        peopleInput.value = total;
        modalPeopleInput.value = total;
      } else {
        let total = parseInt(peopleInput.value, 10);
        if (isNaN(total) || total < 1) total = 1;
        if (total > MAKS_ORANG) total = MAKS_ORANG;
        const n = personGroups.length;
        const base = Math.floor(total / n);
        const rem = total % n;
        personGroups.forEach((g, idx) => {
          g.count = base + (idx < rem ? 1 : 0);
        });
      }
      // Perbarui nilai input jumlah di daftar kelompok jika sedang tampil
      const countInputs = groupListEl.querySelectorAll('.group-count-input');
      countInputs.forEach((inp, idx) => {
        if (personGroups[idx]) {
          inp.value = personGroups[idx].count;
          inp.disabled = !isGroupDriven;
          inp.min = isGroupDriven ? '1' : '0';
        }
      });
    }

    groupCountModeSelect.addEventListener('change', () => {
      syncGroupAndPeopleCounts();
      updateSimulation(false);
    });

    groupModeToggle.addEventListener('click', () => {
      groupModeEnabled = !groupModeEnabled;
      groupModeToggle.classList.toggle('active', groupModeEnabled);
      groupModeToggle.setAttribute('aria-checked', String(groupModeEnabled));
      groupSectionEl.classList.toggle('hidden-group', !groupModeEnabled);
      syncGroupAndPeopleCounts();
      updateSimulation(false);
    });
    const spacingRingsToggle = document.getElementById('spacingRingsToggle');
    function setSpacingRingsEnabled(val) {
      spacingRingsEnabled = Boolean(val);
      spacingRingsToggle.classList.toggle('active', spacingRingsEnabled);
      spacingRingsToggle.setAttribute('aria-checked', String(spacingRingsEnabled));
      rebuildSpacingRings();
    }
    spacingRingsToggle.addEventListener('click', () => {
      setSpacingRingsEnabled(!spacingRingsEnabled);
      saveStateToStorage();
      requestRender();
    });

    const namingModeToggle = document.getElementById('namingModeToggle');
    const namingModeBanner = document.getElementById('namingModeBanner');
    const exitNamingModeBtn = document.getElementById('exitNamingModeBtn');
    let namingModeEnabled = false;
    function syncNamingModeBanner() {
      if (!namingModeBanner) return;
      namingModeBanner.classList.toggle('visible', namingModeEnabled && modeSelect.value === 'person');
    }
    const setNamingMode = (enabled) => {
      namingModeEnabled = enabled;
      namingModeToggle.classList.toggle('active', namingModeEnabled);
      namingModeToggle.setAttribute('aria-checked', String(namingModeEnabled));
      syncNamingModeBanner();
    };
    namingModeToggle.addEventListener('click', () => {
      setNamingMode(!namingModeEnabled);
    });
    if (exitNamingModeBtn) {
      exitNamingModeBtn.addEventListener('click', () => {
        setNamingMode(false);
        showToast('Mode penamaan dimatikan');
      });
    }
    const personDetailModal = document.getElementById('personDetailModal');
    const personDetailTitle = document.getElementById('personDetailTitle');
    const personNameInput = document.getElementById('personNameInput');
    const personGroupSelect = document.getElementById('personGroupSelect');
    const closePersonDetailBtn = document.getElementById('closePersonDetailBtn');
    const savePersonDetailBtn = document.getElementById('savePersonDetailBtn');
    let editingPersonIndex = -1;

    function syncPersonGroupSelect() {
      const prevVal = personGroupSelect.value;
      personGroupSelect.innerHTML = '';
      personGroups.forEach((g, idx) => {
        const opt = document.createElement('option');
        opt.value = String(g.id);
        opt.textContent = g.name.trim() || `Kelompok ${idx + 1}`;
        personGroupSelect.appendChild(opt);
      });
      if (personGroups.some((g) => String(g.id) === prevVal)) {
        personGroupSelect.value = prevVal;
      } else if (personGroups[0]) {
        personGroupSelect.value = String(personGroups[0].id);
      }

      // Sinkronkan custom dropdown menu untuk personGroupSelect
      const wrapper = personGroupSelect.closest('.custom-select');
      if (wrapper) {
        const menu = wrapper.querySelector('.custom-select-menu');
        const labelSpan = wrapper.querySelector('.custom-select-trigger span');
        if (menu) {
          menu.innerHTML = '';
          Array.from(personGroupSelect.options).forEach((opt) => {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'custom-select-option';
            item.dataset.value = opt.value;
            item.textContent = opt.textContent;
            if (opt.value === personGroupSelect.value) item.classList.add('selected');
            item.addEventListener('click', (e) => {
              e.stopPropagation();
              if (personGroupSelect.value !== opt.value) {
                personGroupSelect.value = opt.value;
                personGroupSelect.dispatchEvent(new Event('change', { bubbles: true }));
              }
              wrapper.classList.remove('open');
            });
            menu.appendChild(item);
          });
        }
        if (labelSpan) {
          const sel = personGroupSelect.options[personGroupSelect.selectedIndex];
          labelSpan.textContent = sel ? sel.textContent : '';
        }
      }
    }

    function renderGroupList() {
      groupListEl.innerHTML = '';
      addGroupBtn.disabled = personGroups.length >= 6;

      personGroups.forEach((grp, idx) => {
        const row = document.createElement('div');
        row.className = 'group-row';

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.className = 'group-name-input';
        nameInput.maxLength = 24;
        nameInput.value = grp.name;
        nameInput.placeholder = `Kelompok ${idx + 1}`;
        nameInput.addEventListener('input', () => {
          grp.name = nameInput.value;
          syncPersonGroupSelect();
        });

        const countInput = document.createElement('input');
        countInput.type = 'number';
        countInput.className = 'group-count-input';
        const isGroupDriven = groupModeEnabled && groupCountModeSelect.value === 'group';
        countInput.min = isGroupDriven ? '1' : '0';
        countInput.max = '2000';
        countInput.step = '1';
        countInput.value = grp.count ?? (isGroupDriven ? 1 : 0);
        countInput.disabled = !isGroupDriven;
        countInput.title = 'Jumlah orang di kelompok ini';
        countInput.addEventListener('input', () => {
          if (countInput.value === '') return;
          grp.count = Math.max(1, parseInt(countInput.value, 10) || 1);
          syncGroupAndPeopleCounts();
          updateSimulation(false);
        });

        const swatches = document.createElement('div');
        swatches.className = 'color-swatches';
        PRESET_GROUP_COLORS.forEach((hex) => {
          const sw = document.createElement('button');
          sw.type = 'button';
          sw.className = 'color-swatch' + (grp.color === hex ? ' active' : '');
          sw.style.backgroundColor = hex;
          sw.title = hex;
          sw.addEventListener('click', () => {
            grp.color = hex;
            renderGroupList();
            applyHighlightState(activeMeasuredId, true);
            requestRender();
          });
          swatches.appendChild(sw);
        });

        row.appendChild(nameInput);
        row.appendChild(countInput);
        row.appendChild(swatches);

        if (personGroups.length > 1) {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'group-delete-btn';
          delBtn.textContent = '✕';
          delBtn.title = 'Hapus kelompok';
          delBtn.setAttribute('aria-label', 'Hapus kelompok');
          delBtn.addEventListener('click', () => {
            const removedId = grp.id;
            personGroups.splice(idx, 1);
            const fallbackId = personGroups[0].id;
            personAssignments.forEach((val) => {
              if (val.groupId === removedId) val.groupId = fallbackId;
            });
            renderGroupList();
            syncPersonGroupSelect();
            applyHighlightState(activeMeasuredId, true);
            requestRender();
          });
          row.appendChild(delBtn);
        }

        groupListEl.appendChild(row);
      });

      syncPersonGroupSelect();
    }

    const resetGroupsBtn = document.getElementById('resetGroupsBtn');
    if (resetGroupsBtn) {
      resetGroupsBtn.addEventListener('click', () => {
        personGroups.length = 0;
        personGroups.push({ id: 1, name: 'Umum', color: '#111111', count: 0 });
        nextGroupId = 2;
        personAssignments.forEach((val) => {
          if (val) val.groupId = 1;
        });
        renderGroupList();
        applyHighlightState(activeMeasuredId, true);
        renderGroupLegend();
        saveStateToStorage();
        requestRender();
        showToast('Kelompok direset ke default');
      });
    }

    document.getElementById('shuffleGroupColorsBtn').addEventListener('click', () => {
      const pool = [...PRESET_GROUP_COLORS].sort(() => Math.random() - 0.5);
      personGroups.forEach((g, idx) => {
        g.color = pool[idx % pool.length];
      });
      renderGroupList();
      applyHighlightState(activeMeasuredId, true);
      renderGroupLegend();
      saveStateToStorage();
      requestRender();
    });

    addGroupBtn.addEventListener('click', () => {
      if (personGroups.length >= 6) return;
      const usedColors = new Set(personGroups.map((g) => g.color));
      const nextColor = PRESET_GROUP_COLORS.find((c) => !usedColors.has(c)) || PRESET_GROUP_COLORS[personGroups.length % PRESET_GROUP_COLORS.length];
      personGroups.push({
        id: nextGroupId++,
        name: `Kelompok ${personGroups.length + 1}`,
        color: nextColor,
        count: 0
      });
      renderGroupList();
    });

    function openPersonDetailModal(index) {
      editingPersonIndex = index;
      personDetailTitle.textContent = `Orang #${index + 1}`;
      const assign = personAssignments.get(index) || { name: '', groupId: personGroups[0]?.id || 1 };
      personNameInput.value = assign.name || '';
      syncPersonGroupSelect();
      personGroupSelect.value = String(assign.groupId);
      personGroupSelect.dispatchEvent(new Event('change'));
      personDetailModal.classList.add('open');
      setTimeout(() => {
        personNameInput.focus();
        personNameInput.select();
      }, 50);
    }

    function closePersonDetailModal() {
      personDetailModal.classList.remove('open');
      editingPersonIndex = -1;
    }

    closePersonDetailBtn.addEventListener('click', closePersonDetailModal);
    personDetailModal.addEventListener('click', (e) => {
      if (e.target === personDetailModal) closePersonDetailModal();
    });
    savePersonDetailBtn.addEventListener('click', () => {
      if (editingPersonIndex >= 0) {
        personAssignments.set(editingPersonIndex, {
          name: personNameInput.value.trim(),
          groupId: parseInt(personGroupSelect.value, 10) || personGroups[0].id
        });
        applyHighlightState(activeMeasuredId, true);
        if (activeMeasuredId === editingPersonIndex) {
          showMeasurement(editingPersonIndex);
        }
        requestRender();
      }
      closePersonDetailModal();
    });

    const personLabelsLayer = document.getElementById('personLabelsLayer');
    const personLabelNodes = new Map();

    const groupLegendBar = document.getElementById('groupLegendBar');

    function renderGroupLegend() {
      if (currentMode !== 'person' || !groupModeEnabled) {
        groupLegendBar.classList.remove('visible');
        groupLegendBar.innerHTML = '';
        return;
      }
      groupLegendBar.innerHTML = '';
      personGroups.forEach((grp, idx) => {
        const name = grp.name.trim() || `Kelompok ${idx + 1}`;
        const item = document.createElement('span');
        item.className = 'group-legend-item';
        const countText = grp.count > 0 ? ` (${grp.count})` : '';
        item.innerHTML = `<span class="group-legend-dot" style="background:${grp.color}"></span><span>${escapeHtml(name)}${countText}</span>`;
        groupLegendBar.appendChild(item);
      });
      groupLegendBar.classList.add('visible');
    }

    function renderPersonLabels() {
      personLabelsLayer.innerHTML = '';
      personLabelNodes.clear();
      const namedBadge = document.getElementById('namedCountBadge');
      if (namedBadge) {
        let namedCount = 0;
        personAssignments.forEach((v) => {
          if (v && v.name && v.name.trim()) namedCount++;
        });
        namedBadge.textContent = `${namedCount} bernamakan`;
        namedBadge.classList.toggle('filled', namedCount > 0);
      }
      if (currentMode !== 'person') return;

      for (let i = 0; i < personPositions.length; i++) {
        const assign = personAssignments.get(i);
        const personName = assign && assign.name ? assign.name.trim() : '';
        const isHovered = (activeMeasuredId === i);
        const grp = (isHovered && groupModeEnabled) ? getPersonGroup(i) : null;
        const groupName = grp && grp.name ? grp.name.trim() : '';
        if (!personName && !(isHovered && groupName)) continue;

        const el = document.createElement('div');
        el.className = 'person-head-label' + (activeMeasuredId !== -1 && !isHovered ? ' dimmed' : '');
        let html = '';
        if (personName) {
          html += `<div class="label-person-name">${escapeHtml(personName)}</div>`;
        }
        if (isHovered && groupName) {
          html += `<div class="label-group-name"><span class="tooltip-group-dot" style="background:${grp.color}"></span>${escapeHtml(groupName)}</div>`;
        }
        el.innerHTML = html;
        personLabelsLayer.appendChild(el);
        personLabelNodes.set(i, el);
      }
      updatePersonLabelsPositions();
    }

    let cachedCanvasRect = renderer.domElement.getBoundingClientRect();
    window.addEventListener('resize', () => {
      cachedCanvasRect = renderer.domElement.getBoundingClientRect();
    });

    const _labelProjVec = new THREE.Vector3();

    function updatePersonLabelsPositions() {
      if (currentMode !== 'person' || personLabelNodes.size === 0) {
        personLabelsLayer.style.display = currentMode === 'person' ? 'block' : 'none';
        return;
      }
      personLabelsLayer.style.display = 'block';
      camera.updateMatrixWorld();
      const w = renderer.domElement.clientWidth;
      const h = renderer.domElement.clientHeight;
      personLabelNodes.forEach((el, idx) => {
        const pPos = personPositions[idx];
        if (!pPos) {
          el.style.display = 'none';
          return;
        }
        const ph = personHeights[idx] || currentPersonBaseHeight;
        _labelProjVec.set(pPos.x, ph + 0.1, pPos.z).project(camera);
        if (_labelProjVec.z > 1) {
          el.style.display = 'none';
          return;
        }
        el.style.display = 'flex';
        const sx = (_labelProjVec.x * 0.5 + 0.5) * w;
        const sy = (-_labelProjVec.y * 0.5 + 0.5) * h;
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
      });
    }

    const inlineNameBox = document.getElementById('inlineNameBox');
    const inlineNameInput = document.getElementById('inlineNameInput');

    function updateInlineNamePosition() {
      if (editingPersonIndex < 0 || editingPersonIndex >= personPositions.length) return;
      if (!inlineNameBox.classList.contains('visible')) return;
      const pPos = personPositions[editingPersonIndex];
      if (!pPos) return;
      const h = personHeights[editingPersonIndex] || currentPersonBaseHeight;
      _labelProjVec.set(pPos.x, h + 0.14, pPos.z).project(camera);
      const rect = cachedCanvasRect;
      const screenX = (_labelProjVec.x * 0.5 + 0.5) * rect.width + rect.left;
      const screenY = (-_labelProjVec.y * 0.5 + 0.5) * rect.height + rect.top;
      inlineNameBox.style.left = `${screenX}px`;
      inlineNameBox.style.top = `${screenY}px`;
    }

    function openInlineNameEditor(index) {
      if (index < 0 || index >= personPositions.length) return;
      editingPersonIndex = index;
      const assign = personAssignments.get(index);
      inlineNameInput.value = assign && assign.name ? assign.name : '';
      inlineNameBox.classList.add('visible');
      updateInlineNamePosition();
      setTimeout(() => {
        inlineNameInput.focus();
        inlineNameInput.select();
      }, 20);
    }

    function saveAndCloseInlineName() {
      if (editingPersonIndex < 0) return;
      const prev = personAssignments.get(editingPersonIndex) || {};
      personAssignments.set(editingPersonIndex, {
        ...prev,
        name: inlineNameInput.value.trim()
      });
      if (activeMeasuredId === editingPersonIndex) {
        showMeasurement(editingPersonIndex);
      }
      editingPersonIndex = -1;
      inlineNameBox.classList.remove('visible');
      renderPersonLabels();
      requestRender();
    }

    inlineNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveAndCloseInlineName();
      } else if (e.key === 'Escape') {
        editingPersonIndex = -1;
        inlineNameBox.classList.remove('visible');
      }
    });

    inlineNameInput.addEventListener('blur', () => {
      saveAndCloseInlineName();
    });

    // Klik di luar inputan mana pun akan menonaktifkan (blur) inputan yang sedang aktif
    document.addEventListener('pointerdown', (e) => {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
        if (e.target !== active && !active.contains(e.target)) {
          active.blur();
        }
      }
    });

    // Klik orang di kanvas 3D untuk memunculkan input nama di atas kepalanya
    let clickStartX = 0;
    let clickStartY = 0;
    let clickTargetIsCanvas = false;
    window.addEventListener('pointerdown', (e) => {
      clickTargetIsCanvas = (e.target === renderer.domElement);
      clickStartX = e.clientX;
      clickStartY = e.clientY;
    });
    window.addEventListener('pointerup', (e) => {
      if (!clickTargetIsCanvas || currentMode !== 'person' || !namingModeEnabled) return;
      const dist = Math.hypot(e.clientX - clickStartX, e.clientY - clickStartY);
      if (dist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);

      let hitId = -1;
      let minDist = Infinity;
      const halfW = 0.28;
      const clickBox = new THREE.Box3();
      const clickHitPoint = new THREE.Vector3();
      for (let i = 0; i < personPositions.length; i++) {
        const p = personPositions[i];
        if (!p) continue;
        const h = personHeights[i] || currentPersonBaseHeight;
        clickBox.min.set(p.x - halfW, 0, p.z - halfW);
        clickBox.max.set(p.x + halfW, h, p.z + halfW);
        if (raycaster.ray.intersectBox(clickBox, clickHitPoint)) {
          const d = raycaster.ray.origin.distanceTo(clickHitPoint);
          if (d < minDist) {
            minDist = d;
            hitId = i;
          }
        }
      }
      if (hitId !== -1) {
        openInlineNameEditor(hitId);
      }
    });

    renderGroupList();

    allInputs.forEach((el) => {
      const evName = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evName, (e) => {
        if (el.tagName === 'INPUT' && e.target.value === '') return;
        if (el === modalPeopleInput) {
          peopleInput.value = modalPeopleInput.value;
        } else if (el === peopleInput) {
          modalPeopleInput.value = peopleInput.value;
        }
        updateSimulation(false);
      });

      if (el.tagName === 'INPUT') {
        el.addEventListener('blur', () => {
          const minVal = el.min !== '' ? parseFloat(el.min) : 0;
          const maxVal = el.max !== '' ? parseFloat(el.max) : Infinity;
          let num = parseFloat(el.value);
          if (isNaN(num)) num = minVal;
          num = Math.min(maxVal, Math.max(minVal, num));
          el.value = String(num);
          if (el === modalPeopleInput) {
            peopleInput.value = modalPeopleInput.value;
          } else if (el === peopleInput) {
            modalPeopleInput.value = peopleInput.value;
          }
          updateSimulation(false);
        });
      }
    });

    controls.addEventListener('change', () => {
      requestRender();
    });

    window.addEventListener('resize', () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      requestRender();
    });

    container.addEventListener('pointermove', (e) => {
      if (e.buttons !== 0) return;
      checkHoverPerson(e.clientX, e.clientY);
    });

    container.addEventListener('pointerleave', () => {
      clearMeasurement();
    });

    renderer.domElement.addEventListener('dblclick', () => {
      setCameraPreset('iso');
    });

    // Inisialisasi awal saat halaman dimuat
    updateSimulation(true);

    try {
      if (!localStorage.getItem('skala_seen_hint_v1')) {
        localStorage.setItem('skala_seen_hint_v1', '1');
        setTimeout(() => {
          showToast('Geser untuk putar 3D · Tekan ? untuk pintasan');
        }, 900);
      }
    } catch (_) {}
}
