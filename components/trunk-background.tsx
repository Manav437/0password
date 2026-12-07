"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function createConsistentDiscTexture(): { texture: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null {
    if (typeof window === "undefined") return null;

    const size = 512;
    const center = size / 2;

    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext("2d")!;

    // Uniform radial gradient matching a slightly deeper Tailwind sky-500 / sky-600 / sky-700 accent
    const grad = cCtx.createRadialGradient(
        center - size * 0.08,
        center - size * 0.12,
        size * 0.05,
        center,
        center,
        size * 0.5
    );
    grad.addColorStop(0, "#0ea5e9");    // sky-500
    grad.addColorStop(0.5, "#0284c7");  // sky-600
    grad.addColorStop(1, "#0369a1");    // sky-700 rim
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    // Subtle concentric machined grooves with matching consistent tones
    cCtx.strokeStyle = "rgba(186, 230, 253, 0.32)";
    cCtx.lineWidth = 3.0;
    cCtx.beginPath();
    cCtx.arc(center, center, center - 20, 0, Math.PI * 2);
    cCtx.stroke();

    cCtx.strokeStyle = "rgba(2, 132, 199, 0.45)";
    cCtx.lineWidth = 2.0;
    cCtx.beginPath();
    cCtx.arc(center, center, center - 32, 0, Math.PI * 2);
    cCtx.stroke();

    cCtx.strokeStyle = "rgba(186, 230, 253, 0.18)";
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
        renderer.toneMappingExposure = 1.0;
        container.appendChild(renderer.domElement);

        const ambientLight = new THREE.AmbientLight(0xbae6fd, 0.95);
        scene.add(ambientLight);

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
        keyLight.position.set(-5, 7, 8);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
        rimLight.position.set(7, 5, -2);
        scene.add(rimLight);

        const fillLight = new THREE.DirectionalLight(0x0284c7, 1.1);
        fillLight.position.set(-2, -6, 5);
        scene.add(fillLight);

        const centerGlow = new THREE.PointLight(0x0ea5e9, 1.1, 8, 1.2);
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

        // White base color so the sky-500/sky-600 map texture renders without double-multiplication
        const uniformMaterial = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color("#ffffff"),
            map: textures?.texture ?? null,
            bumpMap: textures?.bump ?? null,
            bumpScale: 0.02,
            metalness: 0.18,
            roughness: 0.3,
            clearcoat: 0.55,
            clearcoatRoughness: 0.18,
        });

        const edgeMaterial = new THREE.MeshStandardMaterial({
            color: new THREE.Color("#0284c7"),
            metalness: 0.25,
            roughness: 0.28,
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

        const baseRotationX = 0.22;
        const baseRotationY = -0.52;
        const baseRotationZ = -0.08;

        torusGroup.rotation.set(baseRotationX, baseRotationY, baseRotationZ);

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

            renderer.render(scene, camera);
        };

        animationFrameId = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(animationFrameId);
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
