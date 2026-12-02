import { createEngine } from "countdown-engine";

const { renderer, input, math, run, finish } = createEngine();
const { ctx, canvas } = renderer;
const points = [
  { x: 1000, y: 200 },
  { x: 1700, y: 500 },
  { x: 1200, y: 800 },
  { x: 1700, y: 1000 },
  { x: 1000, y: 1400 },
];
const rayon = 30;

let nbLignes = 0;
let enTrain = false;
run(draw);

function setup() {
  console.log("hello");

  let gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
  gradient.addColorStop(0, "midnightblue");
  gradient.addColorStop(0.1, "midnightblue");
  gradient.addColorStop(0.8, "black");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(1000, 200, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1700, 500, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1200, 800, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1700, 1000, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1000, 1400, 30, 0, Math.PI * 2);
  ctx.fill();
}

function draw() {
  setup();
  const mx = input.getX();
  const my = input.getY();
  if (nbLignes < points.length - 1) {
    const depart = points[nbLignes];
    const arrivee = points[nbLignes + 1];

    if (input.isDown() && Math.hypot(mx - depart.x, my - depart.y) < rayon) {
      enTrain = true;
    }

    if (input.isUp() && enTrain) {
      if (Math.hypot(mx - arrivee.x, my - arrivee.y) < rayon) {
        nbLignes++;
      }
      enTrain = false;
    }
  }
  ctx.strokeStyle = "white";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  for (let i = 0; i < nbLignes; i++) {
    ctx.beginPath();
    ctx.moveTo(points[i].x, points[i].y);
    ctx.lineTo(points[i + 1].x, points[i + 1].y);
    ctx.stroke();
  }
  if (enTrain) {
    const depart = points[nbLignes];
    ctx.beginPath();
    ctx.moveTo(depart.x, depart.y);
    ctx.lineTo(mx, my);
    ctx.stroke();
  }
}
