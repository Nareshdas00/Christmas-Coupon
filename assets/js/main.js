/* gift bag colours - change these two to recolour the bag */
const BAG_COLOR = 0xf4f1ea, BAG_FLAP = 0xffffff;

const $ = s => document.querySelector(s), mobile = innerWidth < 768;
let user = { name: "Friend", phone: "" };
try { const u = JSON.parse(localStorage.getItem("cxUser")); if (u && u.name) { user = u; $("#name").value = u.name; $("#phone").value = u.phone } } catch (e) { }
let GL = true, R, scene, cam, S, bag, flaps = [], bagLight, burst, snow, sparks, orn = [], armR, armL;
let boots = [], walkAmp = 0, sleigh, deer = [], trail, trailV = [], trailI = 0, flying = false, sleighHover = 0;
let idle = false, waving = false; const look = { x: 0, y: 0, z: 0 }, zf = () => cam.aspect < .8 ? 1.5 : 1;

function spr(p) { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, p + "1)"); g.addColorStop(.35, p + ".45)"); g.addColorStop(1, p + "0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) }
function pts(n, size, p, fn, add) { const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = fn(i); a.set(v, i * 3) } g.setAttribute("position", new THREE.BufferAttribute(a, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ size, map: spr(p), transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })) }

/* ---------- 3D ---------- */
function mat(c, r = .6, m = 0) { return new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }) }
function add(p, geo, m, x, y, z) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o }
function buildSanta() {
    const g = new THREE.Group(), red = mat(0xc62828), wh = mat(0xffffff, .9), sk = mat(0xffcba4, .7), bk = mat(0x1a1a1a, .4), gd = mat(0xffd700, .3, .8);
    add(g, new THREE.CylinderGeometry(.7, 1, 1.7, 24), red, 0, 1.05, 0);
    add(g, new THREE.SphereGeometry(.95, 24, 16), red, 0, .95, .05).scale.set(1, .95, .9);
    add(g, new THREE.CylinderGeometry(.97, .97, .2, 24), bk, 0, .7, .04); add(g, new THREE.BoxGeometry(.3, .3, .06), gd, 0, .7, 1);
    add(g, new THREE.TorusGeometry(.95, .12, 10, 32), wh, 0, .28, .02).rotation.x = Math.PI / 2;
    add(g, new THREE.SphereGeometry(.45, 24, 16), sk, 0, 2.3, 0);
    add(g, new THREE.SphereGeometry(.42, 20, 14), wh, 0, 2.02, .26).scale.set(1, .85, .6);
    [-.14, .14].forEach(s => { add(g, new THREE.SphereGeometry(.14, 12, 10), wh, s, 2.22, .4); add(g, new THREE.SphereGeometry(.04, 8, 8), bk, s * 1.2, 2.4, .41) });
    add(g, new THREE.SphereGeometry(.07, 10, 10), mat(0xf48a8a), 0, 2.3, .45);
    const hat = new THREE.Group(); hat.position.set(0, 2.6, 0); hat.rotation.z = -.25; g.add(hat);
    add(hat, new THREE.ConeGeometry(.5, .9, 24), red, 0, .42, 0); add(hat, new THREE.TorusGeometry(.5, .1, 10, 28), wh, 0, 0, 0).rotation.x = Math.PI / 2; add(hat, new THREE.SphereGeometry(.14, 12, 10), wh, 0, .92, 0);
    [1, -1].forEach(s => {
        const p = new THREE.Group(); p.position.set(s * .95, 1.7, 0); add(p, new THREE.CylinderGeometry(.2, .17, .95, 14), red, 0, -.45, 0); add(p, new THREE.SphereGeometry(.18, 12, 10), wh, 0, -.98, 0); p.rotation.z = s * .2; g.add(p); s > 0 ? armR = p : armL = p;
        boots.push(add(g, new THREE.CylinderGeometry(.28, .32, .6, 14), bk, s * .38, .1, .1))
    });
    const sh = add(g, new THREE.CircleGeometry(1.2, 24), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35 }), 0, -.02, 0); sh.rotation.x = -Math.PI / 2;
    /* gift bag */
    bag = new THREE.Group(); const green = mat(BAG_COLOR, .7);
    add(bag, new THREE.SphereGeometry(.6, 24, 18), green, 0, 0, 0).scale.set(1, 1.15, 1);
    add(bag, new THREE.TorusGeometry(.32, .05, 8, 24), gd, 0, .6, 0).rotation.x = Math.PI / 2;
    for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2, p = new THREE.Group(); p.position.set(Math.sin(a) * .3, .64, Math.cos(a) * .3); p.rotation.y = a;
        add(p, new THREE.PlaneGeometry(.5, .5), new THREE.MeshStandardMaterial({ color: BAG_FLAP, side: THREE.DoubleSide, roughness: .7 }), 0, .25, 0); p.rotation.order = "YXZ"; p.rotation.x = -.6; bag.add(p); flaps.push(p)
    }
    bagLight = new THREE.PointLight(0xffc940, 0, 12); bagLight.position.set(0, .9, 0); bag.add(bagLight);
    bag.position.set(-.75, 2.15, -.55); bag.rotation.z = -.5; bag.scale.setScalar(.8); g.add(bag);
    return g
}

