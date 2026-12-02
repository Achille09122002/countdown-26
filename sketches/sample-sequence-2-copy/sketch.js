import { createEngine } from "countdown-engine";

const { renderer, input, math, run, finish } = createEngine();
const { ctx, canvas } = renderer;
const avion = new Image();
avion.src = "assets/AVION.svg";

run(update);
const avions = [];
for (let i = 0; i < 8; i++) {
  avions.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    angle: Math.random() * Math.PI * 2,
    vitesse: 200 + Math.random() * 300,
    trainee: [],
    fume: false,
    morceau: null,
    cible: 0,
  });
}
const morceaux = [
  [
    { x: -0.35, y: -0.15 },
    { x: -0.3, y: -0.33 },
    { x: -0.18, y: -0.45 },
    { x: 0, y: -0.5 },
    { x: 0.18, y: -0.45 },
    { x: 0.3, y: -0.33 },
    { x: 0.35, y: -0.15 },
    { x: 0.3, y: 0.02 },
  ],
  [
    { x: 0.3, y: 0.02 },
    { x: -0.35, y: 0.5 },
  ],
  [
    { x: -0.35, y: 0.5 },
    { x: 0.38, y: 0.5 },
  ],
];
let morceauSuivant = 0;

function versEcran(p) {
  const taille = canvas.height * 0.6;
  return {
    x: canvas.width / 2 + p.x * taille,
    y: canvas.height / 2 + p.y * taille,
  };
}

function update(dt) {
  const degrade = ctx.createLinearGradient(0, 0, 0, canvas.height);
  degrade.addColorStop(0, "#1E90FF");
  degrade.addColorStop(1, "#B0E2FF");
  ctx.fillStyle = degrade;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const hauteur = canvas.height * 0.1;
  const largeur = hauteur * (avion.naturalWidth / avion.naturalHeight);
  if (input.isDown() && morceauSuivant < morceaux.length) {
    for (const a of avions) {
      if (
        a.morceau === null &&
        math.dist(input.getX(), input.getY(), a.x, a.y) < hauteur
      ) {
        a.morceau = morceaux[morceauSuivant];
        a.cible = 0;
        morceauSuivant++;
        break;
      }
    }
  }
  for (const a of avions) {
    if (a.morceau !== null) {
      const c = versEcran(a.morceau[a.cible]);
      a.angle = Math.atan2(c.y - a.y, c.x - a.x);

      if (math.dist(a.x, a.y, c.x, c.y) < a.vitesse * dt) {
        a.fume = true;
        a.cible++;
        if (a.cible >= a.morceau.length) {
          a.morceau = null;
          a.fume = false;
        }
      }
    }
    a.x += Math.cos(a.angle) * a.vitesse * dt;
    a.y += Math.sin(a.angle) * a.vitesse * dt;
    if (a.fume) {
      a.trainee.push({
        x: a.x,
        y: a.y,
        age: 0,
        grosseur: 0.6 + Math.random() * 0.8,
        dx: Math.random() - 0.5,
        dy: Math.random() - 0.5,
      });
    }

    ctx.fillStyle = "white";
    for (const p of a.trainee) {
      p.age += dt;
      const rayon =
        hauteur * p.grosseur * math.mapClamped(p.age, 0, 3, 0.03, 0.18);
      ctx.globalAlpha = math.mapClamped(p.age, 0, 3, 0.6, 0.2);
      ctx.beginPath();
      ctx.arc(p.x + p.dx * rayon, p.y + p.dy * rayon, rayon, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle + math.toRadian(163));
    ctx.drawImage(avion, -largeur / 2, -hauteur / 2, largeur, hauteur);
    ctx.restore();
    if (a.x < -largeur) a.x = canvas.width + largeur;
    if (a.x > canvas.width + largeur) a.x = -largeur;
    if (a.y < -largeur) a.y = canvas.height + largeur;
    if (a.y > canvas.height + largeur) a.y = -largeur;
  }
}
