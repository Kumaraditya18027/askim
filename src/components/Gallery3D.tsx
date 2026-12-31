'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const photos = [
  { src: '/images/IMG-20250613-WA0014.jpg',    caption: 'The day my world changed...' },
  { src: '/images/IMG-20260428-WA0001.jpg',    caption: 'Your smile, my sunshine' },
  { src: '/images/IMG_20261030_185312562.jpg', caption: 'Forever in my heart' },
  { src: '/images/IMG_20261030_185319018.jpg', caption: 'Every moment with you' },
  { src: '/images/IMG_20261030_185424695.jpg', caption: 'My favourite memory' },
  { src: '/images/IMG_20261115_144139951.jpg', caption: 'You are my everything' },
  { src: '/images/IMG_20261115_144200496.jpg', caption: 'Captured in time' },
  { src: '/images/IMG_20261115_144251757.jpg', caption: 'Our little world' },
  { src: '/images/IMG_20261115_144314793.jpg', caption: 'Pure happiness' },
  { src: '/images/IMG_20261115_144341756.jpg', caption: 'Written in the stars' },
  { src: '/images/IMG_20261115_152938912.jpg', caption: 'My muse, my love' },
  { src: '/images/IMG_20261116_042033656.jpg', caption: 'Time stands still with you' },
  { src: '/images/IMG_20261119_090042565.jpg', caption: 'Always and forever' },
];

interface Props {
  onPhotoSelect: (idx: number) => void;
}

