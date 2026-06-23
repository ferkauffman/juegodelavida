/* La vida en español — juego local, sin dependencias */
(function () {
  "use strict";

  const DATA = window.GAME_DATA;
  const STORAGE_KEY = "la-vida-en-espanol-state-v2";
  const PLAYER_COLORS = ["#df675e", "#5595ca", "#64ad79", "#9469b2", "#e6a632", "#d46f9d", "#4ba9a3", "#e68150"];
  const DEFAULT_NAMES = ["Ana", "Bruno", "Carla", "Diego", "Elena", "Félix", "Gabi", "Hugo"];
  const PATH_POINTS = [
    [16, 26], [22, 22], [29, 21], [36, 23], [43, 27], [50, 29], [58, 27], [66, 24], [74, 25],
    [80, 31], [83, 38], [79, 44], [71, 46], [63, 44], [55, 42], [47, 44], [39, 48], [32, 52],
    [26, 57], [24, 64], [30, 70], [38, 72], [46, 69], [53, 64], [60, 58], [67, 56], [74, 59],
    [79, 65], [75, 70], [68, 73], [60, 74], [52, 74], [45, 78], [53, 82], [64, 82], [76, 79]
  ];

  const $ = (selector) => document.querySelector(selector);
  const elements = {
    setup: $("#setup-screen"), game: $("#game-shell"), count: $("#player-count"), countOutput: $("#player-count-output"),
    playerInputs: $("#player-inputs"), countDown: $("#count-down"), countUp: $("#count-up"), start: $("#start-game"),
    continueGame: $("#continue-game"), board: $("#board"), road: $("#road-path"), roadShadow: $("#road-shadow"),
    roadStitch: $("#road-stitch"), players: $("#players-list"), turnName: $("#turn-name"), turnPawn: $("#turn-pawn"),
    turnStars: $("#turn-star-count"), squareStatus: $("#square-status"), categoryStatus: $("#category-status"),
    dice: $("#dice"), diceResult: $("#dice-result"), diceMessage: $("#dice-message"), roll: $("#roll-button"),
    sidebarNext: $("#next-turn-button"), finalBadge: $("#final-round-badge"), music: $("#music-button"), sound: $("#sound-button"),
    fullscreen: $("#fullscreen-button"), newGame: $("#new-game-button"), teacherToggle: $("#teacher-toggle"),
    teacherDrawer: $("#teacher-drawer"), teacherClose: $("#teacher-close"), teacherSelect: $("#teacher-player-select"), drawerScrim: $("#drawer-scrim"),
    overlay: $("#challenge-overlay"), card: $("#challenge-card"), closeChallenge: $("#close-challenge"), duelRibbon: $("#duel-ribbon"),
    duelPlayers: $("#duel-players"), duelActions: $("#duel-actions"), challengeIcon: $("#challenge-icon"),
    challengeCategory: $("#challenge-category"), challengeInstruction: $("#challenge-instruction"),
    challengeDifficulty: $("#challenge-difficulty"), specialContext: $("#special-context"), challengePrompt: $("#challenge-prompt"),
    interaction: $("#interaction-area"), answerReveal: $("#answer-reveal"), feedback: $("#feedback-banner"), teacherPanel: $("#teacher-panel"),
    markCorrect: $("#mark-correct"), markIncorrect: $("#mark-incorrect"), giveStar: $("#give-star"), takeStar: $("#take-star"),
    stealStar: $("#steal-star"), skip: $("#skip-challenge"), specialAction: $("#special-action-panel"), modalNext: $("#modal-next-turn"),
    log: $("#event-log"), historyCount: $("#history-count"), eventBanner: $("#event-banner"), fx: $("#fx-layer"),
    finalOverlay: $("#final-round-overlay"), finalMessage: $("#final-message"), finalTurns: $("#final-turns"), finalContinue: $("#final-continue"),
    winnerOverlay: $("#winner-overlay"), winnerTitle: $("#winner-title"), winnerPawn: $("#winner-pawn"), winnerScore: $("#winner-score"),
    winnerCopy: $("#winner-copy"), playAgain: $("#play-again")
  };

  let state = createEmptyState();
  let audioContext = null;
  let sfxGain = null;
  let musicGain = null;
  let musicTimer = null;
  let nextMusicTime = 0;
  let musicStep = 0;
  let eventTimer = null;
  const eventQueue = [];

  function createEmptyState() {
    return {
      players: [], currentIndex: 0, phase: "setup", diceValue: 1, musicMuted: false, sfxMuted: false,
      extraTurn: false, finalRound: null, currentChallenge: null, recentChallenges: {}, winnerId: null, logs: []
    };
  }

  function init() {
    renderPlayerInputs(2);
    renderRoad();
    bindEvents();
    elements.dice.dataset.value = "1";
    if (getSavedState()) elements.continueGame.classList.remove("hidden");
  }

  function bindEvents() {
    elements.count.addEventListener("input", () => setPlayerCount(Number(elements.count.value)));
    elements.countDown.addEventListener("click", () => setPlayerCount(Number(elements.count.value) - 1));
    elements.countUp.addEventListener("click", () => setPlayerCount(Number(elements.count.value) + 1));
    elements.start.addEventListener("click", startNewGame);
    elements.continueGame.addEventListener("click", continueSavedGame);
    elements.roll.addEventListener("click", rollDice);
    elements.sidebarNext.addEventListener("click", advanceTurn);
    elements.modalNext.addEventListener("click", advanceTurn);
    elements.closeChallenge.addEventListener("click", skipChallenge);
    elements.skip.addEventListener("click", skipChallenge);
    elements.markCorrect.addEventListener("click", () => teacherResolve(true));
    elements.markIncorrect.addEventListener("click", () => teacherResolve(false));
    elements.giveStar.addEventListener("click", () => manualStar(1));
    elements.takeStar.addEventListener("click", () => manualStar(-1));
    elements.stealStar.addEventListener("click", openManualSteal);
    elements.music.addEventListener("click", toggleMusic);
    elements.sound.addEventListener("click", toggleSound);
    elements.fullscreen.addEventListener("click", toggleFullscreen);
    elements.newGame.addEventListener("click", confirmNewGame);
    elements.playAgain.addEventListener("click", resetToSetup);
    elements.finalContinue.addEventListener("click", () => elements.finalOverlay.classList.add("hidden"));
    elements.teacherToggle.addEventListener("click", openTeacherDrawer);
    elements.teacherClose.addEventListener("click", closeTeacherDrawer);
    elements.drawerScrim.addEventListener("click", closeTeacherDrawer);
    elements.teacherDrawer.addEventListener("click", handleTeacherAction);
    document.addEventListener("keydown", handleKeyboard);
  }

  function setPlayerCount(value) {
    const count = Math.max(2, Math.min(8, value));
    elements.count.value = count;
    elements.countOutput.textContent = count;
    renderPlayerInputs(count);
  }

  function renderPlayerInputs(count) {
    const existing = Array.from(elements.playerInputs.querySelectorAll("input")).map((input) => input.value);
    elements.playerInputs.innerHTML = "";
    for (let index = 0; index < count; index += 1) {
      const field = document.createElement("label");
      field.className = "player-field";
      field.innerHTML = `<span class="color-chip" style="background:${PLAYER_COLORS[index]}"></span><input type="text" maxlength="18" value="${escapeHtml(existing[index] || DEFAULT_NAMES[index])}" aria-label="Nombre del jugador ${index + 1}">`;
      elements.playerInputs.appendChild(field);
    }
  }

  function startNewGame() {
    const inputs = Array.from(elements.playerInputs.querySelectorAll("input"));
    state = createEmptyState();
    state.players = inputs.map((input, index) => ({
      id: `player-${Date.now()}-${index}`, name: input.value.trim() || `Jugador ${index + 1}`,
      color: PLAYER_COLORS[index], position: 0, stars: 0, shield: false
    }));
    state.phase = "ready";
    addLog("start", null, "La aventura empieza", `${state.players.length} jugadores`);
    showGame();
    startMusic();
    soundEffect("start");
    saveState();
  }

  function continueSavedGame() {
    const saved = getSavedState();
    if (!saved || !Array.isArray(saved.players) || saved.players.length < 2) return;
    state = { ...createEmptyState(), ...saved, phase: "ready", currentChallenge: null, winnerId: null };
    showGame();
    startMusic();
    announceEvent("Partida recuperada. ¡Seguimos el camino!", "neutral");
  }

  function showGame() {
    elements.setup.classList.add("hidden");
    elements.game.classList.remove("hidden");
    elements.overlay.classList.add("hidden");
    elements.winnerOverlay.classList.add("hidden");
    elements.finalOverlay.classList.add("hidden");
    renderAll();
  }

  function saveState() {
    if (!state.players.length || state.phase === "gameover") return;
    const safeState = { ...state, currentChallenge: null, phase: "ready", logs: state.logs.slice(0, 50) };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safeState));
  }

  function getSavedState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
    catch (_error) { return null; }
  }

  function confirmNewGame() {
    if (window.confirm("¿Quieres terminar esta partida y volver al inicio?")) resetToSetup();
  }

  function resetToSetup() {
    localStorage.removeItem(STORAGE_KEY);
    stopMusic();
    state = createEmptyState();
    elements.winnerOverlay.classList.add("hidden");
    elements.finalOverlay.classList.add("hidden");
    elements.overlay.classList.add("hidden");
    elements.game.classList.add("hidden");
    elements.setup.classList.remove("hidden");
    elements.continueGame.classList.add("hidden");
    closeTeacherDrawer();
    setPlayerCount(2);
  }

  /* ---------- Tablero y estado ---------- */
  function renderAll() {
    renderBoard();
    renderPlayers();
    renderTurn();
    renderLog();
    renderTeacherSelect();
    elements.music.classList.toggle("off", state.musicMuted);
    elements.sound.classList.toggle("off", state.sfxMuted);
    updatePhaseControls();
  }

  function renderRoad() {
    const points = PATH_POINTS.map(([x, y]) => [x * 10, y * 6.2]);
    let path = `M ${points[0][0]} ${points[0][1]}`;
    for (let index = 1; index < points.length - 1; index += 1) {
      const current = points[index];
      const next = points[index + 1];
      path += ` Q ${current[0]} ${current[1]} ${(current[0] + next[0]) / 2} ${(current[1] + next[1]) / 2}`;
    }
    const last = points[points.length - 1];
    path += ` T ${last[0]} ${last[1]}`;
    elements.road.setAttribute("d", path);
    elements.roadShadow.setAttribute("d", path);
    elements.roadStitch.setAttribute("d", path);
  }

  function renderBoard() {
    elements.board.innerHTML = "";
    DATA.board.forEach((categoryKey, index) => {
      const category = DATA.categories[categoryKey];
      const [x, y] = PATH_POINTS[index];
      const cell = document.createElement("div");
      const active = currentPlayer() && currentPlayer().position === index;
      cell.className = `board-cell${active ? " active" : ""}${index === 0 ? " start-cell" : ""}${index === DATA.board.length - 1 ? " boss-cell" : ""}`;
      cell.style.setProperty("--cell-color", category.color);
      cell.style.setProperty("--x", `${x}%`);
      cell.style.setProperty("--y", `${y}%`);
      cell.dataset.index = String(index);
      cell.setAttribute("role", "listitem");
      cell.setAttribute("aria-label", `Casilla ${index}: ${category.label}`);
      const occupants = state.players.filter((player) => player.position === index);
      cell.innerHTML = `<span class="cell-number">${index === 0 ? "IN" : index}</span><span class="cell-icon" aria-hidden="true">${iconSvg(categoryKey)}</span><span class="cell-label">${escapeHtml(category.label)}</span><span class="token-cluster">${occupants.map(tokenHtml).join("")}</span>`;
      elements.board.appendChild(cell);
    });
  }

  function tokenHtml(player) {
    const active = currentPlayer() && currentPlayer().id === player.id ? " current" : "";
    return `<span class="player-token${active}" style="--token:${player.color}" title="${escapeHtml(player.name)}">${escapeHtml(player.name.slice(0, 1).toUpperCase())}</span>`;
  }

  function renderPlayers() {
    elements.players.innerHTML = state.players.map((player, index) => {
      const active = index === state.currentIndex;
      const stars = "★".repeat(Math.min(player.stars, 5)) + "☆".repeat(Math.max(0, 5 - player.stars));
      return `<article class="player-card${active ? " active" : ""}" style="--player-color:${player.color}" data-player-card="${player.id}">
        <div class="player-avatar">${escapeHtml(player.name.slice(0, 2).toUpperCase())}</div>
        <div class="player-info"><div class="player-name-line"><span class="player-name">${escapeHtml(player.name)}</span>${player.shield ? '<span class="shield-badge" title="Escudo disponible">◆</span>' : ""}</div><div class="player-meta"><span class="star-row">${stars}</span><span>casilla ${player.position}</span></div></div>
        <span class="star-total">${player.stars} ★</span>
      </article>`;
    }).join("");
  }

  function renderTurn() {
    const player = currentPlayer();
    if (!player) return;
    const category = DATA.categories[DATA.board[player.position]];
    elements.turnName.textContent = player.name;
    elements.turnPawn.style.setProperty("--token", player.color);
    elements.turnStars.textContent = player.stars;
    elements.squareStatus.textContent = `${player.position} · ${player.position === 0 ? "Inicio" : category.label}`;
    elements.categoryStatus.textContent = friendlyCategory(DATA.board[player.position]);
    elements.finalBadge.classList.toggle("hidden", !state.finalRound);
    if (state.finalRound) {
      const remaining = state.finalRound.remaining.map(findPlayer).filter(Boolean);
      elements.finalBadge.textContent = `RONDA FINAL · ${remaining.length} ${remaining.length === 1 ? "TURNO" : "TURNOS"}`;
    }
  }

  function renderTeacherSelect() {
    const currentValue = elements.teacherSelect.value;
    elements.teacherSelect.innerHTML = state.players.map((player) => `<option value="${player.id}">${escapeHtml(player.name)} · ${player.stars} ★</option>`).join("");
    if (state.players.some((player) => player.id === currentValue)) elements.teacherSelect.value = currentValue;
    else if (currentPlayer()) elements.teacherSelect.value = currentPlayer().id;
  }

  function renderLog() {
    elements.historyCount.textContent = `${state.logs.length} ${state.logs.length === 1 ? "evento" : "eventos"}`;
    elements.log.innerHTML = state.logs.slice(0, 18).map((entry) => `<li><span class="log-icon">${logGlyph(entry.kind)}</span><div><strong>${escapeHtml(entry.text)}</strong>${entry.detail ? `<small>${escapeHtml(entry.detail)}</small>` : ""}</div></li>`).join("") || '<li><span class="log-icon">·</span><div><strong>Aún no hay eventos</strong><small>Las estrellas nunca cambiarán en silencio.</small></div></li>';
  }

  function addLog(kind, player, text, detail) {
    state.logs.unshift({ kind, playerId: player ? player.id : null, text, detail: detail || "", at: Date.now() });
    state.logs = state.logs.slice(0, 50);
    renderLog();
  }

  /* ---------- Dado, movimiento y duelos obligatorios ---------- */
  async function rollDice() {
    if (state.phase !== "ready") return;
    startMusic();
    state.phase = "rolling";
    updatePhaseControls();
    elements.dice.classList.add("rolling");
    elements.diceMessage.textContent = "¡El dado está bailando!";
    soundEffect("roll");
    const finalValue = Math.floor(Math.random() * 6) + 1;
    const roller = window.setInterval(() => { elements.dice.dataset.value = String(Math.floor(Math.random() * 6) + 1); }, 85);
    await wait(760);
    window.clearInterval(roller);
    state.diceValue = finalValue;
    elements.dice.dataset.value = String(finalValue);
    elements.dice.setAttribute("aria-label", `Dado con valor ${finalValue}`);
    elements.dice.classList.remove("rolling");
    elements.diceResult.textContent = String(finalValue);
    elements.diceMessage.textContent = `${finalValue} ${finalValue === 1 ? "paso" : "pasos"} por el camino.`;
    await moveCurrentPlayer(finalValue);
    const opponents = state.players.filter((player) => player.id !== currentPlayer().id && player.position === currentPlayer().position);
    if (opponents.length) {
      flashLandingTile();
      await wait(380);
      openDuel(opponents[0], "occupied");
    } else {
      openLandingChallenge();
    }
  }

  async function moveCurrentPlayer(steps) {
    for (let step = 0; step < steps; step += 1) {
      currentPlayer().position = (currentPlayer().position + 1) % DATA.board.length;
      renderBoard();
      renderPlayers();
      renderTurn();
      soundEffect("move");
      await wait(155);
    }
    saveState();
  }

  function flashLandingTile() {
    const tile = elements.board.querySelector(`[data-index="${currentPlayer().position}"]`);
    if (tile) tile.classList.add("duel-flash");
    soundEffect("duel");
    announceEvent(`¡Duelo de casilla! ${currentPlayer().name} ha encontrado compañía.`, "duel");
  }

  function openLandingChallenge() {
    const landingCategory = DATA.board[currentPlayer().position];
    if (landingCategory === "DUELO") {
      const rival = state.players.find((player) => player.id !== currentPlayer().id);
      openDuel(rival, "duel-tile");
      return;
    }
    let bankKey = DATA.categories[landingCategory].bank;
    if (landingCategory === "ROBO") {
      const mixedBanks = ["CONJUGA", "HAY", "PERFECTO", "OBJETO"];
      bankKey = mixedBanks[Math.floor(Math.random() * mixedBanks.length)];
    }
    if (landingCategory === "INICIO") bankKey = "CONJUGA";
    const challenge = chooseChallenge(bankKey);
    state.currentChallenge = { ...challenge, landingCategory, resolved: false, outcome: null, selectedAnswer: null, selectedWords: [], targetId: null };
    state.phase = "challenge";
    renderChallenge();
    elements.overlay.classList.remove("hidden");
    updatePhaseControls();
  }

  function openDuel(opponent, source) {
    if (!opponent || opponent.id === currentPlayer().id) {
      openLandingChallenge();
      return;
    }
    const challenge = chooseChallenge("DUELO");
    state.currentChallenge = { ...challenge, landingCategory: "DUELO", resolved: false, outcome: null, targetId: opponent.id, duelSource: source };
    state.phase = "challenge";
    soundEffect("duel");
    renderChallenge();
    elements.overlay.classList.remove("hidden");
    updatePhaseControls();
  }

  function chooseChallenge(bankKey) {
    const bank = DATA.challenges[bankKey];
    const recentId = state.recentChallenges[bankKey];
    const candidates = bank.filter((challenge) => challenge.id !== recentId);
    const selected = candidates[Math.floor(Math.random() * candidates.length)] || bank[0];
    state.recentChallenges[bankKey] = selected.id;
    return selected;
  }

  /* ---------- Tarjetas e interacciones ---------- */
  function renderChallenge() {
    const challenge = state.currentChallenge;
    const visualCategory = DATA.categories[challenge.landingCategory] || DATA.categories[challenge.category];
    const duel = challenge.landingCategory === "DUELO";
    elements.card.style.setProperty("--category-color", visualCategory.color);
    elements.challengeIcon.innerHTML = iconSvg(challenge.landingCategory || challenge.category);
    elements.challengeCategory.textContent = `${visualCategory.label} · ${challenge.title || taskModeLabel(challenge)}`;
    elements.challengeInstruction.textContent = instructionFor(challenge);
    elements.challengeDifficulty.textContent = "●".repeat(challenge.difficulty) + "○".repeat(3 - challenge.difficulty);
    elements.challengePrompt.innerHTML = challenge.prompt;
    elements.challengePrompt.classList.toggle("long-task", stripHtml(challenge.prompt).length > 80);
    elements.feedback.className = "feedback-banner hidden";
    elements.answerReveal.classList.add("hidden");
    elements.answerReveal.innerHTML = "";
    elements.specialAction.classList.add("hidden");
    elements.specialAction.innerHTML = "";
    elements.modalNext.classList.add("hidden");
    elements.teacherPanel.open = ["oral", "boss"].includes(challenge.type);
    elements.markCorrect.disabled = false;
    elements.markIncorrect.disabled = false;
    elements.duelRibbon.classList.toggle("hidden", !duel);
    elements.duelPlayers.classList.toggle("hidden", !duel);
    elements.duelActions.classList.toggle("hidden", !duel);
    elements.interaction.classList.toggle("hidden", duel);
    renderSpecialContext(challenge);
    if (duel) renderDuel(challenge);
    else renderInteraction(challenge);
    if (["oral", "boss"].includes(challenge.type)) revealExpectedAnswer("Guía docente");
  }

  function renderDuel(challenge) {
    const opponent = findPlayer(challenge.targetId);
    elements.duelPlayers.innerHTML = `<div class="duel-player" style="--duel-color:${currentPlayer().color}">${escapeHtml(currentPlayer().name)}</div><span class="versus">CONTRA</span><div class="duel-player" style="--duel-color:${opponent.color}">${escapeHtml(opponent.name)}</div>`;
    elements.duelActions.innerHTML = `<button class="win" type="button" data-duel-winner="${currentPlayer().id}">${escapeHtml(currentPlayer().name)} gana</button><button class="win" type="button" data-duel-winner="${opponent.id}">${escapeHtml(opponent.name)} gana</button><button class="tie" type="button" data-duel-result="tie">Empate / sin estrella</button><button class="cancel" type="button" data-duel-result="cancel">Cancelar duelo</button>`;
    elements.duelActions.querySelectorAll("button").forEach((button) => button.addEventListener("click", () => {
      if (button.dataset.duelWinner) resolveDuelOutcome(button.dataset.duelWinner);
      else resolveDuelOutcome(button.dataset.duelResult);
    }));
    elements.specialContext.classList.remove("hidden");
    elements.specialContext.innerHTML = challenge.duelSource === "occupied"
      ? "Este duelo sustituye el reto normal de la casilla para mantener el turno ágil."
      : "Los dos jugadores responden; la persona docente decide el resultado.";
    revealExpectedAnswer("Respuesta orientativa");
  }

  function renderSpecialContext(challenge) {
    if (challenge.landingCategory === "DUELO") return;
    const rivals = state.players.filter((player) => player.id !== currentPlayer().id);
    const needsTarget = ["swapPosition", "swapStars"].includes(challenge.effect);
    const stealTarget = challenge.landingCategory === "ROBO" || challenge.effect === "steal";
    if (!needsTarget && !stealTarget) {
      elements.specialContext.classList.add("hidden");
      return;
    }
    const validTargets = stealTarget ? rivals.filter((player) => player.stars > 0) : rivals;
    const label = stealTarget ? "Elige a quién robar" : "Elige jugador";
    elements.specialContext.classList.remove("hidden");
    if (!validTargets.length) {
      elements.specialContext.innerHTML = `<strong>${label}:</strong> ahora no hay un objetivo disponible; el reto puede resolverse igualmente.`;
      return;
    }
    elements.specialContext.innerHTML = `<label class="action-select-row"><strong>${label}:</strong><select id="challenge-target">${validTargets.map((player) => `<option value="${player.id}">${escapeHtml(player.name)} · ${player.stars} ★${player.shield ? " · escudo" : ""}</option>`).join("")}</select></label>`;
    const select = $("#challenge-target");
    challenge.targetId = select.value;
    select.addEventListener("change", () => { challenge.targetId = select.value; });
  }

  function renderInteraction(challenge) {
    elements.interaction.innerHTML = "";
    elements.interaction.classList.remove("hidden");
    if (challenge.type === "multiple") renderMultipleChoice(challenge);
    else if (["fill", "transformation"].includes(challenge.type)) renderTextAnswer(challenge);
    else if (challenge.type === "wordOrder") renderWordOrder(challenge);
    else if (challenge.type === "matching") renderMatching(challenge);
    else renderOral(challenge);
  }

  function renderMultipleChoice(challenge) {
    const options = shuffled(challenge.options || challenge.correctAnswers);
    const grid = document.createElement("div");
    grid.className = "option-grid";
    options.forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-option";
      button.textContent = option;
      button.addEventListener("click", () => {
        if (challenge.resolved) return;
        grid.querySelectorAll("button").forEach((item) => item.classList.remove("selected"));
        button.classList.add("selected");
        challenge.selectedAnswer = option;
      });
      grid.appendChild(button);
    });
    elements.interaction.append(grid, makeCheckButton(checkCurrentAnswer));
  }

  function renderTextAnswer(challenge) {
    const row = document.createElement("div");
    row.className = "text-answer";
    row.innerHTML = '<input id="text-response" type="text" autocomplete="off" placeholder="Escribe la respuesta…" aria-label="Respuesta"><button class="check-button" type="button">Comprobar</button>';
    const input = row.querySelector("input");
    const submit = () => { if (!challenge.resolved) { challenge.selectedAnswer = input.value; checkCurrentAnswer(); } };
    row.querySelector("button").addEventListener("click", submit);
    input.addEventListener("keydown", (event) => { if (event.key === "Enter") submit(); });
    elements.interaction.appendChild(row);
    window.setTimeout(() => input.focus(), 100);
  }

  function renderWordOrder(challenge) {
    challenge.wordPool = shuffled(challenge.words || challenge.correctAnswers[0].replace(/[.¿?]/g, "").split(" "));
    challenge.selectedWords = [];
    const builder = document.createElement("div");
    builder.className = "sentence-builder";
    const bank = document.createElement("div");
    bank.className = "word-bank";
    function redraw() {
      builder.innerHTML = "";
      if (!challenge.selectedWords.length) builder.innerHTML = "<span>Tu frase aparecerá aquí…</span>";
      challenge.selectedWords.forEach((item, selectedIndex) => builder.appendChild(wordChip(item.word, () => { if (!challenge.resolved) { challenge.selectedWords.splice(selectedIndex, 1); redraw(); } })));
      bank.innerHTML = "";
      challenge.wordPool.forEach((word, poolIndex) => {
        const used = challenge.selectedWords.some((item) => item.index === poolIndex);
        const chip = wordChip(word, () => { if (!used && !challenge.resolved) challenge.selectedWords.push({ word, index: poolIndex }); redraw(); });
        chip.classList.toggle("used", used);
        bank.appendChild(chip);
      });
    }
    redraw();
    elements.interaction.append(builder, bank, makeCheckButton(() => { challenge.selectedAnswer = challenge.selectedWords.map((item) => item.word).join(" "); checkCurrentAnswer(); }));
  }

  function wordChip(word, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "word-chip";
    button.textContent = word;
    button.addEventListener("click", action);
    return button;
  }

  function renderMatching(challenge) {
    const pairs = challenge.pairs || [];
    challenge.matchAnswers = {};
    const rightOptions = shuffled(pairs.map((pair) => pair[1]));
    const grid = document.createElement("div");
    grid.className = "matching-grid";
    pairs.forEach((pair, index) => {
      const row = document.createElement("label");
      row.className = "match-row";
      row.innerHTML = `<span>${escapeHtml(pair[0])}</span><span>→</span><select aria-label="Pareja para ${escapeHtml(pair[0])}"><option value="">Elige…</option>${rightOptions.map((option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join("")}</select>`;
      row.querySelector("select").addEventListener("change", (event) => { challenge.matchAnswers[index] = event.target.value; });
      grid.appendChild(row);
    });
    elements.interaction.append(grid, makeCheckButton(checkCurrentAnswer));
  }

  function renderOral() {
    const note = document.createElement("div");
    note.className = "oral-note";
    note.textContent = "Respuesta oral: usa el panel docente de abajo para aplicar el resultado.";
    elements.interaction.appendChild(note);
  }

  function makeCheckButton(action) {
    const row = document.createElement("div");
    row.className = "word-check-row";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "check-button";
    button.textContent = "Comprobar";
    button.addEventListener("click", action);
    row.appendChild(button);
    return row;
  }

  function checkCurrentAnswer() {
    const challenge = state.currentChallenge;
    if (!challenge || challenge.resolved) return;
    let correct = false;
    if (challenge.type === "matching") {
      correct = (challenge.pairs || []).every((pair, index) => normalize(challenge.matchAnswers[index] || "") === normalize(pair[1]));
    } else {
      const response = normalize(challenge.selectedAnswer || "");
      correct = Boolean(response) && challenge.correctAnswers.some((answer) => normalize(answer) === response);
    }
    resolveChallenge(correct, { automatic: true });
  }

  function teacherResolve(correct) {
    const challenge = state.currentChallenge;
    if (!challenge || challenge.resolved || challenge.landingCategory === "DUELO") return;
    resolveChallenge(correct, { automatic: false, teacher: true });
  }

  function resolveChallenge(correct, options = {}) {
    const challenge = state.currentChallenge;
    if (!challenge || challenge.resolved) return;
    challenge.resolved = true;
    challenge.outcome = correct ? "correct" : options.skipped ? "skipped" : "incorrect";
    if (options.skipped) {
      showResolution("Reto saltado. El juego puede continuar.", "neutral");
      addLog("skip", currentPlayer(), `${currentPlayer().name} salta el reto`, friendlyCategory(challenge.landingCategory));
    } else if (correct) {
      applyCorrectReward(challenge, options.teacher ? "Aceptado por control docente" : "Respuesta correcta");
      showResolution(options.automatic ? "¡Correcto! La recompensa ya está aplicada." : "Respuesta aceptada. Recompensa aplicada.", "good");
      soundEffect("correct");
      sprinkleForPlayer(currentPlayer());
    } else {
      if (challenge.effect === "riskStar") changeStars(currentPlayer(), -1, "Carta de riesgo: respuesta incorrecta", "loss");
      showResolution("Esta vez no hay estrella. Mira la respuesta y sigue jugando.", "bad");
      addLog("answer", currentPlayer(), `${currentPlayer().name} · sin estrella`, "Respuesta incorrecta");
      soundEffect("incorrect");
    }
    revealExpectedAnswer(correct ? "Respuesta correcta" : "Respuesta esperada");
    disableChallengeInputs();
    state.phase = "resolution";
    elements.markCorrect.disabled = true;
    elements.markIncorrect.disabled = true;
    elements.modalNext.classList.remove("hidden");
    updatePhaseControls();
    saveState();
  }

  function disableChallengeInputs() {
    elements.interaction.querySelectorAll("button,input,select").forEach((control) => { control.disabled = true; });
  }

  function revealExpectedAnswer(label) {
    const challenge = state.currentChallenge;
    elements.answerReveal.innerHTML = `<strong>${label}:</strong> ${challenge.explanation}<br><small>${challenge.teacherNote}</small>`;
    elements.answerReveal.classList.remove("hidden");
  }

  function showResolution(message, tone) {
    elements.feedback.className = `feedback-banner ${tone}`;
    elements.feedback.textContent = message;
  }

  /* ---------- Recompensas, eventos y estrellas ---------- */
  function applyCorrectReward(challenge, sourceReason) {
    const reason = `${sourceReason} · ${friendlyCategory(challenge.landingCategory)}`;
    if (challenge.landingCategory === "ROBO") {
      const target = state.players.find((player) => player.id === challenge.targetId && player.stars > 0);
      if (target) stealOneStar(currentPlayer(), target, reason);
      else announceEvent("Respuesta correcta, pero nadie tiene estrellas disponibles para robar.", "neutral");
      return;
    }
    if (challenge.landingCategory === "EVENTO") {
      applyEventEffect(challenge, sourceReason);
      return;
    }
    changeStars(currentPlayer(), challenge.reward || 1, reason, "gain");
  }

  function applyEventEffect(challenge, sourceReason) {
    const player = currentPlayer();
    const target = findPlayer(challenge.targetId);
    const reason = `${sourceReason} · Evento: ${challenge.title || "carta sorpresa"}`;
    switch (challenge.effect) {
      case "steal": {
        const victim = target && target.stars > 0 ? target : state.players.find((item) => item.id !== player.id && item.stars > 0);
        if (victim) stealOneStar(player, victim, reason);
        else announceEvent("Carta superada: no había estrellas para robar.", "neutral");
        break;
      }
      case "shield": setShield(player, true, reason); break;
      case "swapPosition": {
        if (target) {
          [player.position, target.position] = [target.position, player.position];
          addLog("move", player, `${player.name} cambia de camino con ${target.name}`, "Carta de evento");
          announceEvent(`${player.name} intercambia posición con ${target.name}.`, "neutral");
        }
        break;
      }
      case "swapStars": {
        if (target) {
          const playerStars = player.stars;
          const targetStars = target.stars;
          changeStars(player, targetStars - playerStars, `${reason} · intercambio con ${target.name}`, "exchange");
          changeStars(target, playerStars - targetStars, `${reason} · intercambio con ${player.name}`, "exchange");
        }
        break;
      }
      case "extraTurn":
        changeStars(player, 1, reason, "gain");
        if (!state.finalRound) state.extraTurn = true;
        break;
      case "doubleStar": changeStars(player, 2, reason, "gain"); break;
      case "forward3":
        player.position = (player.position + 3) % DATA.board.length;
        changeStars(player, 1, reason, "gain");
        addLog("move", player, `${player.name} avanza 3 casillas`, "Trampolín de evento");
        break;
      case "riskStar":
      case "star":
      default: changeStars(player, 1, reason, "gain");
    }
    renderBoard();
    renderPlayers();
    renderTurn();
  }

  function resolveDuelOutcome(result) {
    const challenge = state.currentChallenge;
    if (!challenge || challenge.resolved) return;
    const opponent = findPlayer(challenge.targetId);
    challenge.resolved = true;
    challenge.outcome = result;
    if (result === "tie" || result === "cancel") {
      const text = result === "tie" ? "El duelo termina en empate: no cambia ninguna estrella." : "Duelo cancelado: no cambia ninguna estrella.";
      showResolution(text, "neutral");
      addLog("duel", currentPlayer(), text, "Duelo de casilla");
      announceEvent(text, "duel");
    } else {
      const winner = findPlayer(result);
      const loser = winner.id === currentPlayer().id ? opponent : currentPlayer();
      if (loser.stars > 0) stealOneStar(winner, loser, "Victoria en duelo de casilla");
      else changeStars(winner, 1, `Duelo ganado contra ${loser.name}`, "duel");
      showResolution(`${winner.name} gana el duelo. La recompensa ya está aplicada.`, "good");
      soundEffect("correct");
    }
    state.phase = "resolution";
    elements.duelActions.querySelectorAll("button").forEach((button) => { button.disabled = true; });
    elements.modalNext.classList.remove("hidden");
    updatePhaseControls();
    saveState();
  }

  function stealOneStar(thief, victim, reason) {
    if (!victim || victim.stars <= 0 || thief.id === victim.id) return false;
    if (victim.shield) {
      victim.shield = false;
      renderPlayers();
      renderTeacherSelect();
      addLog("shield", victim, `${victim.name} bloquea el robo`, `${reason} · escudo consumido`);
      announceEvent(`El escudo de ${victim.name} bloquea el robo y se consume.`, "shield");
      soundEffect("shield");
      pulsePlayer(victim);
      saveState();
      return false;
    }
    victim.stars -= 1;
    thief.stars += 1;
    renderPlayers();
    renderTurn();
    renderTeacherSelect();
    addLog("steal", thief, `${thief.name} roba 1 ★ a ${victim.name}`, `${reason} · ${thief.stars} ★ / ${victim.stars} ★`);
    announceEvent(`${thief.name} roba 1 estrella a ${victim.name}.`, "duel");
    animateStar("steal", victim, thief);
    soundEffect("steal");
    checkFinalRound(thief);
    saveState();
    return true;
  }

  function changeStars(player, amount, reason, kind = "gain") {
    const previous = player.stars;
    player.stars = Math.max(0, Math.min(9, player.stars + amount));
    const actual = player.stars - previous;
    if (!actual) {
      announceEvent(`${player.name} ya está en ${player.stars} estrellas.`, "neutral");
      return 0;
    }
    const verb = actual > 0 ? "gana" : "pierde";
    const absolute = Math.abs(actual);
    const result = `${player.name} ${verb} ${absolute} ${absolute === 1 ? "estrella" : "estrellas"}.`;
    renderPlayers();
    renderTurn();
    renderTeacherSelect();
    addLog(actual > 0 ? "gain" : "loss", player, `${player.name} ${actual > 0 ? "+" : "−"}${absolute} ★`, `${reason} · total ${player.stars} ★`);
    announceEvent(`${result} ${reason}.`, actual > 0 ? (kind === "duel" ? "duel" : "gain") : "loss");
    animateStar(actual > 0 ? "gain" : "loss", actual > 0 ? null : player, actual > 0 ? player : null);
    soundEffect(actual > 0 ? "star" : "loss");
    if (actual > 0) checkFinalRound(player);
    saveState();
    return actual;
  }

  function setShield(player, enabled, reason) {
    if (player.shield === enabled) {
      announceEvent(`${player.name} ${enabled ? "ya tiene" : "no tiene"} escudo.`, "neutral");
      return;
    }
    player.shield = enabled;
    renderPlayers();
    renderTeacherSelect();
    const text = enabled ? `${player.name} gana un escudo de plastilina.` : `${player.name} pierde su escudo.`;
    addLog("shield", player, text, reason);
    announceEvent(text, "shield");
    soundEffect("shield");
    pulsePlayer(player);
    saveState();
  }

  function manualStar(amount) {
    changeStars(currentPlayer(), amount, "Control docente / override", amount > 0 ? "gain" : "loss");
  }

  function openManualSteal() {
    const victims = state.players.filter((player) => player.id !== currentPlayer().id && player.stars > 0);
    elements.specialAction.classList.remove("hidden");
    if (!victims.length) {
      elements.specialAction.innerHTML = "Nadie tiene una estrella disponible para robar.";
      return;
    }
    elements.specialAction.innerHTML = `<div class="action-select-row"><strong>Robo manual:</strong><select id="manual-steal-target">${victims.map((player) => `<option value="${player.id}">${escapeHtml(player.name)} · ${player.stars} ★${player.shield ? " · escudo" : ""}</option>`).join("")}</select><button id="confirm-steal" class="check-button" type="button">Confirmar</button></div>`;
    $("#confirm-steal").addEventListener("click", () => {
      stealOneStar(currentPlayer(), findPlayer($("#manual-steal-target").value), "Control docente / override");
      elements.specialAction.classList.add("hidden");
    });
  }

  function skipChallenge() {
    if (!state.currentChallenge) return;
    if (state.currentChallenge.resolved) advanceTurn();
    else if (state.currentChallenge.landingCategory === "DUELO") resolveDuelOutcome("cancel");
    else resolveChallenge(false, { skipped: true });
  }

  /* ---------- Control docente global ---------- */
  function openTeacherDrawer() {
    elements.teacherDrawer.classList.add("open");
    elements.teacherDrawer.setAttribute("aria-hidden", "false");
    elements.drawerScrim.classList.remove("hidden");
    renderTeacherSelect();
    if (currentPlayer()) elements.teacherSelect.value = currentPlayer().id;
  }

  function closeTeacherDrawer() {
    elements.teacherDrawer.classList.remove("open");
    elements.teacherDrawer.setAttribute("aria-hidden", "true");
    elements.drawerScrim.classList.add("hidden");
  }

  function handleTeacherAction(event) {
    const button = event.target.closest("button[data-teacher]");
    if (!button || !state.players.length) return;
    const selected = findPlayer(elements.teacherSelect.value) || currentPlayer();
    const action = button.dataset.teacher;
    if (action === "star-plus") changeStars(selected, 1, "Premio manual docente", "gain");
    if (action === "star-minus") changeStars(selected, -1, "Ajuste manual docente", "loss");
    if (action === "shield-plus") setShield(selected, true, "Control docente");
    if (action === "shield-minus") setShield(selected, false, "Control docente");
    if (action === "move-plus") movePlayerManual(selected, 1);
    if (action === "move-minus") movePlayerManual(selected, -1);
    if (action === "duel") {
      const rival = selected.id !== currentPlayer().id ? selected : state.players.find((player) => player.id !== currentPlayer().id);
      closeTeacherDrawer();
      openDuel(rival, "teacher");
    }
    if (action === "skip") {
      addLog("skip", currentPlayer(), `${currentPlayer().name} pierde el turno`, "Control docente");
      closeTeacherDrawer();
      advanceTurn();
    }
    if (action === "next") { closeTeacherDrawer(); advanceTurn(); }
  }

  function movePlayerManual(player, amount) {
    player.position = (player.position + amount + DATA.board.length) % DATA.board.length;
    addLog("move", player, `${player.name} se mueve ${amount > 0 ? "+1" : "−1"}`, "Control docente");
    announceEvent(`${player.name} se mueve a la casilla ${player.position}.`, "neutral");
    renderBoard();
    renderPlayers();
    renderTurn();
    saveState();
  }

  /* ---------- Ronda final y ganador ---------- */
  function checkFinalRound(player) {
    if (state.finalRound || player.stars < 5) return;
    const triggerIndex = state.players.findIndex((item) => item.id === player.id);
    const ordered = [];
    for (let step = 1; step < state.players.length; step += 1) ordered.push(state.players[(triggerIndex + step) % state.players.length].id);
    state.finalRound = { triggerPlayerId: player.id, remaining: ordered };
    state.extraTurn = false;
    elements.finalMessage.textContent = `${player.name} llegó a 5 estrellas. Todas las demás personas tienen una última oportunidad.`;
    elements.finalTurns.innerHTML = ordered.map((id) => `<span class="final-turn-chip">${escapeHtml(findPlayer(id).name)} · 1 turno</span>`).join("");
    elements.finalOverlay.classList.remove("hidden");
    addLog("final", player, `Ronda final activada por ${player.name}`, `${player.stars} ★`);
    announceEvent(`${player.name} llega a 5 estrellas: empieza la ronda final.`, "duel");
    soundEffect("final");
    renderTurn();
    saveState();
  }

  function advanceTurn() {
    if (state.phase === "gameover" || !state.players.length) return;
    elements.overlay.classList.add("hidden");
    state.currentChallenge = null;
    if (state.finalRound) {
      const currentId = currentPlayer().id;
      state.finalRound.remaining = state.finalRound.remaining.filter((id) => id !== currentId);
      if (!state.finalRound.remaining.length) {
        declareWinner();
        return;
      }
      state.currentIndex = state.players.findIndex((player) => player.id === state.finalRound.remaining[0]);
    } else if (state.extraTurn) {
      state.extraTurn = false;
      announceEvent(`${currentPlayer().name} juega otra vez.`, "neutral");
    } else {
      state.currentIndex = (state.currentIndex + 1) % state.players.length;
    }
    state.phase = "ready";
    elements.diceMessage.textContent = "Todo listo para avanzar.";
    renderAll();
    saveState();
  }

  function declareWinner() {
    const sorted = [...state.players].sort((a, b) => b.stars - a.stars || b.position - a.position);
    const winner = sorted[0];
    const tied = sorted.length > 1 && sorted[0].stars === sorted[1].stars;
    state.phase = "gameover";
    state.winnerId = winner.id;
    localStorage.removeItem(STORAGE_KEY);
    elements.overlay.classList.add("hidden");
    elements.finalOverlay.classList.add("hidden");
    elements.winnerTitle.textContent = `¡Bravo, ${winner.name}!`;
    elements.winnerPawn.style.background = winner.color;
    elements.winnerScore.textContent = `${"★".repeat(Math.min(7, winner.stars))} · ${winner.stars}`;
    elements.winnerCopy.textContent = tied ? `Empate en estrellas: ganas por llegar más lejos, hasta la casilla ${winner.position}.` : `Con ${winner.stars} estrellas, conquistas La vida en español.`;
    elements.winnerOverlay.classList.remove("hidden");
    soundEffect("victory");
  }

  function updatePhaseControls() {
    const ready = state.phase === "ready";
    const resolution = state.phase === "resolution";
    elements.roll.disabled = !ready;
    elements.roll.classList.toggle("hidden", resolution);
    elements.sidebarNext.classList.toggle("hidden", !resolution);
  }

  /* ---------- Música y sonido ---------- */
  function ensureAudio() {
    if (audioContext) {
      if (audioContext.state === "suspended") audioContext.resume();
      return true;
    }
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      musicGain = audioContext.createGain();
      sfxGain = audioContext.createGain();
      musicGain.gain.value = state.musicMuted ? 0 : .12;
      sfxGain.gain.value = state.sfxMuted ? 0 : .85;
      musicGain.connect(audioContext.destination);
      sfxGain.connect(audioContext.destination);
      return true;
    } catch (_error) { return false; }
  }

  function startMusic() {
    if (!ensureAudio() || musicTimer) return;
    nextMusicTime = audioContext.currentTime + .05;
    musicStep = 0;
    musicTimer = window.setInterval(scheduleMusic, 120);
    scheduleMusic();
  }

  function stopMusic() {
    window.clearInterval(musicTimer);
    musicTimer = null;
    if (audioContext) { audioContext.close(); audioContext = null; musicGain = null; sfxGain = null; }
  }

  function scheduleMusic() {
    if (!audioContext || !musicGain) return;
    const stepDuration = 60 / 100 / 2;
    const chords = [
      [146.83, 174.61, 220, 261.63], [196, 246.94, 293.66, 349.23],
      [130.81, 164.81, 196, 246.94], [110, 138.59, 164.81, 196]
    ];
    const bass = [73.42, 98, 65.41, 55];
    while (nextMusicTime < audioContext.currentTime + .45) {
      const chordIndex = Math.floor(musicStep / 8) % chords.length;
      const local = musicStep % 8;
      const melodyOrder = [0, 2, 1, 3, 2, 1, 3, 2];
      musicPluck(chords[chordIndex][melodyOrder[local]], nextMusicTime, .22, local % 2 ? .025 : .035);
      if (local % 4 === 0) musicBass(bass[chordIndex], nextMusicTime, .48);
      if (local % 2 === 0) musicClick(nextMusicTime);
      nextMusicTime += stepDuration;
      musicStep = (musicStep + 1) % 32;
    }
  }

  function musicPluck(frequency, time, duration, volume) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency, time);
    filter.type = "lowpass";
    filter.frequency.value = 1450;
    gain.gain.setValueAtTime(.0001, time);
    gain.gain.exponentialRampToValueAtTime(volume, time + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    oscillator.connect(filter).connect(gain).connect(musicGain);
    oscillator.start(time); oscillator.stop(time + duration + .03);
  }

  function musicBass(frequency, time, duration) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine"; oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, time); gain.gain.exponentialRampToValueAtTime(.045, time + .025); gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    oscillator.connect(gain).connect(musicGain); oscillator.start(time); oscillator.stop(time + duration + .03);
  }

  function musicClick(time) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine"; oscillator.frequency.value = 720;
    gain.gain.setValueAtTime(.008, time); gain.gain.exponentialRampToValueAtTime(.0001, time + .028);
    oscillator.connect(gain).connect(musicGain); oscillator.start(time); oscillator.stop(time + .03);
  }

  function soundEffect(kind) {
    if (state.sfxMuted || !ensureAudio()) return;
    const patterns = {
      roll: [[130,.04],[185,.04],[145,.05]], move: [[245,.04]], correct: [[440,.07],[660,.11]], incorrect: [[220,.1],[165,.13]],
      star: [[470,.07],[700,.08],[930,.12]], loss: [[310,.08],[220,.14]], steal: [[360,.05],[540,.06],[760,.1]], shield: [[320,.07],[520,.15]],
      duel: [[160,.07],[245,.07],[390,.12]], final: [[300,.07],[450,.08],[680,.15]], victory: [[330,.09],[440,.09],[550,.1],[880,.24]], start: [[280,.07],[420,.08],[620,.11]]
    };
    const notes = patterns[kind] || patterns.move;
    let startAt = audioContext.currentTime;
    notes.forEach(([frequency, duration]) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = kind === "duel" ? "triangle" : "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, startAt); gain.gain.exponentialRampToValueAtTime(.05, startAt + .01); gain.gain.exponentialRampToValueAtTime(.0001, startAt + duration);
      oscillator.connect(gain).connect(sfxGain); oscillator.start(startAt); oscillator.stop(startAt + duration + .02);
      startAt += duration * .82;
    });
  }

  function toggleMusic() {
    state.musicMuted = !state.musicMuted;
    startMusic();
    if (musicGain) musicGain.gain.setTargetAtTime(state.musicMuted ? 0 : .12, audioContext.currentTime, .05);
    elements.music.classList.toggle("off", state.musicMuted);
    elements.music.setAttribute("aria-label", state.musicMuted ? "Activar música" : "Silenciar música");
    announceEvent(state.musicMuted ? "Música en pausa." : "Música activada.", "neutral");
    saveState();
  }

  function toggleSound() {
    state.sfxMuted = !state.sfxMuted;
    ensureAudio();
    if (sfxGain) sfxGain.gain.setTargetAtTime(state.sfxMuted ? 0 : .85, audioContext.currentTime, .03);
    elements.sound.classList.toggle("off", state.sfxMuted);
    elements.sound.setAttribute("aria-label", state.sfxMuted ? "Activar efectos" : "Silenciar efectos");
    announceEvent(state.sfxMuted ? "Efectos silenciados." : "Efectos activados.", "neutral");
    saveState();
  }

  /* ---------- Feedback visual ---------- */
  function announceEvent(message, tone = "gain") {
    eventQueue.push({ message, tone });
    if (!eventTimer) showNextEvent();
  }

  function showNextEvent() {
    if (!eventQueue.length) {
      eventTimer = null;
      elements.eventBanner.classList.add("hidden");
      return;
    }
    const event = eventQueue.shift();
    elements.eventBanner.textContent = event.message;
    elements.eventBanner.className = `event-banner ${event.tone}`;
    eventTimer = window.setTimeout(() => {
      elements.eventBanner.classList.add("hidden");
      eventTimer = window.setTimeout(showNextEvent, 120);
    }, 2100);
  }

  function animateStar(kind, fromPlayer, toPlayer) {
    window.requestAnimationFrame(() => {
      const fromRect = fromPlayer ? playerCardRect(fromPlayer) : { left: window.innerWidth / 2, top: 82, width: 0, height: 0 };
      const toRect = toPlayer ? playerCardRect(toPlayer) : { left: fromRect.left, top: -30, width: 0, height: 0 };
      const fromX = fromRect.left + fromRect.width / 2;
      const fromY = fromRect.top + fromRect.height / 2;
      const toX = toRect.left + toRect.width / 2;
      const toY = toRect.top + toRect.height / 2;
      const star = document.createElement("span");
      star.className = "flying-star";
      star.textContent = "★";
      star.style.setProperty("--from-x", `${fromX}px`); star.style.setProperty("--from-y", `${fromY}px`);
      star.style.setProperty("--to-x", `${toX}px`); star.style.setProperty("--to-y", `${toY}px`);
      star.style.setProperty("--mid-x", `${(fromX + toX) / 2}px`); star.style.setProperty("--mid-y", `${Math.min(fromY, toY) - 80}px`);
      elements.fx.appendChild(star);
      window.setTimeout(() => star.remove(), 950);
      if (kind !== "loss" && toPlayer) sprinkleForPlayer(toPlayer);
    });
  }

  function sprinkleForPlayer(player) {
    window.requestAnimationFrame(() => {
      const rect = playerCardRect(player);
      for (let index = 0; index < 10; index += 1) {
        const spark = document.createElement("span");
        spark.className = "spark";
        spark.style.setProperty("--x", `${rect.left + rect.width / 2}px`); spark.style.setProperty("--y", `${rect.top + rect.height / 2}px`);
        spark.style.setProperty("--dx", `${Math.cos(index * .72) * (35 + Math.random() * 30)}px`); spark.style.setProperty("--dy", `${Math.sin(index * .72) * (30 + Math.random() * 25)}px`);
        spark.style.setProperty("--spark", index % 2 ? "#f1b940" : "#8d68a6");
        elements.fx.appendChild(spark);
        window.setTimeout(() => spark.remove(), 820);
      }
    });
  }

  function pulsePlayer(player) {
    window.requestAnimationFrame(() => {
      const card = document.querySelector(`[data-player-card="${player.id}"]`);
      if (!card) return;
      card.animate([{ transform: "scale(1)" }, { transform: "scale(1.07)" }, { transform: "scale(1)" }], { duration: 500 });
    });
  }

  function playerCardRect(player) {
    const card = document.querySelector(`[data-player-card="${player.id}"]`);
    return card ? card.getBoundingClientRect() : { left: window.innerWidth - 150, top: 220, width: 0, height: 0 };
  }

  /* ---------- Utilidades ---------- */
  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch (_error) { announceEvent("El navegador no permitió la pantalla completa.", "neutral"); }
  }

  function handleKeyboard(event) {
    if (event.key === " " && state.phase === "ready" && !["INPUT", "SELECT", "BUTTON"].includes(document.activeElement.tagName)) {
      event.preventDefault(); rollDice();
    }
    if (event.key === "Escape") {
      if (elements.teacherDrawer.classList.contains("open")) closeTeacherDrawer();
      else if (!elements.overlay.classList.contains("hidden")) skipChallenge();
    }
  }

  function instructionFor(challenge) {
    if (challenge.landingCategory === "DUELO") return "Responded los dos; la persona docente elige quién gana.";
    const labels = {
      multiple: "Elige la respuesta correcta.", fill: "Escribe la respuesta correcta.", transformation: "Transforma la frase.",
      wordOrder: "Ordena las palabras.", matching: "Relaciona cada elemento.", oral: "Responde en voz alta.", boss: "Completa la misión oral."
    };
    return labels[challenge.type] || "Resuelve el reto.";
  }

  function taskModeLabel(challenge) {
    const labels = { multiple: "elige", fill: "completa", transformation: "transforma", wordOrder: "ordena", matching: "relaciona", oral: "reto oral", boss: "misión final", duel: "duelo" };
    return labels[challenge.type] || "desafío";
  }

  function friendlyCategory(key) {
    const labels = { INICIO: "Casa y comienzo", CONJUGA: "Conjugación", HAY: "Ciudad: hay / tiene", RUTINA: "Rutina", HORA: "La hora", MUNDO: "Nacionalidades", PERFECTO: "Pretérito perfecto", OBJETO: "Pronombres directos", LUGAR: "Lugar", EVENTO: "Carta de evento", DUELO: "Duelo", ROBO: "Robo", JEFE: "Castillo final" };
    return labels[key] || key || "Reto";
  }

  function logGlyph(kind) {
    return ({ gain: "+★", loss: "−★", steal: "↗", shield: "◆", duel: "×", final: "♛", move: "→", answer: "·", skip: "—", start: "●" })[kind] || "·";
  }

  function iconSvg(key) {
    const common = 'viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
    const shapes = {
      INICIO: '<path d="M7 23 24 8l17 15v18H29V29H19v12H7Z"/><path d="M17 14V8h7"/>',
      CONJUGA: '<path d="M8 10h32v23H22l-9 8 2-8H8Z"/><path d="M16 19h16M16 25h10"/>',
      HAY: '<path d="M8 22 24 9l16 13v19H8Z"/><path d="M17 41V29h14v12M13 24h22"/>',
      RUTINA: '<circle cx="24" cy="24" r="16"/><path d="M24 15v10l7 4M16 5l-6 5M32 5l6 5"/>',
      HORA: '<circle cx="24" cy="24" r="17"/><path d="M24 13v12l9 5"/><circle cx="24" cy="24" r="2" fill="currentColor"/>',
      MUNDO: '<circle cx="24" cy="24" r="18"/><path d="M6 24h36M24 6c6 6 8 12 8 18s-2 12-8 18c-6-6-8-12-8-18s2-12 8-18Z"/>',
      PERFECTO: '<path d="m24 5 4.4 12.5L41 22l-12.6 4.5L24 39l-4.4-12.5L7 22l12.6-4.5Z"/><path d="m36 7 1.5 4.5L42 13l-4.5 1.5L36 19l-1.5-4.5L30 13l4.5-1.5Z"/>',
      OBJETO: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="3" fill="currentColor"/><path d="m33 15 9-9M35 6h7v7"/>',
      LUGAR: '<path d="M38 21c0 11-14 21-14 21S10 32 10 21a14 14 0 1 1 28 0Z"/><circle cx="24" cy="21" r="5"/>',
      EVENTO: '<path d="M8 19h32v23H8Z"/><path d="M24 19v23M6 13h36v9H6Z"/><path d="M24 13c-9 0-12-3-10-7 3-5 10 3 10 7Zm0 0c9 0 12-3 10-7-3-5-10 3-10 7Z"/>',
      DUELO: '<path d="m9 9 30 30M39 9 9 39"/><path d="m8 31 9 9M31 8l9 9M8 17l9-9M31 40l9-9"/>',
      ROBO: '<path d="m9 35 19-19 7 7-19 19H9Z"/><path d="m28 16 3-8 4 4 6-3-3 8M13 12l2 3M8 20h4M35 34l3 3"/>',
      JEFE: '<path d="M8 18 15 7l9 11L33 7l7 11-4 22H12Z"/><path d="M12 31h24M18 25h12"/>'
    };
    return `<svg ${common} aria-hidden="true">${shapes[key] || shapes.CONJUGA}</svg>`;
  }

  function currentPlayer() { return state.players[state.currentIndex]; }
  function findPlayer(id) { return state.players.find((player) => player.id === id); }
  function wait(milliseconds) { return new Promise((resolve) => window.setTimeout(resolve, milliseconds)); }
  function shuffled(items) { return [...items].sort(() => Math.random() - .5); }
  function normalize(value) { return String(value).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[¿?¡!.,;:]/g, "").replace(/\s+/g, " "); }
  function stripHtml(value) { const holder = document.createElement("div"); holder.innerHTML = value; return holder.textContent || ""; }
  function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]); }

  init();
})();