/* ---------- sleigh + reindeer ---------- */
function buildDeer(nose) {
    const g = new THREE.Group(), br = mat(0x8d5a2b, .8), dk = mat(0x4a2c14, .8), legs = [];
    add(g, new THREE.SphereGeometry(1, 16, 12), br, 0, .8, 0).scale.set(.3, .3, .55);
    const neck = add(g, new THREE.CylinderGeometry(.11, .16, .5, 10), br, 0, 1.05, .42); neck.rotation.x = .7;
    add(g, new THREE.SphereGeometry(.17, 14, 12), br, 0, 1.28, .62).scale.set(.9, .95, 1.2);
    add(g, new THREE.SphereGeometry(.09, 10, 8), dk, 0, 1.22, .82);
    const nm = nose ? new THREE.MeshStandardMaterial({ color: 0xff1a1a, emissive: 0xff0000, emissiveIntensity: 1.6, roughness: .3 }) : mat(0x222222, .4);
    add(g, new THREE.SphereGeometry(nose ? .07 : .045, 10, 10), nm, 0, 1.24, .9);
    if (nose) { const l = new THREE.PointLight(0xff2020, 1.2, 4); l.position.set(0, 1.24, 1); g.add(l) }
    [-1, 1].forEach(s => {
        const a = new THREE.Group(); a.position.set(s * .08, 1.42, .58); a.rotation.z = -s * .45;
        add(a, new THREE.CylinderGeometry(.015, .025, .42, 6), dk, 0, .2, 0);
        const b1 = add(a, new THREE.CylinderGeometry(.012, .018, .22, 6), dk, s * .06, .3, 0); b1.rotation.z = -s * .8;
        const b2 = add(a, new THREE.CylinderGeometry(.012, .018, .2, 6), dk, -s * .02, .42, .02); b2.rotation.x = .6; g.add(a);
        add(g, new THREE.ConeGeometry(.045, .16, 6), br, s * .16, 1.38, .52).rotation.z = -s * 1.1;
        [[.17, .38], [.17, -.38]].forEach(([x, z]) => {
            const L = new THREE.Group(); L.position.set(s * x, .62, z); add(L, new THREE.CylinderGeometry(.045, .035, .62, 8), br, 0, -.31, 0); add(L, new THREE.CylinderGeometry(.05, .05, .08, 8), dk, 0, -.64, 0); g.add(L); legs.push(L);
        })
    });
    add(g, new THREE.SphereGeometry(.09, 8, 8), mat(0xffffff, .9), 0, .88, -.56);
    add(g, new THREE.TorusGeometry(.2, .03, 6, 14), mat(0xffd700, .3, .8), 0, 1.02, .3).rotation.y = Math.PI / 2;
    g.userData = { legs, ph: Math.random() * 6 }; deer.push(g); return g
}
function buildSleigh() {
    const g = new THREE.Group(), red = mat(0xb71c1c, .45), gd = mat(0xffd700, .3, .85), dk = mat(0x5a2a12, .7);
    const body = new THREE.Group(); g.add(body);
    add(body, new THREE.BoxGeometry(1.5, .22, 2.5), red, 0, .5, 0);
    [-1, 1].forEach(s => {
        add(body, new THREE.BoxGeometry(.12, .55, 2.3), red, s * .74, .78, -.05);
        add(body, new THREE.BoxGeometry(.14, .08, 2.4), gd, s * .74, 1.08, -.05);
        add(body, new THREE.BoxGeometry(.09, .09, 3), gd, s * .6, .12, .1);
        add(body, new THREE.BoxGeometry(.09, .09, .85), gd, s * .6, .3, 1.78).rotation.x = -.65;
        [-.8, .1, .9].forEach(z => add(body, new THREE.BoxGeometry(.07, .4, .07), gd, s * .6, .3, z));
        add(body, new THREE.BoxGeometry(.06, .06, 1.8), gd, s * .55, .82, 2.1)
    });
    add(body, new THREE.BoxGeometry(1.5, .85, .14), red, 0, .95, -1.2);
    add(body, new THREE.BoxGeometry(1.5, .12, .14), gd, 0, 1.4, -1.2);
    add(body, new THREE.BoxGeometry(1.5, .55, .12), red, 0, .88, 1.15).rotation.x = .45;
    add(body, new THREE.BoxGeometry(1.1, .06, .7), dk, 0, .64, -.3);
    [[-.4, .8, -.9, .45, 0xc62828], [.35, .78, -.9, .38, 0x0b6b43], [0, 1.13, -.9, .3, 0xffd700], [.4, .72, .1, .3, 0x1565c0]].forEach(([x, y, z, sz, c]) => {
        const b = add(body, new THREE.BoxGeometry(sz, sz, sz), mat(c, .5), x, y, z); b.rotation.y = x;
        add(body, new THREE.BoxGeometry(sz * 1.02, sz * .14, sz * 1.02), gd, x, y, z).rotation.y = x
    });
    /* reindeer: 2 ranks of 2, harness lines */
    [[-.55, 3.05, 1], [.55, 3.05, 0], [-.55, 4.75, 0], [.55, 4.75, 0]].forEach(([x, z, r], i) => { const d = buildDeer(i == 0 && r); d.position.set(x, 0, z); g.add(d) });
    [-1, 1].forEach(s => add(g, new THREE.BoxGeometry(.03, .03, 4.2), gd, s * .55, 1.0, 2.9));
    g.userData.body = body; return g
}
function init3D() {
    R = new THREE.WebGLRenderer({ canvas: $("#c"), antialias: !mobile, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
    scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x1a0207, .03); cam = new THREE.PerspectiveCamera(50, 1, .1, 100);
    scene.add(new THREE.AmbientLight(0xffd6d6, .75));
    const d = new THREE.DirectionalLight(0xffffff, .9); d.position.set(4, 8, 6); scene.add(d);
    const a = new THREE.PointLight(0xff2a2a, 1.3, 30); a.position.set(-5, 3, 4); scene.add(a); const b = new THREE.PointLight(0xffc940, .9, 30); b.position.set(5, 2, 5); scene.add(b);
    snow = pts(mobile ? 220 : 550, .1, "rgba(255,255,255,", () => [(Math.random() - .5) * 18, Math.random() * 16 - 6, (Math.random() - .5) * 14 - 2]); scene.add(snow);
    sparks = pts(mobile ? 40 : 90, .22, "rgba(255,215,0,", () => [(Math.random() - .5) * 14, (Math.random() - .5) * 8, (Math.random() - .5) * 8 - 1], true); scene.add(sparks);
    for (let i = 0; i < 8; i++) { const o = add(scene, new THREE.SphereGeometry(.2 + Math.random() * .25, 20, 16), mat(i % 2 ? 0xc62828 : 0xffd700, .2, .85), (i < 4 ? -1 : 1) * (3 + Math.random() * 3), Math.random() * 5 - 2.5, -2 - Math.random() * 3); o.userData = { p: Math.random() * 6, y: o.position.y }; orn.push(o) }
    /* santa */
    S = buildSanta(); S.visible = false; scene.add(S);
    sleigh = buildSleigh(); sleigh.visible = false; scene.add(sleigh);
    trail = pts(mobile ? 60 : 120, .32, "rgba(255,225,130,", () => [0, -99, 0], true); trail.frustumCulled = false; trail.material.opacity = .9; scene.add(trail); for (let i = 0; i < trail.geometry.attributes.position.count; i++) trailV.push({ l: 0, v: [0, 0, 0] });
    burst = pts(mobile ? 90 : 180, .24, "rgba(255,225,120,", () => [0, -99, 0], true); burst.userData = { v: [], on: false, t: 0 }; burst.material.opacity = 0; scene.add(burst);
    resize(); addEventListener("resize", resize); cam.position.set(0, 0, 9 * zf()); let last = performance.now();
    (function loop() {
        requestAnimationFrame(loop); const n = performance.now(), dt = Math.min((n - last) / 1000, .05), t = n / 1000; last = n;
        const sp = snow.geometry.attributes.position; for (let i = 0; i < sp.count; i++) { let y = sp.getY(i) - dt * (.6 + (i % 5) * .18); if (y < -6) y = 10; sp.setY(i, y); sp.setX(i, sp.getX(i) + Math.sin(t + i) * dt * .12) } sp.needsUpdate = true;
        sparks.material.opacity = .6 + Math.sin(t * 3) * .3; orn.forEach(o => o.position.y = o.userData.y + Math.sin(t + o.userData.p) * .3);
        if (sleigh.visible) {
            const bd = sleigh.userData.body, hv = sleighHover;
            deer.forEach(d => { const k = flying ? 1 : .25, w = Math.sin(t * (flying ? 9 : 4) + d.userData.ph) * .5 * k; d.userData.legs.forEach((L, j) => L.rotation.x = j % 2 ? -w : w); d.position.y = Math.sin(t * (flying ? 9 : 3) + d.userData.ph) * .04 });
            if (hv) { sleigh.position.y += Math.sin(t * 2) * .004 * hv; bd.rotation.z = Math.sin(t * 1.6) * .03 }
            const tp = trail.geometry.attributes.position, wp = new THREE.Vector3();
            if (flying) { for (let k = 0; k < 2; k++) { const i = trailI++ % tp.count; bd.localToWorld(wp.set((Math.random() - .5) * 1.2, .2 + Math.random() * .4, -1.4 - Math.random() * .3)); tp.setXYZ(i, wp.x, wp.y, wp.z); trailV[i] = { l: 1, v: [(Math.random() - .5) * .6, -.2 - Math.random() * .5, (Math.random() - .5) * .6] } } }
            for (let i = 0; i < tp.count; i++) { const q = trailV[i]; if (q.l > 0) { q.l -= dt * .7; tp.setXYZ(i, tp.getX(i) + q.v[0] * dt, tp.getY(i) + q.v[1] * dt, tp.getZ(i) + q.v[2] * dt); if (q.l <= 0) tp.setY(i, -99) } }
            tp.needsUpdate = true
        }
        if (walkAmp > 0) S.userData.walkT = t;
        if (idle) S.position.y = S.userData.by + Math.sin(t * 2) * .05;
        if (waving) { armR.rotation.z = 2.5 + Math.sin(t * 9) * .3; S.rotation.z = Math.sin(t * 2) * .03 }
        const b = burst.userData; if (b.on) { b.t += dt; const p = burst.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = b.v[i]; v[1] -= dt * 1.6; p.setXYZ(i, p.getX(i) + v[0] * dt, p.getY(i) + v[1] * dt, p.getZ(i) + v[2] * dt) } p.needsUpdate = true; burst.material.opacity = Math.max(0, 1 - b.t / 4.5); if (b.t > 4.5) b.on = false }
        cam.lookAt(look.x, look.y, look.z); R.render(scene, cam)
    })()
}
function resize() { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix() }
function camTo(x, y, z, lx, ly, lz, d, e = "power2.inOut") { gsap.to(cam.position, { x, y, z: z * zf(), duration: d, ease: e }); gsap.to(look, { x: lx, y: ly, z: lz, duration: d, ease: e }) }
function startBurst(x, y, z) { const p = burst.geometry.attributes.position, v = []; for (let i = 0; i < p.count; i++) { p.setXYZ(i, x, y, z); const a = Math.random() * 6.28, s = 1 + Math.random() * 3.2; v.push([Math.cos(a) * s * .8, 2 + Math.random() * 3.5, Math.sin(a) * s * .5]) } burst.userData = { v, on: true, t: 0 }; burst.material.opacity = 1 }

