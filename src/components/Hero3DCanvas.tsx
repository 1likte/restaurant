'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, RotateCw, Sparkles, Zap } from 'lucide-react';

interface Hero3DCanvasProps {
  onExploreMenu?: () => void;
  onOrderNow?: () => void;
}

export default function Hero3DCanvas({ onExploreMenu, onOrderNow }: Hero3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeModel, setActiveModel] = useState<'burger' | 'sushi'>('burger');
  const [motionReduced, setMotionReduced] = useState(false);
  const [isRotating, setIsRotating] = useState(true);

  // References to communicate with Three.js animation loop without rebuilding canvas
  const modelTypeRef = useRef<'burger' | 'sushi'>('burger');
  const motionReducedRef = useRef(false);
  const isRotatingRef = useRef(true);

  useEffect(() => {
    modelTypeRef.current = activeModel;
  }, [activeModel]);

  useEffect(() => {
    motionReducedRef.current = motionReduced;
  }, [motionReduced]);

  useEffect(() => {
    isRotatingRef.current = isRotating;
  }, [isRotating]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // SCENE, CAMERA, RENDERER
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x08080a, 0.04);

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.5, 6.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // LIGHTING
    const ambientLight = new THREE.AmbientLight(0xfff5ea, 1.2);
    scene.add(ambientLight);

    // Warm Key Light (Golden sunlight style)
    const keyLight = new THREE.DirectionalLight(0xffdf9e, 2.5);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    // Rim Light (Japanese Crimson / Red Accent)
    const redRimLight = new THREE.SpotLight(0xd91b3e, 4, 15, Math.PI / 4, 0.5, 1);
    redRimLight.position.set(-6, 3, -2);
    redRimLight.lookAt(0, 0, 0);
    scene.add(redRimLight);

    // Bottom Gold Glow
    const goldFillLight = new THREE.PointLight(0xd4af37, 2, 8);
    goldFillLight.position.set(0, -3, 2);
    scene.add(goldFillLight);

    // GROUPS
    const mainAnchor = new THREE.Group();
    scene.add(mainAnchor);

    const burgerGroup = new THREE.Group();
    const sushiGroup = new THREE.Group();
    mainAnchor.add(burgerGroup);
    mainAnchor.add(sushiGroup);
    sushiGroup.visible = false;

    // --- 1. BUILD DETAILED 3D BURGER ---
    // Top Bun (Glossy toasted brioche)
    const topBunGeo = new THREE.SphereGeometry(1.5, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.42);
    topBunGeo.scale(1, 0.65, 1);
    const bunMaterial = new THREE.MeshStandardMaterial({
      color: 0x935116,
      roughness: 0.35,
      metalness: 0.05,
    });
    const topBun = new THREE.Mesh(topBunGeo, bunMaterial);
    topBun.position.y = 0.55;
    topBun.castShadow = true;
    burgerGroup.add(topBun);

    // Sesame Seeds on top bun
    const sesameGeo = new THREE.ConeGeometry(0.04, 0.08, 6);
    sesameGeo.rotateX(Math.PI / 2);
    const sesameMat = new THREE.MeshStandardMaterial({ color: 0xf5eedc, roughness: 0.6 });
    for (let i = 0; i < 40; i++) {
      const seed = new THREE.Mesh(sesameGeo, sesameMat);
      const theta = Math.random() * Math.PI * 2;
      const phi = 0.15 + Math.random() * 0.25;
      const r = 1.5;
      seed.position.x = r * Math.sin(phi) * Math.cos(theta);
      seed.position.y = 0.55 + r * Math.cos(phi) * 0.65 - 0.5;
      seed.position.z = r * Math.sin(phi) * Math.sin(theta);
      seed.lookAt(0, 0.55, 0);
      seed.rotateX(Math.PI);
      burgerGroup.add(seed);
    }

    // Melted Cheddar Cheese (Square rotated with drooping corners)
    const cheeseShape = new THREE.Shape();
    cheeseShape.moveTo(-1.3, -1.3);
    cheeseShape.lineTo(1.3, -1.3);
    cheeseShape.lineTo(1.3, 1.3);
    cheeseShape.lineTo(-1.3, 1.3);
    cheeseShape.closePath();
    const cheeseGeo = new THREE.ExtrudeGeometry(cheeseShape, { depth: 0.08, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.04, bevelThickness: 0.04 });
    cheeseGeo.rotateX(Math.PI / 2);
    cheeseGeo.rotateY(Math.PI / 4);
    const cheeseMat = new THREE.MeshStandardMaterial({
      color: 0xffa000,
      roughness: 0.25,
      metalness: 0.1,
    });
    const cheese = new THREE.Mesh(cheeseGeo, cheeseMat);
    cheese.position.y = 0.38;
    cheese.castShadow = true;
    burgerGroup.add(cheese);

    // Wagyu Beef Patty
    const pattyGeo = new THREE.CylinderGeometry(1.48, 1.48, 0.42, 36);
    const pattyMat = new THREE.MeshStandardMaterial({
      color: 0x3d2314,
      roughness: 0.85,
      metalness: 0.0,
    });
    const patty = new THREE.Mesh(pattyGeo, pattyMat);
    patty.position.y = 0.1;
    patty.castShadow = true;
    burgerGroup.add(patty);

    // Fresh Green Lettuce Frills
    const lettuceGeo = new THREE.TorusGeometry(1.38, 0.18, 16, 40);
    const lettuceMat = new THREE.MeshStandardMaterial({
      color: 0x489622,
      roughness: 0.4,
      metalness: 0.05,
    });
    const lettuce = new THREE.Mesh(lettuceGeo, lettuceMat);
    lettuce.rotation.x = Math.PI / 2;
    lettuce.position.y = -0.16;
    burgerGroup.add(lettuce);

    // Bottom Bun
    const bottomBunGeo = new THREE.CylinderGeometry(1.42, 1.38, 0.4, 32);
    const bottomBun = new THREE.Mesh(bottomBunGeo, bunMaterial);
    bottomBun.position.y = -0.42;
    bottomBun.receiveShadow = true;
    burgerGroup.add(bottomBun);

    // --- 2. BUILD DETAILED 3D SUSHI & MAKI ---
    // Salmon Nigiri (Center)
    const riceGeo = new THREE.BoxGeometry(1.8, 0.65, 0.95, 4, 3, 3);
    const riceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
    });
    const rice = new THREE.Mesh(riceGeo, riceMat);
    rice.position.set(0, -0.3, 0);
    rice.castShadow = true;
    sushiGroup.add(rice);

    // Glossy Salmon Top
    const salmonGeo = new THREE.BoxGeometry(2.1, 0.35, 1.15, 6, 2, 4);
    const salmonMat = new THREE.MeshStandardMaterial({
      color: 0xff5a36,
      roughness: 0.18,
      metalness: 0.15,
    });
    const salmon = new THREE.Mesh(salmonGeo, salmonMat);
    salmon.position.set(0, 0.18, 0);
    salmon.rotation.z = -0.05;
    salmon.castShadow = true;
    sushiGroup.add(salmon);

    // Dark Nori Seaweed Ribbon
    const noriGeo = new THREE.BoxGeometry(0.38, 1.15, 1.2);
    const noriMat = new THREE.MeshStandardMaterial({
      color: 0x142016,
      roughness: 0.7,
    });
    const nori = new THREE.Mesh(noriGeo, noriMat);
    nori.position.set(0, -0.05, 0);
    sushiGroup.add(nori);

    // Edible Gold leaf fleck on salmon
    const goldLeafGeo = new THREE.PlaneGeometry(0.25, 0.25);
    const goldLeafMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.95,
      roughness: 0.1,
    });
    const goldLeaf = new THREE.Mesh(goldLeafGeo, goldLeafMat);
    goldLeaf.position.set(-0.35, 0.37, 0.1);
    goldLeaf.rotation.x = -Math.PI / 2;
    sushiGroup.add(goldLeaf);

    // Maki Roll (Left side)
    const makiGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.65, 32);
    makiGeo.rotateX(Math.PI / 2);
    const makiNoriMat = new THREE.MeshStandardMaterial({ color: 0x0f1811, roughness: 0.65 });
    const makiRoll = new THREE.Mesh(makiGeo, makiNoriMat);
    makiRoll.position.set(-1.8, -0.2, 0.4);
    makiRoll.rotation.y = 0.3;
    sushiGroup.add(makiRoll);

    // Maki Tuna Center
    const makiTunaGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.66, 16);
    makiTunaGeo.rotateX(Math.PI / 2);
    const makiTunaMat = new THREE.MeshStandardMaterial({ color: 0xc4203b, roughness: 0.2 });
    const makiTuna = new THREE.Mesh(makiTunaGeo, makiTunaMat);
    makiRoll.add(makiTuna);

    // Wasabi & Gari (Right side)
    const wasabiGeo = new THREE.ConeGeometry(0.35, 0.45, 16);
    const wasabiMat = new THREE.MeshStandardMaterial({ color: 0x6bb82d, roughness: 0.8 });
    const wasabi = new THREE.Mesh(wasabiGeo, wasabiMat);
    wasabi.position.set(1.7, -0.4, 0.3);
    sushiGroup.add(wasabi);

    // --- 3. PARTICLES / CHERRY BLOSSOMS & GOLD DUST ---
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);

    const goldColor = new THREE.Color(0xf3c64f);
    const sakuraColor = new THREE.Color(0xff85a1);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;

      const isSakura = Math.random() > 0.4;
      const c = isSakura ? sakuraColor : goldColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      scales[i] = Math.random() * 0.15 + 0.05;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // --- MOUSE TRACKING & PARALLAX ---
    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      targetRotY = x * 0.5;
      targetRotX = -y * 0.35;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // --- ANIMATION LOOP ---
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const elapsedTime = clock.getElapsedTime();

      // Check active model switch
      if (modelTypeRef.current === 'burger') {
        burgerGroup.visible = true;
        sushiGroup.visible = false;
      } else {
        burgerGroup.visible = false;
        sushiGroup.visible = true;
      }

      // Parallax smooth interpolation
      currentRotX += (targetRotX - currentRotX) * 0.05;
      currentRotY += (targetRotY - currentRotY) * 0.05;

      if (!motionReducedRef.current) {
        // Floating hover motion
        mainAnchor.position.y = Math.sin(elapsedTime * 1.5) * 0.12;

        if (isRotatingRef.current) {
          mainAnchor.rotation.y = currentRotY + elapsedTime * 0.3;
          mainAnchor.rotation.x = currentRotX + Math.cos(elapsedTime * 1.2) * 0.08;
        } else {
          mainAnchor.rotation.y = currentRotY;
          mainAnchor.rotation.x = currentRotX;
        }

        // Floating particles
        const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          let y = posAttr.getY(i) - 0.008;
          if (y < -4) y = 4;
          posAttr.setY(i, y);

          let x = posAttr.getX(i) + Math.sin(elapsedTime + i) * 0.002;
          posAttr.setX(i, x);
        }
        posAttr.needsUpdate = true;
      } else {
        mainAnchor.rotation.y = currentRotY;
        mainAnchor.rotation.x = currentRotX;
        mainAnchor.position.y = 0;
      }

      renderer.render(scene, camera);
    };

    animate();

    // RESIZE LISTENER
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[580px] lg:h-[680px] flex items-center justify-center overflow-hidden">
      {/* 3D WebGL Canvas */}
      <div ref={containerRef} className="absolute inset-0 cursor-grab active:cursor-grabbing z-10" />

      {/* Atmospheric Gradients */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-radial from-transparent via-[#08080a]/60 to-[#08080a] z-0" />
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-brand-gold/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-brand-red/15 rounded-full blur-3xl pointer-events-none" />

      {/* 3D Floating Control Pill */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-[#121216]/80 backdrop-blur-md border border-brand-gold/30 rounded-full px-4 py-2 shadow-gold">
        <span className="text-xs uppercase tracking-widest text-brand-gold font-serif flex items-center gap-1.5 mr-2">
          <Sparkles className="w-3.5 h-3.5 text-brand-gold-light animate-pulse" />
          3D Live Preview:
        </span>

        <button
          onClick={() => setActiveModel('burger')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
            activeModel === 'burger'
              ? 'bg-gradient-to-r from-brand-gold to-brand-gold-light text-black shadow-md'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Wagyu Burger
        </button>

        <button
          onClick={() => setActiveModel('sushi')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
            activeModel === 'sushi'
              ? 'bg-gradient-to-r from-brand-red to-brand-red-hover text-white shadow-md'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Royal Sushi
        </button>

        <div className="w-[1px] h-4 bg-white/20 mx-1" />

        <button
          onClick={() => setIsRotating(!isRotating)}
          title={isRotating ? 'Drehung pausieren' : 'Drehung starten'}
          className="p-1 text-gray-400 hover:text-brand-gold transition-colors"
        >
          <RotateCw className={`w-3.5 h-3.5 ${isRotating ? 'text-brand-gold' : 'opacity-40'}`} />
        </button>

        <button
          onClick={() => setMotionReduced(!motionReduced)}
          title={motionReduced ? 'Bewegung aktivieren' : 'Bewegung reduzieren (Performance)'}
          className="p-1 text-gray-400 hover:text-brand-gold transition-colors"
        >
          <Zap className={`w-3.5 h-3.5 ${motionReduced ? 'text-brand-red' : 'opacity-40'}`} />
        </button>
      </div>
    </div>
  );
}

