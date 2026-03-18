


const canvas = document.getElementById('jogo');
const ctx = canvas.getContext('2d');

let lastPenaltyTime = -1; 


let score = 0;
let startTime = Date.now();
let elapsedSeconds = 0;
let timerInterval;


function updateScore(points) {
  score += points;
  if (score < 0) score = 0;
}

function drawScore() {
  ctx.font = "28px Arial";
  ctx.fillStyle = "white";
  ctx.textAlign = "left";
  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = 4;

  ctx.fillText(`⏱ Tempo: ${formatTime(elapsedSeconds)}`, 30, 40);

  ctx.textAlign = "right";
  ctx.fillText(`⭐ Pontuação: ${score}`, canvas.width - 30, 40);

  ctx.shadowBlur = 0;
}


function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}


function startTimer() {
  clearInterval(timerInterval);
  startTime = Date.now();
  lastPenaltyTime = -1;
  timerInterval = setInterval(() => {
    elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);

    if (elapsedSeconds > 0 && elapsedSeconds % 10 === 0 && elapsedSeconds !== lastPenaltyTime) {
      updateScore(-2);
      lastPenaltyTime = elapsedSeconds;
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}


function checkWinCondition() {
  const mounts = CardSnaps.filter(s => s.type === "mount");
  if (mounts.every(m => m.cards.length === 13)) {
    updateScore(700);
    stopTimer();
    alert(`🎉 Parabéns! Você venceu!\nPontuação final: ${score}\nTempo: ${formatTime(elapsedSeconds)}`);
  }
}

const suitsImg = {
  diamonds: new Image(),
  spades: new Image(),
  hearts: new Image(),
  clubs: new Image()
};
suitsImg.diamonds.src = "diamonds.png";
suitsImg.spades.src = "spades.png";
suitsImg.hearts.src = "hearts.png";
suitsImg.clubs.src = "clubs.png";


function roundRect(ctx, x, y, w, h, r) {
  if (w < 2 * r) r = w / 2;
  if (h < 2 * r) r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}


class CardSnap {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type; 
    this.cards = [];
  }
}

class Card {
  constructor(number, suit) {
    this.number = number;
    this.suit = suit;
    this.flipped = false;
    this.snap = mainSetClosed(); 
    this.movingX = 0;
    this.movingY = 0;
    this.mouseX = 0;
    this.mouseY = 0;
  }

  drawCard(x, y, isMoving = false) {

    if (!isMoving && movingCards.includes(this)) return;

 
    ctx.strokeStyle = "black";
    ctx.fillStyle = "white";
    roundRect(ctx, x, y, CARD_W, CARD_H, 12);
    ctx.stroke();
    ctx.fill();

    if (this.flipped) {
      const suitImg = suitsImg[this.suit];
      const color = (this.suit === "hearts" || this.suit === "diamonds") ? "red" : "black";
      ctx.fillStyle = color;
      ctx.font = "25px Arial";
      ctx.textBaseline = "top";
      ctx.fillText(this.number, x + 30, y + 6);
      if (suitImg.complete) {
        ctx.drawImage(suitImg, x + 45, y + 6, 20, 24);
      } else {
        ctx.fillText(this.suit[0].toUpperCase(), x + 45, y + 6);
      }
    } else {
      ctx.fillStyle = "#063b70ff"; 
      roundRect(ctx, x + 5, y + 5, CARD_W - 10, CARD_H - 10, 10);
      ctx.fill();
    }
  }

  moveSnap(newSnap) {
    const oldSnap = this.snap;
    const idx = oldSnap.cards.indexOf(this);
    if (idx >= 0) oldSnap.cards.splice(idx, 1);
    this.snap = newSnap;
    newSnap.cards.push(this);

    if (oldSnap.type === "tower" && oldSnap.cards.length) {
  const top = oldSnap.cards[oldSnap.cards.length - 1];
  if (!top.flipped) {
    top.flipped = true;
    updateScore(5); 
  }
}

if (newSnap.type === "mount") {
  updateScore(10); 
  checkWinCondition();
}

    if (oldSnap.type === "tower" && oldSnap.cards.length) {
      const top = oldSnap.cards[oldSnap.cards.length - 1];
      top.flipped = true;
    }

    if (newSnap.type === "mainSetClosed") {
      this.flipped = false;
    } else {
      this.flipped = true;
    }
  }

  

  canMoveToSnap(snap) {
    const top = snap.cards.length ? snap.cards[snap.cards.length - 1] : null;

    if (!top) {
      if (snap.type === "mount") {
        return this.number === "A";
      }
      if (snap.type === "tower") {
        return this.number ==="K";
      }
      return false;
    }


    if (snap.type === "tower") {

      const thisIdx = numbers.indexOf(this.number);
      const topIdx = numbers.indexOf(top.number);
      if (thisIdx === topIdx - 1 && stackableSuit(this.suit, top.suit)) {
        return true;
      }
    } else if (snap.type === "mount") {
      const thisIdx = numbers.indexOf(this.number);
      const topIdx = numbers.indexOf(top.number);
      if (this.suit === top.suit && thisIdx === topIdx + 1) {
        return true;
      }
    } else if (snap.type === "mainSetOpened") {
      return false;
    }

    return false;
  }
}

const CARD_W = 180;
const CARD_H = 260;

let initialCards = [];
let movingCards = [];

const suits = ["diamonds", "spades", "hearts", "clubs"];
const numbers = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const towerN = [1,2,3,4,5,6,7];

const CardSnaps = [
  new CardSnap(1700, 80, "mainSetClosed"),
  new CardSnap(1500, 80, "mainSetOpened"),

  new CardSnap(100, 80, "mount"),
  new CardSnap(300, 80, "mount"),
  new CardSnap(500, 80, "mount"),
  new CardSnap(700, 80, "mount"),

  new CardSnap(100, 400, "tower"),
  new CardSnap(350, 400, "tower"),
  new CardSnap(600, 400, "tower"),
  new CardSnap(850, 400, "tower"),
  new CardSnap(1100, 400, "tower"),
  new CardSnap(1350, 400, "tower"),
  new CardSnap(1600, 400, "tower"),
];


function generateCardSet() {
  initialCards = [];
  suits.forEach(s => {
    numbers.forEach(n => {
      initialCards.push(new Card(n, s));
    });
  });
}

function shuffleSet() {
  for (let i = initialCards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [initialCards[i], initialCards[j]] = [initialCards[j], initialCards[i]];
  }
}

function distributeInitialSetup() {

  CardSnaps.forEach(s => s.cards = []);


  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < towerN[i]; j++) {
      const index = Math.floor(Math.random() * initialCards.length);
      const card = initialCards.splice(index, 1)[0];
      const snap = CardSnaps[i + 6]; 
      snap.cards.push(card);
      card.snap = snap;
      if (j === towerN[i] - 1) {
        card.flipped = true;
      } else {
        card.flipped = false;
      }
    }
  }


  mainSetClosed().cards = initialCards;
}


