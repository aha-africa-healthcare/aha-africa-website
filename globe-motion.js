/* AHA true 3D Earth globe. The complete textured sphere rotates; route arcs and signal particles sit on its surface. */
(async function () {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
  const EARTH_TEXTURE = 'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg';
  const EARTH_BUMP = 'https://threejs.org/examples/textures/planets/earth_normal_2048.jpg';
  const EARTH_SPEC = 'https://threejs.org/examples/textures/planets/earth_specular_2048.jpg';
  const containers = [...document.querySelectorAll('.globe-wrap .globe, .visual-globe-art')].map((node) => {
    if (node.tagName.toLowerCase() !== 'svg') return node;
    const holder = document.createElement('div');
    holder.className = 'visual-globe-art aha-earth-mini';
    node.parentNode.insertBefore(holder, node); node.remove(); return holder;
  });
  if (!containers.length) return;
  try {
    const THREE = await import(THREE_URL);
    const loader = new THREE.TextureLoader();
    const [earthMap, bumpMap, specMap] = await Promise.all([
      loader.loadAsync(EARTH_TEXTURE), loader.loadAsync(EARTH_BUMP), loader.loadAsync(EARTH_SPEC)
    ]);
    earthMap.colorSpace = THREE.SRGBColorSpace;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function latLon(lat, lon, radius) {
      const phi = (90 - lat) * Math.PI / 180;
      const theta = (lon + 180) * Math.PI / 180;
      return new THREE.Vector3(-radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
    }
    containers.forEach((container) => {
      if (container.dataset.aha3dReady) return;
      container.dataset.aha3dReady = 'true';
      container.querySelectorAll('svg.aha-globe-art').forEach(el => el.remove());
      container.querySelectorAll('.orbit,.globe-line,.globe-equator,.dot').forEach(el => el.remove());
      const canvas = document.createElement('canvas');
      canvas.className = 'aha-earth-canvas';
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Rotating three-dimensional Earth with Africa and animated global healthcare trade routes');
      container.appendChild(canvas);

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(0x000000, 0);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
      camera.position.set(0, 0, 5.25);
      const earthGroup = new THREE.Group();
      scene.add(earthGroup);
      const earth = new THREE.Mesh(new THREE.SphereGeometry(1.55, 96, 72), new THREE.MeshPhongMaterial({ map: earthMap, bumpMap, bumpScale: .035, specularMap: specMap, specular: new THREE.Color(0x315b78), shininess: 13 }));
      // Keep the African continent near the centre of the opening view.
      earth.rotation.y = -0.34;
      earthGroup.add(earth);
      scene.add(new THREE.AmbientLight(0x9bbbd5, 1.25));
      const key = new THREE.DirectionalLight(0xffffff, 2.15); key.position.set(-3, 2.5, 4); scene.add(key);
      const rim = new THREE.DirectionalLight(0x31a9ff, 1.15); rim.position.set(3, -1, -3); scene.add(rim);
      const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.61, 64, 48), new THREE.MeshBasicMaterial({ color: 0x45b9f0, transparent: true, opacity: .12, side: THREE.BackSide }));
      earthGroup.add(atmosphere);

      // Major AHA connectivity corridors. Each arc is anchored to geographic coordinates on the Earth.
      const destinations = [
        [51.5, -0.1], [48.8, 2.3], [40.7, -74], [25.2, 55.3], [19.1, 72.9], [35.7, 139.7], [-33.9, 151.2], [-23.5, -46.6]
      ];
      const africaHub = [-1.3, 36.8];
      const routeCurves = [];
      destinations.forEach((coord, index) => {
        const start = latLon(coord[0], coord[1], 1.565);
        const end = latLon(africaHub[0] + (index % 3 - 1) * 5, africaHub[1] + (index % 2 ? 8 : -7), 1.565);
        const mid = start.clone().add(end).multiplyScalar(.5).normalize().multiplyScalar(1.72 + (index % 3) * .055);
        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        routeCurves.push(curve);
        const points = curve.getPoints(80);
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineDashedMaterial({ color: 0x8cf5d0, dashSize: .035, gapSize: .045, transparent: true, opacity: .9 }));
        line.computeLineDistances(); earthGroup.add(line);
      });
      // Small moving signal beads travel along each corridor towards Africa.
      const particles = routeCurves.map((curve, i) => {
        const bead = new THREE.Mesh(new THREE.SphereGeometry(.035 + (i % 2) * .008, 12, 10), new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xe9fff8 : 0x65e8b0 }));
        earthGroup.add(bead); return { curve, bead, phase: i / routeCurves.length };
      });
      // Additional glints on source markets and at the African destination.
      const glintCoords = [...destinations, [-1.3, 36.8], [-6.2, 39.2], [6.5, 3.4], [-26.2, 28.0]];
      const glints = glintCoords.map((coord, i) => {
        const p = latLon(coord[0], coord[1], 1.585);
        const dot = new THREE.Mesh(new THREE.SphereGeometry(i < destinations.length ? .025 : .043, 12, 10), new THREE.MeshBasicMaterial({ color: i < destinations.length ? 0xc7fff0 : 0xffd98b }));
        dot.position.copy(p); earthGroup.add(dot); return { dot, phase: i * .7 };
      });
      const resize = () => {
        const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      };
      const observer = new ResizeObserver(resize); observer.observe(container); resize();
      let frame = 0;
      const render = () => {
        frame++;
        if (!reduceMotion) earthGroup.rotation.y += .00165;
        particles.forEach(({ curve, bead, phase }) => {
          const t = (frame * .0024 + phase) % 1;
          bead.position.copy(curve.getPoint(1 - t));
        });
        glints.forEach(({ dot, phase }) => { const pulse = 1 + .24 * Math.sin(frame * .055 + phase); dot.scale.setScalar(pulse); });
        renderer.render(scene, camera);
        container._ahaFrame = requestAnimationFrame(render);
      };
      render();
      document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(container._ahaFrame); else if (container.isConnected) render(); });
    });
  } catch (error) {
    console.error('AHA 3D globe could not initialise:', error);
    containers.forEach(container => {
      const fallback = document.createElement('div'); fallback.className = 'aha-globe-fallback';
      fallback.textContent = '3D Earth globe requires an internet connection to load its Earth texture.';
      container.appendChild(fallback);
    });
  }
})();