/* ---------- UI helpers ---------- */
gsap.set(".panel", { autoAlpha: 0 });
const show = (s, d = 0) => gsap.fromTo(s, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .9, delay: d, ease: "power3.out" });
const hide = s => gsap.to(s, { autoAlpha: 0, duration: .6 });
function confetti(n = 90) { const c = ["#FFD700", "#C62828", "#fff", "#0B6B43", "#ff6b6b"]; for (let i = 0; i < n; i++) { const e = document.createElement("i"); e.className = "cf"; const s = 6 + Math.random() * 8; e.style.cssText = `left:${Math.random() * 100}vw;width:${s}px;height:${s * 1.5}px;background:${c[i % 5]};border-radius:${i % 3 ? "2px" : "50%"};--dx:${(Math.random() - .5) * 200}px;animation-duration:${2.5 + Math.random() * 2.5}s;animation-delay:${Math.random() * .8}s`; document.body.appendChild(e); setTimeout(() => e.remove(), 6500) } }

/* ---------- flow ---------- */
function goForm() { if (GL) camTo(0, 0, 9, 0, 0, 0, 0); show("#form", .2) }
function goLogo() {
    hide("#form"); $("#wname").textContent = user.name;
    if (GL) camTo(0, .4, 9, 0, 0, 0, 2);
    show("#welcome", .4); setTimeout(() => { hide("#welcome"); goSanta() }, 6200)
}
function goSanta() {
    $("#cname").textContent = user.name;
    if (!GL) { show("#santaText", .5); return }
    /* Santa rides in the sleigh, the sleigh lands, Santa steps out and WALKS to his spot, sleigh flies away */
    const mx = x => cam.aspect < .8 ? x * .35 + 2.3 : x;
    const V = (x, y, z) => new THREE.Vector3(mx(x), y, z), land = V(-3.6, -1.5, -2.4);
    const curve = new THREE.CatmullRomCurve3([V(17, 9, -28), V(10, 7, -18), V(3.5, 4.4, -10), V(-.8, 1.4, -5.6), land], false, "catmullrom", .5);
    const exit = new THREE.CatmullRomCurve3([land.clone(), V(-5.6, -.2, -3.4), V(-9, 4.5, -7), V(-17, 11, -15)], false, "catmullrom", .5);
    const bd = sleigh.userData.body, P = new THREE.Vector3(), T = new THREE.Vector3(); let roll = 0, lastYaw = null;
    sleigh.rotation.order = "YXZ"; sleigh.scale.setScalar(.8); sleigh.visible = true; sleigh.add(S);
    S.visible = true; S.scale.setScalar(.45); S.position.set(0, .5, -.3); S.rotation.set(0, 0, 0); S.userData.by = -1.6;
    const follow = (c, u, pw = 1) => {
        c.getPointAt(u, P); sleigh.position.copy(P); c.getTangentAt(u, T);
        const yaw = Math.atan2(T.x, T.z), pitch = -Math.asin(THREE.MathUtils.clamp(T.y, -1, 1));
        let dy = lastYaw === null ? 0 : yaw - lastYaw; lastYaw = yaw;
        roll += (THREE.MathUtils.clamp(-dy * 14, -.4, .4) - roll) * .12;
        sleigh.rotation.set(pitch * .8 * pw, yaw, 0); bd.rotation.z = roll
    };
    camTo(0, .7, 9, 0, .5, 0, 3.4);
    flying = true; sleighHover = 0;
    const a = { u: 0 }, tl = gsap.timeline();
    tl.to(a, { u: 1, duration: 4.6, ease: "power2.out", onUpdate: () => follow(curve, a.u) }, 0);
    /* settle: level out and turn side-on so Santa can step out towards the viewer */
    tl.to(sleigh.rotation, { x: 0, y: Math.atan2(...(() => { exit.getTangentAt(0, T); return [T.x, T.z] })()), duration: 1.2, ease: "sine.inOut", onUpdate: () => { bd.rotation.z *= .9 } }, 3.7);
    tl.add(() => { flying = false; sleighHover = .3 }, 4.7);
    tl.add(() => {
        scene.attach(S); const seat = S.position.clone(), to = new THREE.Vector3(0, -1.6, 0);
        const walk = new THREE.CatmullRomCurve3([seat, new THREE.Vector3(seat.x + .5, -1.45, seat.z + 1.3), new THREE.Vector3(seat.x * .45, -1.6, .9), to], false, "catmullrom", .5);
        const w = { u: 0 }, d = new THREE.Vector3(); let yaw = S.rotation.y;
        gsap.to(S.scale, { x: 1, y: 1, z: 1, duration: 1.6, ease: "power2.out" });
        gsap.to(S.rotation, { x: 0, z: 0, duration: .8, ease: "power2.out" });
        gsap.to(w, {
            u: 1, duration: 4.2, ease: "sine.inOut",
            onUpdate: () => {
                const u = w.u, amp = Math.min(1, u * 6, (1 - u) * 5), ph = u * 34;
                walk.getPointAt(u, S.position); walk.getTangentAt(u, d);
                const face = u > .8 ? 0 : Math.atan2(d.x, d.z); yaw += (face - yaw) * .09; S.rotation.y = yaw;
                S.position.y += Math.abs(Math.sin(ph)) * .09 * amp; S.rotation.z = Math.sin(ph) * .035 * amp;
                boots.forEach((b, k) => { const q = ph + k * Math.PI; b.position.z = .1 + Math.sin(q) * .3 * amp; b.position.y = .1 + Math.max(0, Math.cos(q)) * .14 * amp });
            },
            onComplete: () => { S.position.copy(to); S.rotation.set(0, 0, 0); boots.forEach(b => { b.position.z = .1; b.position.y = .1 }); idle = true; show("#santaText") }
        });
        /* sleigh lifts off once Santa has walked clear */
        gsap.delayedCall(1.8, () => {
            sleighHover = 0; flying = true; lastYaw = null; const b = { u: 0 };
            gsap.to(b, { u: 1, duration: 4, ease: "power2.in", onUpdate: () => follow(exit, b.u, Math.min(1, b.u * 6)), onComplete: () => { flying = false; sleigh.visible = false } })
        });
    }, 5.0);
}
function openBag() {
    hide("#santaText");
    if (!GL) { showCoupon(); return }
    const tl = gsap.timeline();
    tl.to(S.position, { z: 1.2, duration: 1.2, ease: "power2.inOut" }, 0); camTo(0, .5, 9, 0, -.2, 1.5, 1.6);
    const w = new THREE.Vector3(); bag.getWorldPosition(w); scene.attach(bag);
    tl.to(bag.rotation, { z: 0, duration: 1.4, ease: "power2.inOut" }, .4).to(bag.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 1.4 }, .4)
        .to(bag.position, { x: 0, z: 3.2, duration: 1.5, ease: "power2.inOut" }, .4).to(bag.position, { keyframes: [{ y: 2.4, duration: .7 }, { y: -1.2, duration: .8 }], ease: "sine.inOut" }, .4);
    tl.add(() => { flaps.forEach(f => gsap.to(f.rotation, { x: 1.4, duration: 1.1, ease: "back.out(2)" })); gsap.to(bagLight, { intensity: 9, duration: 1.2 }); startBurst(0, -.3, 3.2) }, 2.3);
    tl.add(showCoupon, 3.8)
}
function showCoupon() {
    if (GL) camTo(0, .7, 10, 0, .4, 0, 1.5);
    show("#couponScene"); gsap.fromTo("#cwrap", { rotationY: -80, scale: .7 }, { rotationY: 0, scale: 1, duration: 1.2, ease: "back.out(1.5)" }); confetti()
}
$("#cwrap").addEventListener("pointermove", e => { const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; $("#cv").style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 14}deg)` });
$("#cwrap").addEventListener("pointerleave", () => $("#cv").style.transform = "");
/* ---------- coupon download (single handler) ---------- */
const COUPON_BG = "#5a0a12"; /* deep red behind the coupon in the saved PNG */
function loadH2C() {
    if (window.html2canvas) return Promise.resolve();
    return new Promise((ok, no) => {
        const sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js";
        sc.onload = ok; sc.onerror = () => no(new Error("Could not load the image library. Check your internet connection.")); document.head.appendChild(sc)
    })
}
function saveBlob(b) {
    const file = new File([b], "chicken-tarka-christmas-coupon.png", { type: "image/png" });
    if (mobile && navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: "Chicken Tarka Christmas Coupon" }).catch(() => { });
    const u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = file.name; a.style.display = "none";
    document.body.appendChild(a); a.click(); a.remove();
    /* iOS Safari ignores the download attribute - open the image so it can be long-pressed and saved */
    if (/iP(hone|ad|od)/.test(navigator.userAgent)) window.open(u, "_blank");
    setTimeout(() => URL.revokeObjectURL(u), 30000)
}
$("#dl").onclick = async () => {
    const btn = $("#dl"), label = btn.textContent; $("#cv").style.transform = "";
    btn.disabled = true; btn.textContent = "Preparing…";
    try {
        await loadH2C();
        if (document.fonts) await document.fonts.ready;
        const c = await html2canvas($("#cv"), {
            scale: mobile ? 2 : 3, backgroundColor: COUPON_BG, useCORS: true, logging: false,
            onclone: d => { /* drop the 3D tilt / reveal transforms of the page so the PNG is flat and complete */
                let e = d.getElementById("cv"); while (e && e !== d.body) { e.style.transform = "none"; e.style.opacity = "1"; e.style.visibility = "visible"; e = e.parentElement }
            }
        });
        const b = await new Promise((ok, no) => c.toBlob(x => x ? ok(x) : no(new Error("Image could not be created")), "image/png"));
        await saveBlob(b)
    } catch (err) { console.error(err); alert("Download failed: " + (err && err.message || err)) }
    finally { btn.disabled = false; btn.textContent = label }
};
$("#claim").onclick = () => {
    hide("#couponScene"); $("#tname").textContent = user.name; show("#thanks", .5); confetti(140);
    if (GL) { idle = false; waving = true; camTo(0, .5, 9.5, 0, .2, 0, 1.5) }
};
$("#again").onclick = () => location.reload();
$("#openBtn").onclick = openBag;

/* ---------- form ---------- */
$("#f").addEventListener("submit", e => {
    e.preventDefault();
    const n = $("#name").value.trim(), p = $("#phone").value.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
    const okN = /^[A-Za-z\u0980-\u09FF][A-Za-z\u0980-\u09FF .'-]{1,}$/.test(n), okP = /^[6-9]\d{9}$/.test(p);
    $("#fn").classList.toggle("bad", !okN); $("#fp").classList.toggle("bad", !okP);
    if (!okN || !okP) return;
    user = { name: n, phone: p }; try { localStorage.setItem("cxUser", JSON.stringify(user)) } catch (e) { }
    goLogo()
});

/* ---------- start ---------- */
try { init3D() } catch (e) { GL = false; $("#nogl").style.display = "block"; console.warn(e) }
const ready = () => { gsap.to("#loader", { autoAlpha: 0, duration: .8 }); goForm() };
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(ready, 600));