export default function Gallery3D({ onPhotoSelect }: Props) {
  const mountRef  = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const W = container.clientWidth  || window.innerWidth;
    const H = container.clientHeight || window.innerHeight * 0.6;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene  = new THREE.Scene();
    scene.fog    = new THREE.Fog('#1A0510', 10, 24);
    const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 100);
    camera.position.set(0, 0, 9);

    // Lights
    scene.add(new THREE.AmbientLight('#FFE8E8', 0.6));
    const pl1 = new THREE.PointLight('#FF8FA3', 3, 20);
    pl1.position.set(0, 4, 5); scene.add(pl1);
    const pl2 = new THREE.PointLight('#FFCBA4', 2, 20);
    pl2.position.set(0, -3, -6); scene.add(pl2);
    const pl3 = new THREE.PointLight('#FF6B9D', 2, 15);
    pl3.position.set(6, 2, 0); scene.add(pl3);
    const pl4 = new THREE.PointLight('#FFCBA4', 2, 15);
    pl4.position.set(-6, 2, 0); scene.add(pl4);

    const carouselGroup = new THREE.Group();
    scene.add(carouselGroup);

    const COUNT  = photos.length;
    const RADIUS = 5.5;

    // Frame geometry shared
    const outerFrameGeo = new THREE.BoxGeometry(1.72, 2.32, 0.06);
    const innerFrameGeo = new THREE.BoxGeometry(1.56, 2.16, 0.03);
    const photoGeo      = new THREE.PlaneGeometry(1.4, 2.0);
    const outerMat      = new THREE.MeshStandardMaterial({ color: '#2D0A18', metalness: 0.4, roughness: 0.6 });
    const innerMat      = new THREE.MeshStandardMaterial({ color: '#8B4A6B', metalness: 0.6, roughness: 0.4 });

    const loader      = new THREE.TextureLoader();
    const photoMeshes: THREE.Mesh[] = [];
    let   loaded      = 0;

    photos.forEach((photo, i) => {
      const angle = (i / COUNT) * Math.PI * 2;
      const x     = Math.sin(angle) * RADIUS;
      const z     = Math.cos(angle) * RADIUS;

      const frameGroup = new THREE.Group();
      frameGroup.position.set(x, 0, z);
      frameGroup.rotation.y = -angle;
      frameGroup.userData   = { index: i, angle };

      const outer = new THREE.Mesh(outerFrameGeo, outerMat);
      outer.position.z = -0.04;
      frameGroup.add(outer);

      const inner = new THREE.Mesh(innerFrameGeo, innerMat);
      inner.position.z = -0.02;
      frameGroup.add(inner);

      // Placeholder photo mesh
      const photoMat = new THREE.MeshBasicMaterial({ color: '#2D0A18', transparent: true, opacity: 0 });
      const photoMesh = new THREE.Mesh(photoGeo, photoMat);
      photoMesh.userData = { index: i };
      frameGroup.add(photoMesh);
      photoMeshes[i] = photoMesh;

      carouselGroup.add(frameGroup);

      loader.load(photo.src, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        (photoMesh.material as THREE.MeshBasicMaterial).map     = texture;
        (photoMesh.material as THREE.MeshBasicMaterial).color   = new THREE.Color('#FFFFFF');
        (photoMesh.material as THREE.MeshBasicMaterial).opacity = 1;
        (photoMesh.material as THREE.MeshBasicMaterial).needsUpdate = true;
        loaded++;
        if (loaded === COUNT) setLoading(false);
      });
    });

    // Interaction state
    let   targetRotY  = 0;
    let   currentRotY = 0;
    let   isDragging  = false;
    let   prevX       = 0;
    let   selectedIdx = -1;

    // Raycaster for click detection
    const raycaster = new THREE.Raycaster();
    const mouse     = new THREE.Vector2();

    const getFrameGroups = () => carouselGroup.children as THREE.Group[];

    const onMouseDown = (e: MouseEvent) => { isDragging = false; prevX = e.clientX; };
    const onMouseMove = (e: MouseEvent) => {
      if (e.buttons === 1) {
        isDragging = true;
        targetRotY += (e.clientX - prevX) * 0.008;
        prevX = e.clientX;
      }
    };
    const onTouchStart = (e: TouchEvent) => { prevX = e.touches[0].clientX; isDragging = false; };
    const onTouchMove  = (e: TouchEvent) => {
      isDragging = true;
      targetRotY += (e.touches[0].clientX - prevX) * 0.008;
      prevX = e.touches[0].clientX;
    };

    const onClick = (e: MouseEvent) => {
      if (isDragging) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width)  *  2 - 1;
      mouse.y = ((e.clientY - rect.top)  / rect.height) * -2 + 1;
      raycaster.setFromCamera(mouse, camera);

      // Collect all photo mesh objects
      const hits = raycaster.intersectObjects(photoMeshes.filter(Boolean), false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.index as number;
        if (idx === selectedIdx) {
          selectedIdx = -1;
          onPhotoSelect(-1);
        } else {
          selectedIdx = idx;
          onPhotoSelect(idx);
          // Rotate carousel to face this photo
          const angle = (idx / COUNT) * Math.PI * 2;
          targetRotY  = -angle;
        }
      }
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    container.addEventListener('click', onClick);
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });

    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      // Auto-rotate when idle
      if (!isDragging) targetRotY += 0.003;
      currentRotY += (targetRotY - currentRotY) * 0.05;
      carouselGroup.rotation.y = currentRotY;

      // Scale selected frame
      getFrameGroups().forEach((fg) => {
        const isSelected = fg.userData.index === selectedIdx;
        const target     = isSelected ? 1.12 : 1.0;
        fg.scale.lerp(new THREE.Vector3(target, target, target), 0.08);
      });

      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const nW = container.clientWidth  || window.innerWidth;
      const nH = container.clientHeight || window.innerHeight * 0.6;
      camera.aspect = nW / nH;
      camera.updateProjectionMatrix();
      renderer.setSize(nW, nH);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('mousedown', onMouseDown);
      container.removeEventListener('click', onClick);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      outerFrameGeo.dispose(); innerFrameGeo.dispose(); photoGeo.dispose();
      outerMat.dispose(); innerMat.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, [onPhotoSelect]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {loading && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgba(255,143,163,0.6)', fontFamily: 'var(--font-cormorant)', fontSize: '1.4rem', zIndex: 2,
        }}>
          ✿ Loading gallery...
        </div>
      )}
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}

export { photos };
