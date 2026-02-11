import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 5000);
camera.position.set(0, 0, 800);

const renderer = new CSS3DRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.style.position = 'absolute';
renderer.domElement.style.top = '0';
document.body.appendChild(renderer.domElement);

const editorEl = document.createElement('div');
editorEl.className = 'editor-card';
editorEl.innerHTML = `
  <div class="toolbar">
    <button data-cmd="bold" title="Bold"><b>B</b></button>
    <button data-cmd="italic" title="Italic"><i>I</i></button>
    <button data-cmd="underline" title="Underline"><u>U</u></button>
    <input type="color" id="colorPicker" title="Text color" />
  </div>
  <div id="editor" contenteditable="true" class="editor" spellcheck="false">Click to edit this rich text inside a 3D scene. Try formatting and dragging the card.</div>
`;

const cssObject = new CSS3DObject(editorEl);
cssObject.position.set(0, 0, 0);
scene.add(cssObject);

editorEl.querySelectorAll('button[data-cmd]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const cmd = btn.getAttribute('data-cmd');
    document.execCommand(cmd, false, null);
    const ed = editorEl.querySelector('#editor');
    ed.focus();
  });
});

const colorPicker = editorEl.querySelector('#colorPicker');
colorPicker.addEventListener('input', () => {
  document.execCommand('foreColor', false, colorPicker.value);
  editorEl.querySelector('#editor').focus();
});

// Simple drag to move the card in 2D screen space
let dragging = false;
let start = { x: 0, y: 0 };
let startPos = new THREE.Vector3();

editorEl.addEventListener('pointerdown', (e) => {
  dragging = true;
  start.x = e.clientX;
  start.y = e.clientY;
  startPos.copy(cssObject.position);
  editorEl.setPointerCapture(e.pointerId);
});

window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - start.x;
  const dy = e.clientY - start.y;
  const factor = 1.2; // sensitivity
  cssObject.position.x = startPos.x + dx * factor;
  cssObject.position.y = startPos.y - dy * factor;
});

editorEl.addEventListener('pointerup', (e) => {
  dragging = false;
  try { editorEl.releasePointerCapture(e.pointerId); } catch (_) {}
});

// Resize handling
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}

animate();
