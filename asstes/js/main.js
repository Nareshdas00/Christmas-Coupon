
const $ = s => document.querySelector(s), mobile = innerWidth < 768;
let user = { name: "Friend", phone: "" };
try { const u = JSON.parse(localStorage.getItem("cxUser")); if (u && u.name) { user = u; $("#name").value = u.name; $("#phone").value = u.phone } } catch (e) { }
let GL = true, R, scene, cam, S, bag, flaps = [], bagLight, burst, snow, sparks, orn = [], armR, armL;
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
        add(g, new THREE.CylinderGeometry(.28, .32, .6, 14), bk, s * .38, .1, .1)
    });
    const sh = add(g, new THREE.CircleGeometry(1.2, 24), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35 }), 0, -.02, 0); sh.rotation.x = -Math.PI / 2;
    /* gift bag */
    bag = new THREE.Group(); const green = mat(0x0b6b43, .7);
    add(bag, new THREE.SphereGeometry(.6, 24, 18), green, 0, 0, 0).scale.set(1, 1.15, 1);
    add(bag, new THREE.TorusGeometry(.32, .05, 8, 24), gd, 0, .6, 0).rotation.x = Math.PI / 2;
    for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2, p = new THREE.Group(); p.position.set(Math.sin(a) * .3, .64, Math.cos(a) * .3); p.rotation.y = a;
        add(p, new THREE.PlaneGeometry(.5, .5), new THREE.MeshStandardMaterial({ color: 0x0f8a58, side: THREE.DoubleSide, roughness: .7 }), 0, .25, 0); p.rotation.order = "YXZ"; p.rotation.x = -.6; bag.add(p); flaps.push(p)
    }
    bagLight = new THREE.PointLight(0xffc940, 0, 12); bagLight.position.set(0, .9, 0); bag.add(bagLight);
    bag.position.set(-.75, 2.15, -.55); bag.rotation.z = -.5; bag.scale.setScalar(.8); g.add(bag);
    return g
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
    burst = pts(mobile ? 90 : 180, .24, "rgba(255,225,120,", () => [0, -99, 0], true); burst.userData = { v: [], on: false, t: 0 }; burst.material.opacity = 0; scene.add(burst);
    resize(); addEventListener("resize", resize); cam.position.set(0, 0, 9 * zf()); let last = performance.now();
    (function loop() {
        requestAnimationFrame(loop); const n = performance.now(), dt = Math.min((n - last) / 1000, .05), t = n / 1000; last = n;
        const sp = snow.geometry.attributes.position; for (let i = 0; i < sp.count; i++) { let y = sp.getY(i) - dt * (.6 + (i % 5) * .18); if (y < -6) y = 10; sp.setY(i, y); sp.setX(i, sp.getX(i) + Math.sin(t + i) * dt * .12) } sp.needsUpdate = true;
        sparks.material.opacity = .6 + Math.sin(t * 3) * .3; orn.forEach(o => o.position.y = o.userData.y + Math.sin(t + o.userData.p) * .3);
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
    S.visible = true; S.userData.by = -1.6; S.position.set(8, 4, -14); S.rotation.y = -1;
    gsap.to(S.position, { x: 0, z: 0, duration: 3.2, ease: "power2.out" }); gsap.to(S.position, { keyframes: [{ y: 2.6, duration: 1.4 }, { y: -1.6, duration: 1.8 }], ease: "sine.inOut" });
    gsap.to(S.rotation, { y: 0, duration: 3.2, ease: "power2.out" }); camTo(0, .7, 9, 0, .4, 0, 3.4);
    setTimeout(() => { idle = true; show("#santaText") }, 3000)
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
$("#dl").onclick = () => {
    $("#cv").style.transform = "";
    if (!window.html2canvas) { alert("Download needs an internet connection. Please reload the page."); return }
    html2canvas($("#cv"), { scale: 2, backgroundColor: null }).then(c => c.toBlob(b => {
        const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "chicken-tarka-christmas-coupon.png";
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, "image/png")).catch(err => { console.error(err); alert("Download failed: " + err.message) });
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
