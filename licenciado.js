import * as THREE from 'three';
import { GLTFLoader } from 'https://unpkg.com/three@0.128.0/examples/jsm/loaders/GLTFLoader.js';

let rotando = false;

const contenedor = document.getElementById('modelo-3d');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, contenedor.clientWidth / contenedor.clientHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio);
contenedor.appendChild(renderer.domElement);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.setClearColor(0x000000, 0);

const luzPrincipal = new THREE.DirectionalLight(0xffffff, 2);
luzPrincipal.shadow.mapSize.width = 1024;
luzPrincipal.shadow.mapSize.height = 1024;
luzPrincipal.shadow.camera.left = -3;
luzPrincipal.shadow.camera.right = 3;
luzPrincipal.shadow.camera.top = 3;
luzPrincipal.shadow.camera.bottom = -3;
luzPrincipal.position.set(3, 5, 5);
luzPrincipal.castShadow = true;
scene.add(luzPrincipal);

const luzRelleno = new THREE.DirectionalLight(0xff2200, 0.8);
luzRelleno.position.set(-3, 2, -2);
scene.add(luzRelleno);

const luzRim = new THREE.DirectionalLight(0xffffff, 0.5);
luzRim.position.set(0, 3, -5);
scene.add(luzRim);

scene.add(new THREE.AmbientLight(0xffffff, 0.3));
camera.position.set(0, 1.5, 3);
camera.lookAt(0, 1, 0);

function crearPisoSuave(radio) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradiente = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradiente.addColorStop(0, 'rgba(255,255,255,1)');
  gradiente.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, 256, 256);

  const textura = new THREE.CanvasTexture(canvas);
  const piso = new THREE.Mesh(
    new THREE.CircleGeometry(radio, 64),
    new THREE.MeshStandardMaterial({
      color: 0x555555,
      alphaMap: textura,
      transparent: true
    })
  );
  piso.rotation.x = -Math.PI / 2;
  piso.receiveShadow = true;
  return piso;
}

const piso = crearPisoSuave(2.2);
scene.add(piso);

const rig = new THREE.Group();
scene.add(rig);
rig.rotation.y = 0.8;

function normalizarModelo(modelo, alturaDeseada) {
  const box = new THREE.Box3().setFromObject(modelo);
  const size = box.getSize(new THREE.Vector3());
  const escala = alturaDeseada / size.y;
  modelo.scale.setScalar(escala);

  const box2 = new THREE.Box3().setFromObject(modelo);
  modelo.position.y -= box2.min.y;

  modelo.traverse((hijo) => {
    if (hijo.isMesh) {
      hijo.castShadow = true;
      hijo.receiveShadow = true;
    }
  });
}

const loader = new GLTFLoader();

loader.load('models/licenciado.glb', (gltf) => {
  const persona = gltf.scene;
  normalizarModelo(persona, 1.8);
  persona.position.z = 0.8;
  persona.rotation.y = 0;
  rig.add(persona);
}, undefined, (error) => {
  console.error('Error cargando licenciado:', error);
});

loader.load('models/bicicletalicenciado.glb', (gltf) => {
  const bicicleta = gltf.scene;
  normalizarModelo(bicicleta, 1.8);
  rig.add(bicicleta);
}, undefined, (error) => {
  console.error('Error cargando bicicleta:', error);
});

function animate() {
  requestAnimationFrame(animate);
  if (rotando) rig.rotation.y -= 0.003;
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = contenedor.clientWidth / contenedor.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
});

document.getElementById('btn-rotar').addEventListener('click', () => {
  rotando = !rotando;
  document.getElementById('btn-rotar').textContent = rotando ? '⏹ Parar' : '↻ Girar';
});

document.querySelectorAll('.item-inventario').forEach(item => {
  const canvas = item.querySelector('canvas');
  const nombreModelo = item.dataset.modelo;
  const dpr = window.devicePixelRatio;

  const anchoLogico = canvas.offsetWidth;
  const altoLogico = 140;

  canvas.width = anchoLogico * dpr;
  canvas.height = altoLogico * dpr;
  canvas.style.width = anchoLogico + 'px';
  canvas.style.height = altoLogico + 'px';

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(50, anchoLogico / altoLogico, 0.1, 100);
  const render = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  render.setSize(anchoLogico, altoLogico);
  render.setPixelRatio(dpr);
  render.toneMapping = THREE.ACESFilmicToneMapping;

  escena.add(new THREE.AmbientLight(0xffffff, 1));
  const luzDir = new THREE.DirectionalLight(0xffffff, 2);
  luzDir.position.set(2, 3, 3);
  escena.add(luzDir);

  camara.position.set(0, 1, 3);
  camara.lookAt(0, 0, 0);

  const loaderItem = new GLTFLoader();
  loaderItem.load(`inventario/${nombreModelo}`, (gltf) => {
    const modelo = gltf.scene;

    const box = new THREE.Box3().setFromObject(modelo);
    const centro = box.getCenter(new THREE.Vector3());
    const tamaño = box.getSize(new THREE.Vector3());
    const escala = 1.5 / Math.max(tamaño.x, tamaño.y, tamaño.z);
    modelo.scale.setScalar(escala);
    modelo.position.sub(centro.multiplyScalar(escala));

    if (nombreModelo === 'warlock.glb') modelo.rotation.x = Math.PI / 2;
    if (nombreModelo === 'pantera.glb') modelo.rotation.x = Math.PI / 2;

    escena.add(modelo);

    function animarItem() {
      requestAnimationFrame(animarItem);
      modelo.rotation.y += 0.01;
      render.render(escena, camara);
    }
    animarItem();
  });
});

// Canvas de partículas
const canvasParticulas = document.createElement('canvas');
canvasParticulas.style.cssText = `
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
`;
document.body.appendChild(canvasParticulas);

const ctxP = canvasParticulas.getContext('2d');
canvasParticulas.width = window.innerWidth;
canvasParticulas.height = window.innerHeight;

const particulas = Array.from({ length: 60 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight,
  size: Math.random() * 2 + 0.5,
  speedY: Math.random() * 1.5 + 0.5,
  speedX: (Math.random() - 0.5) * 0.5,
  opacity: Math.random(),
  flicker: Math.random() * 0.05 + 0.01,
}));

function animarParticulas() {
  ctxP.clearRect(0, 0, canvasParticulas.width, canvasParticulas.height);

  particulas.forEach(p => {
    p.y += p.speedY;
    p.x += p.speedX;
    p.opacity += p.flicker;

    if (p.opacity > 1 || p.opacity < 0) p.flicker *= -1;
    if (p.y > canvasParticulas.height) {
      p.y = -5;
      p.x = Math.random() * window.innerWidth;
    }

    const glow = ctxP.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
    glow.addColorStop(0, `rgba(255, 0, 0, ${p.opacity})`);
    glow.addColorStop(1, `rgba(255, 0, 0, 0)`);

    ctxP.beginPath();
    ctxP.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2);
    ctxP.fillStyle = glow;
    ctxP.fill();

    ctxP.beginPath();
    ctxP.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctxP.fillStyle = `rgba(255, 80, 80, ${p.opacity})`;
    ctxP.fill();
  });

  requestAnimationFrame(animarParticulas);
}

animarParticulas();

window.addEventListener('resize', () => {
  canvasParticulas.width = window.innerWidth;
  canvasParticulas.height = window.innerHeight;
});

