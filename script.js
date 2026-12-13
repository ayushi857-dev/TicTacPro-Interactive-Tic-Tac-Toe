    const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const $ = id => document.getElementById(id);
    let board, turn, over, mode = "pvp";
    const score = { X: 0, O: 0, D: 0 };

    const SVG_X = `<svg viewBox="0 0 60 60"><path d="M12 12 L48 48 M48 12 L12 48"/></svg>`;
    const SVG_O = `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="20"/></svg>`;

    $("board").innerHTML = Array.from({ length: 9 }, (_, i) => `<button class="cell" data-i="${i}"></button>`).join("");

    function winner(b) {
      for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return { p: b[a], line: [a, c, d] };
      return null;
    }

    function status(text) { $("status").innerHTML = text; }

    function paint() {
      document.querySelectorAll(".cell").forEach((cell, i) => {
        const v = board[i];
        cell.className = "cell" + (v ? " " + v.toLowerCase() : "");
        cell.innerHTML = v ? (v === "X" ? SVG_X : SVG_O) : "";
        cell.disabled = !!v || over;
      });
    }

    function place(i, p) {
      board[i] = p;
      const w = winner(board);
      if (w) {
        over = true;
        w.line.forEach(k => document.querySelectorAll(".cell")[k].classList.add("win"));
        score[w.p]++;
        status(`<b>${w.p}</b> wins! 🎉`);
        updateScores();
      } else if (board.every(Boolean)) {
        over = true; score.D++;
        status("It's a draw 🤝");
        updateScores();
      } else {
        turn = p === "X" ? "O" : "X";
        status(`Turn: <b>${turn}</b>`);
      }
      paint();
    }

    function bestMove(b) {
      // Simple AI: win > block > center > corner > side
      const can = p => {
        for (const line of LINES) {
          const cells = line.map(k => b[k]);
          if (cells.filter(v => v === p).length === 2 && cells.includes(null)) return line[cells.indexOf(null)];
        }
        return null;
      };
      return can("O") ?? can("X") ?? (b[4] === null ? 4 : null)
        ?? [0,2,6,8].find(k => b[k] === null) ?? b.findIndex(v => v === null);
    }

    function updateScores() {
      $("sx").textContent = score.X; $("so").textContent = score.O; $("sd").textContent = score.D;
    }

    $("board").addEventListener("click", e => {
      const cell = e.target.closest(".cell");
      if (!cell || over) return;
      const i = +cell.dataset.i;
      if (board[i]) return;
      place(i, turn);
      if (mode === "cpu" && !over && turn === "O") {
        setTimeout(() => { if (!over) place(bestMove(board), "O"); }, 450);
      }
    });

    function reset() {
      board = Array(9).fill(null); turn = "X"; over = false;
      status(`Turn: <b>X</b>`);
      paint();
    }

    $("reset").addEventListener("click", reset);
    $("mode").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      mode = b.dataset.m;
      $("mode").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      score.X = score.O = score.D = 0; updateScores(); reset();
    });

    updateScores();
    reset();
  