function mainSetOpened() {
  return CardSnaps.find(s => s.type === "mainSetOpened");
}
function mainSetClosed() {
  return CardSnaps.find(s => s.type === "mainSetClosed");
}

function allCards() {
  return CardSnaps.map(s => s.cards).flat();
}

function stackableSuit(suitA, suitB) {
  const red = ["hearts", "diamonds"];
  const black = ["spades", "clubs"];
  return (red.includes(suitA) && black.includes(suitB)) || (black.includes(suitA) && red.includes(suitB));
}


function getXY(e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  return [x, y];
}


function detectClickedCard(x, y) {
  movingCards = [];


  for (const snap of CardSnaps.filter(s => s.type === "tower" || s.type === "mount")) {
    const baseX = snap.x;
    const baseY = snap.y;
    if (x < baseX || x > baseX + CARD_W) continue;


    for (let i = snap.cards.length - 1; i >= 0; i--) {
      const c = snap.cards[i];
      const cardY = baseY + i * 20;
      if (y >= cardY && y <= cardY + CARD_H) {
        if (!c.flipped) return; 

        const flipped = snap.cards.slice(i).filter(cc => cc.flipped);
        if (flipped.length === 0) return;

        movingCards = flipped.map(cc => {

          cc.movingX = cc.snap.x;
          cc.movingY = cc.snap.y + snap.cards.indexOf(cc) * 20;
          return cc;
        });


        return;
      }
    }
  }


  const mOpened = mainSetOpened();
  if (mOpened.cards.length) {
    const top = mOpened.cards[mOpened.cards.length - 1];
    if (x >= mOpened.x && x <= mOpened.x + CARD_W &&
        y >= mOpened.y && y <= mOpened.y + CARD_H) {
      top.movingX = mOpened.x;
      top.movingY = mOpened.y;
      movingCards = [top];
      return;
    }
  }


  const mClosed = mainSetClosed();
  if (x >= mClosed.x && x <= mClosed.x + CARD_W &&
      y >= mClosed.y && y <= mClosed.y + CARD_H) {
    const cards = mClosed.cards;
    if (!cards.length) {

      const opened = [...mainSetOpened().cards];
      opened.reverse().forEach(c => c.moveSnap(mainSetClosed()));
      return;
    }
    const card = cards.pop();
    card.moveSnap(mainSetOpened());
 
    return;
  }
}


