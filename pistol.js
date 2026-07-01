import * as THREE from 'three';
import { GLTFLoader } from 'https://unpkg.com/three@0.128.0/examples/jsm/loaders/GLTFLoader.js';

let rotando = false;

const contenedor = document.getElementById('modelo-3d');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, contenedor.clientWidth / contenedor.clientHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
contenedor.appendChild(renderer.domElement);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

const luzPrincipal = new THREE.DirectionalLight(0xffffff, 2);
luzPrincipal.position.set(3, 5, 5);
luzPrincipal.castShadow = true;
scene.add(luzPrincipal);

const luzRelleno = new THREE.DirectionalLight(0x4488ff, 0.8);
luzRelleno.position.set(-3, 2, -2);
scene.add(luzRelleno);

const luzRim = new THREE.DirectionalLight(0xffffff, 0.5);
luzRim.position.set(0, 3, -5);
scene.add(luzRim);

scene.add(new THREE.AmbientLight(0xffffff, 0.3));
camera.position.set(0, 3, 4.5);
camera.lookAt(0, 1.5, 0);

// Piso suave con borde difuminado
function crearPisoSuave(radio) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradiente = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradiente.addColorStop(0, 'rgba(85,85,85,1)');
  gradiente.addColorStop(1, 'rgba(85,85,85,0)');
  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, 256, 256);

  const textura = new THREE.CanvasTexture(canvas);
  const piso = new THREE.Mesh(
    new THREE.CircleGeometry(radio, 64),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true })
  );
  piso.rotation.x = -Math.PI / 2;
  return piso;
}

const piso = crearPisoSuave(2.2); // ajusta el radio a tu gusto
scene.add(piso);

// Grupo que va a rotar (mantiene todo centrado en el origen)
const rig = new THREE.Group();
scene.add(rig);
rig.rotation.y = 0.8; // rotación inicial para mostrar mejor el modelo

function normalizarModelo(modelo, alturaDeseada) {
  const box = new THREE.Box3().setFromObject(modelo);
  const size = box.getSize(new THREE.Vector3());
  const escala = alturaDeseada / size.y;
  modelo.scale.setScalar(escala);

  const box2 = new THREE.Box3().setFromObject(modelo);
  modelo.position.y -= box2.min.y;
}

const loader = new GLTFLoader();

loader.load('models/puerta.glb', (gltf) => {
  const puerta = gltf.scene;
  normalizarModelo(puerta, 3.9);
  rig.add(puerta);
});

loader.load('models/persona.glb', (gltf) => {
  const persona = gltf.scene;
 normalizarModelo(persona, 3.5);
  persona.position.z = 0.8;
  persona.rotation.y = -2;
  rig.add(persona);
});

function animate() {
  requestAnimationFrame(animate);
  if (rotando) rig.rotation.y += 0.003;
  renderer.render(scene, camera);
  renderer.setPixelRatio(window.devicePixelRatio);
}
animate();

// Responsive
window.addEventListener('resize', () => {
  camera.aspect = contenedor.clientWidth / contenedor.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
});

document.getElementById('btn-rotar').addEventListener('click', () => {
  rotando = !rotando;
  document.getElementById('btn-rotar').textContent = rotando ? '⏹ Parar' : '↻ Girar';
});

renderer.setClearColor(0x000000, 0);