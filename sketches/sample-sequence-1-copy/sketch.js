import { createEngine } from "countdown-engine";

const { renderer, input, math, run, finish } = createEngine();
const { ctx, canvas } = renderer;
run(update);
const gouttes = [];
const eclair1 = new Image();
eclair1.src = "assets/eclair-1-bas.svg";
const eclair2 = new Image();
eclair2.src = "assets/eclair-2-milieu.svg";
const eclair3 = new Image();
eclair3.src = "assets/eclair-3-bas.svg";
const eclair4 = new Image();
eclair4.src = "assets/eclair-4-milieu.svg";
const imagesEclairs = [eclair1, eclair2, eclair3, eclair4];

let eclair = null;
let prochainEclair = 2;

for (let i = 0; i < 200; i++) {
  gouttes.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vitesse: 600 + Math.random() * 1000,
    longueur: 40 + Math.random() * 40,
  });
}

function update(dt) {
  const degrade = ctx.createLinearGradient(0, 0, 0, canvas.height);
  degrade.addColorStop(0, "#2C3E50");
  degrade.addColorStop(1, "#7F8C8D");
  ctx.fillStyle = degrade;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  prochainEclair -= dt;
  if (prochainEclair <= 0) {
	eclair = {
		image = imagesEclairs[Math.floor(Math.random() * imagesEclairs.length)]
  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 2;
  for (const g of gouttes) {
    g.y += g.vitesse * dt;
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(g.x, g.y + g.longueur);
    ctx.stroke();

    if (g.y > canvas.height) {
      g.y = -g.longueur;
      g.x = Math.random() * canvas.width;
    }
  }
}