function detectSnappedArea(movingCard, x, y) {
  if (!movingCard) return;


  for (const snap of CardSnaps) {

    let boxH = CARD_H;
    if (snap.type === "tower") {
      boxH += Math.max(0, (snap.cards.length - 1) * 20);
    }

    if (x >= snap.x && x <= snap.x + CARD_W && y >= snap.y && y <= snap.y + boxH) {

      if (movingCard.canMoveToSnap(snap)) {

        movingCards.forEach(c => c.moveSnap(snap));
        return;
      }
    }
  }


  movingCards.forEach(c => {
    c.movingX = c.snap.x;
    c.movingY = c.snap.y;
  });
}


function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawSnaps();
  drawMovingCards();
  drawScore();
  requestAnimationFrame(draw);
}

function drawSnaps() {
  for (const s of CardSnaps) {

    ctx.strokeStyle = "black";
    roundRect(ctx, s.x, s.y, CARD_W, CARD_H, 12);
    ctx.stroke();

    switch (s.type) {
      case "mount":
      case "mainSetClosed":
      case "mainSetOpened":

        s.cards.forEach((c, i) => c.drawCard(s.x, s.y));
        break;
      case "tower":

        s.cards.forEach((c, i) => c.drawCard(s.x, s.y + i * 20));
        break;
    }
  }
}

function drawMovingCards() {
  if (movingCards.length) {
    movingCards.forEach((c, i) => {

      c.drawCard(c.movingX, c.movingY + i * 20, true);
    });
  }
}

document.addEventListener("mousedown", e => {
  const [x, y] = getXY(e);
  detectClickedCard(x, y);


  if (movingCards.length) {

    movingCards.forEach((c, idx) => {
      if (!c.movingY && c.snap) c.movingY = c.snap.y + (c.snap.type === "tower" ? c.snap.cards.indexOf(c) * 20 : 0);
      if (!c.movingX && c.snap) c.movingX = c.snap.x;
    });

    movingCards.forEach((c, idx) => {
      c.mouseX = x - movingCards[0].movingX;
      c.mouseY = y - movingCards[0].movingY;
    });
  }
});

document.addEventListener("mousemove", e => {
  if (!movingCards.length) return;
  const [x, y] = getXY(e);
  movingCards.forEach((c, k) => {
    c.movingX = x - c.mouseX;
    c.movingY = y - c.mouseY + k * 20;
  });
});

document.addEventListener("mouseup", e => {
  if (!movingCards.length) return;
  const [x, y] = getXY(e);
  detectSnappedArea(movingCards[0], x, y);
  movingCards = [];
});


function start() {
  score = 0;
  elapsedSeconds = 0;
  generateCardSet();
  shuffleSet();
  distributeInitialSetup();
  updateScore(0);
  startTimer();
  draw();
}

function createStartScreen() {
  const overlay = document.createElement('div');
  Object.assign(overlay.style, {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(135deg, #1a0936, #632f69ff)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    zIndex: 9999,
    color: '#fff',
    fontFamily: 'monospace',
    textAlign: 'center'
  });

  const title = document.createElement('h1');
  title.textContent = '🂡 Jogo de Paciência 🂮';
  title.style.fontSize = '64px';
  title.style.marginBottom = '40px';

  const startBtn = document.createElement('button');
  startBtn.textContent = 'Iniciar Jogo';
  Object.assign(startBtn.style, {
    fontSize: '28px',
    padding: '15px 40px',
    borderRadius: '15px',
    border: 'none',
    cursor: 'pointer',
    background: '#4CAF50',
    color: 'white',
    boxShadow: '0 6px 15px rgba(0,0,0,0.4)',
    transition: 'transform 0.2s'
  });

  startBtn.onmouseenter = () => startBtn.style.transform = 'scale(1.1)';
  startBtn.onmouseleave = () => startBtn.style.transform = 'scale(1)';

  startBtn.onclick = () => {
    overlay.remove();
    start(); 
  };

  overlay.appendChild(title);
  overlay.appendChild(startBtn);
  document.body.appendChild(overlay);
}



createStartScreen();
