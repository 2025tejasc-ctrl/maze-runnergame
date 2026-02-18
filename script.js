let size,
  maze,
  pos,
  seconds = 0,
  timer;

const show = (id) => {
  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
};

function startGame() {
  size = +document.getElementById("size").value;
  pos = { x: 0, y: 0 };
  seconds = 0;
  document.getElementById("timer").innerText = 0;

  // Maze Init
  maze = Array.from({ length: size }, () =>
    Array(size)
      .fill()
      .map(() => ({ t: 1, b: 1, l: 1, r: 1, v: 0 })),
  );

  // DFS Generator
  const walk = (x, y) => {
    maze[y][x].v = 1;
    const neighbors = [
      [0, -1, "t", "b"],
      [0, 1, "b", "t"],
      [-1, 0, "l", "r"],
      [1, 0, "r", "l"],
    ]
      .map(([dx, dy, w, o]) => [x + dx, y + dy, w, o])
      .filter(
        ([nx, ny]) =>
          nx >= 0 && nx < size && ny >= 0 && ny < size && !maze[ny][nx].v,
      )
      .sort(() => Math.random() - 0.5);

    for (let [nx, ny, w, o] of neighbors) {
      if (!maze[ny][nx].v) {
        maze[y][x][w] = 0;
        maze[ny][nx][o] = 0;
        walk(nx, ny);
      }
    }
  };

  walk(0, 0);
  render();
  show("game-screen");

  clearInterval(timer);
  timer = setInterval(() => {
    seconds++;
    document.getElementById("timer").innerText = seconds;
  }, 1000);
}

function quitGame() {
  clearInterval(timer);
  show("start-screen");
}

function render() {
  const el = document.getElementById("maze");
  el.style.gridTemplateColumns = `repeat(${size}, 30px)`; // Fixed width for alignment
  el.innerHTML = maze
    .flat()
    .map((c, i) => {
      let walls = ["t", "b", "l", "r"]
        .filter((w) => c[w])
        .map((w) => "wall-" + w)
        .join(" ");
      let isEnd = i === size * size - 1 ? "end" : "";
      return `<div class="cell ${walls} ${isEnd}" id="c${i}"></div>`;
    })
    .join("");
  update();
}

function update() {
  document
    .querySelectorAll(".player")
    .forEach((p) => p.classList.remove("player"));
  const playerCell = document.getElementById(`c${pos.y * size + pos.x}`);
  if (playerCell) playerCell.classList.add("player");

  if (pos.x === size - 1 && pos.y === size - 1) {
    clearInterval(timer);
    document.getElementById("final-time").innerText = seconds;
    show("game-over");
  }
}

window.onkeydown = (e) => {
  const moves = {
    ArrowUp: [0, -1, "t"],
    ArrowDown: [0, 1, "b"],
    ArrowLeft: [-1, 0, "l"],
    ArrowRight: [1, 0, "r"],
  };

  const move = moves[e.key];
  if (move) {
    e.preventDefault(); // Stop page scrolling
    // Check if there is NO wall in the direction of movement
    if (maze[pos.y][pos.x][move[2]] === 0) {
      pos.x += move[0];
      pos.y += move[1];
      update();
    }
  }
};
