// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The lid lifts, paper folds back and each shoe takes its turn
  const lid = document.querySelector(".lid"), shoes = [...document.querySelectorAll(".rise3 img")], paper = [...document.querySelectorAll(".paper i")], show = document.querySelector(".boxed"), tint = ["#d3202f", "#d3202f", "#20120f", "#a6cf1b"];
  const go = [[0.2, 0.32, 0.44, 0.5], [0.48, 0.56, 0.68, 0.74], [0.72, 0.8, 2, 3]];
  function scene(p) {
    const o = part(p, 0.05, 0.2); lid.style.transform = `translate(${o * 34}%, ${-o * 190}%) rotate(${o * 34}deg)`; lid.style.opacity = 1 - part(p, 0.16, 0.24);
    paper.forEach((x, i) => { const f = part(p, 0.12 + i * 0.02, 0.26 + i * 0.02); x.style.transform = `rotate(${(i - 1) * (8 + f * 30)}deg) translateY(${20 - f * 34}%)`; });
    let n = 0; shoes.forEach((s, i) => { const [a, b, c, e] = go[i], u = 1 - (1 - part(p, a, b)) ** 3, q = part(p, c, e), h = u - q; if (p > a + 0.03) n = i + 1; s.style.transform = `translateY(${(1 - h) * 85}%) rotate(${(1 - h) * 26 - 4}deg)`; s.style.opacity = Math.min(1, h * 4); });
    show.style.setProperty("--box", tint[n]); $("lab").textContent = `No. ${Math.max(1, n)}`;
  }
  const AT = [0, 0.24, 0.5, 0.74]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
