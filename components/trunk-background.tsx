"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

// Single unified, consistent cyan-blue gradient texture for all discs
function createConsistentDiscTexture(): { texture: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null {
    if (typeof window === "undefined") return null;

    const size = 512;
    const center = size / 2;

    // 1. Color texture
    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext("2d")!;

    // Uniform, consistent cyan-blue radial gradient
    const grad = cCtx.createRadialGradient(
        center - size * 0.08,
        center - size * 0.12,
        size * 0.05,
        center,
        center,
        size * 0.5
    );
    grad.addColorStop(0, "#38bdf8");   // Bright sky 400
    grad.addColorStop(0.5, "#0ea5e9"); // Vibrant sky 500
    grad.addColorStop(0.85, "#0284c7"); // Deep sky 600
    grad.addColorStop(1, "#0369a1");    // Clean sky 700 rim
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    // Subtle concentric machined grooves with matching consistent tones
    cCtx.strokeStyle = "rgba(224, 242, 254, 0.45)";
    cCtx.lineWidth = 3.0;
    cCtx.beginPath();
    cCtx.arc(center, center, center - 20, 0, Math.PI * 2);
    cCtx.stroke();

    cCtx.strokeStyle = "rgba(14, 165, 233, 0.4)";
    cCtx.lineWidth = 2.0;
    cCtx.beginPath();
    cCtx.arc(center, center, center - 32, 0, Math.PI * 2);
    cCtx.stroke();

    cCtx.strokeStyle = "rgba(224, 242, 254, 0.25)";
    cCtx.lineWidth = 1.5;
    cCtx.beginPath();
    cCtx.arc(center, center, center - 44, 0, Math.PI * 2);
    cCtx.stroke();

    // 2. Bump texture for precision beveled edges
    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext("2d")!;

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    bCtx.strokeStyle = "#b8b8b8";
    bCtx.lineWidth = 4;
    bCtx.beginPath();
    bCtx.arc(center, center, center - 20, 0, Math.PI * 2);
    bCtx.stroke();

    bCtx.strokeStyle = "#484848";
    bCtx.lineWidth = 2.5;
    bCtx.beginPath();
    bCtx.arc(center, center, center - 32, 0, Math.PI * 2);
    bCtx.stroke();

    const colorTex = new THREE.CanvasTexture(colorCanvas);
    colorTex.needsUpdate = true;
    colorTex.anisotropy = 4;

    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.needsUpdate = true;
    bumpTex.anisotropy = 4;

    return { texture: colorTex, bump: bumpTex };
}

export default function TrunkBackground() {
    const containerRef = useRef<HTMLDivElement>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!mounted || !containerRef.current) return;

        const container = containerRef.current;
        let animationFrameId: number;

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            35,
            container.clientWidth / container.clientHeight,
            0.1,
            100
        );
        camera.position.set(0, 0, 9.5);

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.3;
        container.appendChild(renderer.domElement);

        // Consistent cyan lighting throughout
        const ambientLight = new THREE.AmbientLight(0x0369a1, 1.6);
        scene.add(ambientLight);

        const keyLight = new THREE.DirectionalLight(0xe0f2fe, 3.2);
        keyLight.position.set(-5, 7, 8);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x38bdf8, 4.0);
        rimLight.position.set(7, 5, -2);
        scene.add(rimLight);

        const fillLight = new THREE.DirectionalLight(0x0ea5e9, 2.2);
        fillLight.position.set(-2, -6, 5);
        scene.add(fillLight);

        const centerGlow = new THREE.PointLight(0x38bdf8, 2.0, 8, 1.2);
        centerGlow.position.set(0, 0, -0.4);
        scene.add(centerGlow);

        const torusGroup = new THREE.Group();
        scene.add(torusGroup);

        // Moderately sized, compact torus
        const DISC_COUNT = 38;
        const RING_RADIUS = 1.65;
        const DISC_RADIUS = 0.68;
        const DISC_THICKNESS = 0.035;
        const PITCH_ANGLE = 0.54;

        const textures = createConsistentDiscTexture();

        const cylinderGeo = new THREE.CylinderGeometry(
            DISC_RADIUS,
            DISC_RADIUS,
            DISC_THICKNESS,
            40,
            1,
            false
        );

        // Consistent material across all disc faces and edges
        const uniformMaterial = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color("#0ea5e9"),
            map: textures?.texture ?? null,
            bumpMap: textures?.bump ?? null,
            bumpScale: 0.02,
            metalness: 0.2,
            roughness: 0.28,
            clearcoat: 0.6,
            clearcoatRoughness: 0.16,
        });

        const edgeMaterial = new THREE.MeshStandardMaterial({
            color: new THREE.Color("#0284c7"),
            metalness: 0.3,
            roughness: 0.25,
        });

        for (let i = 0; i < DISC_COUNT; i++) {
            const theta = (i / DISC_COUNT) * Math.PI * 2;
            const radial = new THREE.Vector3(Math.cos(theta), Math.sin(theta), 0);
            const tangent = new THREE.Vector3(-Math.sin(theta), Math.cos(theta), 0);
            const normal = new THREE.Vector3(0, 0, 1);

            const posX = RING_RADIUS * radial.x;
            const posY = RING_RADIUS * radial.y;
            const posZ = 0;

            const faceNormal = tangent
                .clone()
                .multiplyScalar(Math.cos(PITCH_ANGLE))
                .add(normal.clone().multiplyScalar(Math.sin(PITCH_ANGLE)))
                .normalize();

            const X = radial.clone().projectOnPlane(faceNormal).normalize();
            const Y = faceNormal;
            const Z = new THREE.Vector3().crossVectors(X, Y).normalize();

            const rotMatrix = new THREE.Matrix4().makeBasis(X, Y, Z);
            const quat = new THREE.Quaternion().setFromRotationMatrix(rotMatrix);

            const discMesh = new THREE.Mesh(cylinderGeo, [
                edgeMaterial,
                uniformMaterial,
                uniformMaterial,
            ]);

            discMesh.position.set(posX, posY, posZ);
            discMesh.quaternion.copy(quat);

            torusGroup.add(discMesh);
        }

        // Tilted perspective angle
        const baseRotationX = 0.22;
        const baseRotationY = -0.52;
        const baseRotationZ = -0.08;

        torusGroup.rotation.set(baseRotationX, baseRotationY, baseRotationZ);

        // Position: Center point aligned exactly at the right side of the screen
        // so that only half of the component is visible entering from the right
        const updateTorusPosition = () => {
            const width = window.innerWidth;
            const aspect = camera.aspect;
            // Half width of visible frustum at z=0
            const halfVisibleHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
            const halfVisibleWidth = halfVisibleHeight * aspect;

            if (width >= 768) {
                // Center point right on the right edge of the screen
                torusGroup.position.set(halfVisibleWidth, 0, 0);
                torusGroup.scale.set(0.78, 0.78, 0.78);
            } else {
                // Mobile: Center point anchored at the bottom-right corner
                torusGroup.position.set(halfVisibleWidth * 0.85, -halfVisibleHeight * 0.85, -0.5);
                torusGroup.scale.set(0.55, 0.55, 0.55);
            }
        };

        updateTorusPosition();

        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;

        const handlePointerMove = (e: MouseEvent | TouchEvent) => {
            const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
            const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

            const normX = (clientX / window.innerWidth) * 2 - 1;
            const normY = -(clientY / window.innerHeight) * 2 + 1;

            targetX = normX * 0.12;
            targetY = normY * 0.1;
        };

        window.addEventListener("mousemove", handlePointerMove, { passive: true });
        window.addEventListener("touchmove", handlePointerMove, { passive: true });

        const handleResize = () => {
            if (!containerRef.current) return;
            const w = containerRef.current.clientWidth;
            const h = containerRef.current.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            updateTorusPosition();
        };

        window.addEventListener("resize", handleResize);

        let lastTime = performance.now();
        const animate = (currentTime: number) => {
            animationFrameId = requestAnimationFrame(animate);

            const delta = Math.min((currentTime - lastTime) / 1000, 0.1);
            lastTime = currentTime;

            // Very slow, peaceful rotation
            torusGroup.rotation.z += delta * 0.015;

            // Subtle parallax lerp
            mouseX += (targetX - mouseX) * 0.04;
            mouseY += (targetY - mouseY) * 0.04;

            torusGroup.rotation.x = baseRotationX + mouseY;
            torusGroup.rotation.y = baseRotationY + mouseX;

            renderer.render(scene, camera);
        };

        animationFrameId = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener("mousemove", handlePointerMove);
            window.removeEventListener("touchmove", handlePointerMove);
            window.removeEventListener("resize", handleResize);

            cylinderGeo.dispose();
            edgeMaterial.dispose();
            uniformMaterial.dispose();
            textures?.texture.dispose();
            textures?.bump.dispose();
            renderer.dispose();

            if (container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [mounted]);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        >
            <div
                ref={containerRef}
                className="pointer-events-none absolute inset-0 h-full w-full"
            />
        </div>
    );
}
