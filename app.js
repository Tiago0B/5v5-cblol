const roles = ["Top", "Jungle", "Mid", "Bot", "Support"];
const roleShort = { Top: "TOP", Jungle: "JNG", Mid: "MID", Bot: "ADC", Support: "SUP" };
const roleName = { Top: "topo", Jungle: "selva", Mid: "meio", Bot: "atirador", Support: "suporte" };
const data = window.CBLOL_DATA || { seasons: [] };
const PROFILE_KEY = "5v5-profile";

const completeRosters = data.seasons.flatMap((season) =>
  season.rosters
    .filter((roster) => roles.every((role) => roster.players.some((player) => player.role === role)))
    .map((roster) => ({ season, roster }))
);

const state = {
  screen: "menu",
  rolled: null,
  rollSpent: false,
  rerollsLeft: 3,
  picks: {},
  run: null,
  runMode: "manual",
  simSpeed: "normal",
  isRolling: false,
  quickDraft: false,
  profile: loadProfile(),
};

const els = {
  startBtn: document.querySelector("#startBtn"),
  randomBtn: document.querySelector("#randomBtn"),
  brand: document.querySelector(".brand"),
  menuBtn: document.querySelector("#menuBtn"),
  profileBtn: document.querySelector("#profileBtn"),
  infoBtn: document.querySelector("#infoBtn"),
  browseBtn: document.querySelector("#browseBtn"),
  profileForm: document.querySelector("#profileForm"),
  profilePlayerName: document.querySelector("#profilePlayerName"),
  profileTeamName: document.querySelector("#profileTeamName"),
  profileStats: document.querySelector("#profileStats"),
  historyList: document.querySelector("#historyList"),
  exportSaveBtn: document.querySelector("#exportSaveBtn"),
  importSaveBtn: document.querySelector("#importSaveBtn"),
  importSaveInput: document.querySelector("#importSaveInput"),
  resetAchievementsBtn: document.querySelector("#resetAchievementsBtn"),
  resetProfileBtn: document.querySelector("#resetProfileBtn"),
  achievementCount: document.querySelector("#achievementCount"),
  achievementList: document.querySelector("#achievementList"),
  achievementToast: document.querySelector("#achievementToast"),
  ratingFeedbackBtn: document.querySelector("#ratingFeedbackBtn"),
  ratingFeedbackModal: document.querySelector("#ratingFeedbackModal"),
  ratingFeedbackForm: document.querySelector("#ratingFeedbackForm"),
  ratingFeedbackCloseBtn: document.querySelector("#ratingFeedbackCloseBtn"),
  ratingFeedbackCancelBtn: document.querySelector("#ratingFeedbackCancelBtn"),
  ratingFeedbackStatus: document.querySelector("#ratingFeedbackStatus"),
  themeBtn: document.querySelector("#themeBtn"),
  themeMenu: document.querySelector("#themeMenu"),
  rollBtn: document.querySelector("#rollBtn"),
  rerollTeamBtn: document.querySelector("#rerollTeamBtn"),
  rerollYearBtn: document.querySelector("#rerollYearBtn"),
  rerollBox: document.querySelector("#rerollBox"),
  rerollCount: document.querySelector("#rerollCount"),
  rollPrompt: document.querySelector("#rollPrompt"),
  simulateBtn: document.querySelector("#simulateBtn"),
  playAgainBtn: document.querySelector("#playAgainBtn"),
  redoRunBtn: document.querySelector("#redoRunBtn"),
  goMenuBtn: document.querySelector("#goMenuBtn"),
  runActions: document.querySelector("#runActions"),
  runSeed: document.querySelector("#runSeed"),
  runSummary: document.querySelector("#runSummary"),
  runManualBtn: document.querySelector("#runManualBtn"),
  runAutoBtn: document.querySelector("#runAutoBtn"),
  runSpeedBtn: document.querySelector("#runSpeedBtn"),
  runMenuBtn: document.querySelector("#runMenuBtn"),
  nextMatchBtn: document.querySelector("#nextMatchBtn"),
  draftScreen: document.querySelector("#draftScreen"),
  screens: document.querySelectorAll("[data-screen]"),
  seasonTitle: document.querySelector("#seasonTitle"),
  rolledCard: document.querySelector("#rolledCard"),
  sourceLink: document.querySelector("#sourceLink"),
  eventCount: document.querySelector("#eventCount"),
  rosterCount: document.querySelector("#rosterCount"),
  playerCount: document.querySelector("#playerCount"),
  draftSlots: document.querySelector("#draftSlots"),
  teamAverage: document.querySelector("#teamAverage"),
  playerPool: document.querySelector("#playerPool"),
  poolTitle: document.querySelector("#poolTitle"),
  poolMeta: document.querySelector("#poolMeta"),
  resultBox: document.querySelector("#resultBox"),
  groupMatches: document.querySelector("#groupMatches"),
  standings: document.querySelector("#standings"),
  bracket: document.querySelector("#bracket"),
  searchInput: document.querySelector("#searchInput"),
  rosterList: document.querySelector("#rosterList"),
};

const themeLabels = {
  league: "League of Legends",
  cblol: "CBLOL",
  pain: "paiN Gaming",
  vks: "Vivo Keyd Stars",
  loud: "LOUD",
  furia: "FURIA",
  red: "RED Canids",
  fluxo: "Fluxo W7M",
  leviatan: "Leviatán",
  los: "LOS",
};

const SIM_DURATIONS = {
  normal: 8000,
  fast: 3200,
  ultra: 900,
};
const SIM_TICK_MS = 250;
const BALANCE = {
  minWinChance: 0.16,
  maxWinChance: 0.84,
  luckyComebackChance: 0.005,
  userPowerChaos: 4,
  opponentPowerChaos: 8,
};
const LUCKY_COMEBACK_CHANCE = BALANCE.luckyComebackChance;
const speedLabels = {
  normal: "Normal",
  fast: "Rápido",
  ultra: "Ultrarrápido",
};
const speedOrder = ["normal", "fast", "ultra"];
const achievementToastQueue = [];
const achievementToastState = { active: false, timer: null };

const championPools = {
  Top: ["Aatrox", "Ambessa", "Camille", "Gnar", "Gragas", "Jax", "K'Sante", "Ornn", "Renekton", "Rumble", "Sion", "Yone"],
  Jungle: ["Brand", "Jarvan IV", "Lee Sin", "Maokai", "Nocturne", "Pantheon", "Sejuani", "Skarner", "Vi", "Viego", "Wukong", "Xin Zhao"],
  Mid: ["Ahri", "Anivia", "Azir", "Galio", "Hwei", "LeBlanc", "Orianna", "Ryze", "Smolder", "Syndra", "Taliyah", "Yone"],
  Bot: ["Aphelios", "Ashe", "Caitlyn", "Ezreal", "Jhin", "Kai'Sa", "Kalista", "Lucian", "Miss Fortune", "Sivir", "Varus", "Xayah"],
  Support: ["Alistar", "Bard", "Braum", "Leona", "Lulu", "Nautilus", "Poppy", "Rakan", "Rell", "Renata Glasc", "Tahm Kench", "Thresh"],
};

const winCalls = [
  (player) => `É incrível, é o ${player} aparecendo na hora grande!`,
  (player) => `Olha o ${player}, olha o estrago, acabou o jogo!`,
  (player) => `${player} chamou a responsabilidade e decidiu no Rift.`,
  (player) => `Controle total do mapa com ${player} comandando a vitória.`,
  (player) => `Que execução bonita do ${player} na luta final.`,
  (player) => `${player} colocou o split nas costas e fechou a partida.`,
];

const lossCalls = [
  "Vamo calibrar o smite e respirar para a próxima.",
  "A chamada veio torta e o mapa cobrou caro.",
  "Tentou forçar, mas faltou dano na hora decisiva.",
  "O Barão virou novela triste para o nosso lado.",
  "Derrota dura, mas ainda tem split pela frente.",
  "Foi no detalhe, mas o detalhe ganhou a luta.",
];

const achievements = [
  { id: "first_run", group: "Progresso", name: "De Primeira", description: "Jogou pela primeira vez" },
  { id: "first_win", group: "Progresso", name: "Vitória!", description: "Ganhou a primeira partida" },
  { id: "first_title", group: "Progresso", name: "Campeão!", description: "Ganhou o primeiro título" },
  { id: "veteran", group: "Progresso", name: "Veterano", description: "Jogou 50 partidas" },
  { id: "legend", group: "Progresso", name: "Lenda", description: "Jogou 200 partidas" },
  { id: "rexpeita", group: "Progresso", name: "Rexpeita o Pai", description: "Ganhou 6 Campeonatos" },
  { id: "t1_brasileira", group: "Progresso", name: "T1 Brasileira", description: "Ganhou 15 Campeonatos" },
  { id: "perfect_run", group: "Runs", name: "Perfect Run", description: "Foi Campeão Invicto" },
  { id: "perfect_game", group: "Runs", name: "Perfect Game", description: "Ganhe um Jogo Perfeito" },
  { id: "lucky_us", group: "Runs", name: "Que Sorte a Nossa", description: "Ganhe um Jogo Perdido" },
  { id: "mvp_run", group: "Runs", name: "MVP!", description: "Tenha um jogador MVP em 90% dos jogos de um split campeão" },
  { id: "ilha_lendas", group: "Runs", name: "Ilha das Lendas", description: "Seja Campeão com 3 ou mais lendas" },
  { id: "ultra_fast", group: "Runs", name: "Ultra-rápido e Furioso", description: "Ganhe um jogo com 20 minutos ou menos" },
  { id: "reverse_sweep", group: "Runs", name: "Reverse Sweep", description: "Vença uma série após começar 0-2" },
  { id: "silver_scrapes", group: "Runs", name: "Silver Scrapes", description: "Seja campeão após vencer uma final por 3-2" },
  { id: "penakill", group: "Runs", name: "Pentakill", description: "Tenha cinco jogadores diferentes recebendo MVP no mesmo split" },
  { id: "winions", group: "Runs", name: "Winions", description: "Vença uma partida com mais de 50 minutos" },
  { id: "pain_tradicao", group: "Organizações", name: "Tradição Não é Moda", description: "Ganhe um Campeonato com 3 ou mais jogadores da paiN Gaming" },
  { id: "faz_o_l", group: "Organizações", name: "Faz o L", description: "Ganhe um campeonato com 3 ou mais jogadores da LOUD" },
  { id: "guerreiros", group: "Organizações", name: "Eu Quero Ouvir GUERREIROS!", description: "Ganhe um campeonato com 3 ou mais jogadores da Keyd" },
  { id: "ninjas", group: "Organizações", name: "A Ascensão dos Ninjas", description: "Ganhe um campeonato com 3 ou mais jogadores da KaBuM!" },
  { id: "lol_raiz", group: "Organizações", name: "LoL Raiz", description: "Ganhe um campeonato com 5 jogadores que atuaram antes de 2018" },
  { id: "exodia", group: "Elencos Históricos", name: "Exodia", description: "Ganhe um campeonato com 3 ou mais jogadores do Exodia" },
  { id: "nao_tem_como", group: "Elencos Históricos", name: "Não Tem Como", description: "Seja campeão com a LOUD 2022" },
  { id: "warriors", group: "Elencos Históricos", name: "Warriors", description: "Seja campeão com a paiN 2015" },
  { id: "brtt_titles", group: "Jogadores", name: "O Pai tá On", description: "Conquiste 5 títulos com brTT no time" },
  { id: "goat", group: "Jogadores", name: "O GOAT?", description: "Conquiste 10 títulos com o mesmo jogador" },
  { id: "revolta_titles", group: "Jogadores", name: "Calibrado", description: "Conquiste 5 títulos com Revolta no time" },
  { id: "robo_titles", group: "Jogadores", name: "Sou Pai de Coreano!", description: "Conquiste 5 títulos com Robo no time" },
  { id: "tinowns_titles", group: "Jogadores", name: "Que Sorte a Minha", description: "Conquiste 5 títulos com TinOwns no time" },
  { id: "takeshi_vices", group: "Jogadores", name: "TAKESHI", description: "Conquiste 5 vices com Takeshi no time" },
  { id: "duo_lec", group: "Jogadores", name: "Duo da Lec", description: "Seja campeão com TinOwns e Robo no time" },
  { id: "bot_gap", group: "Jogadores", name: "Bot Gap", description: "Seja campeão com brTT e Luci no time" },
  { id: "pai_filho", group: "Jogadores", name: "Pai e Filho", description: "Seja campeão com Kami e brTT no time" },
];

const legendPlayers = ["baiano", "mylon", "esa", "minerva", "brucer", "ranger", "tay", "dudstheboy"];
const exodiaPlayers = ["yang", "revolta", "tockers", "micao", "jockster"];
const pain2015Players = ["mylon", "sirt", "kami", "brtt", "dioud"];
const loud2022Players = ["robo", "croc", "tinowns", "route", "ceos"];

function unique(items) {
  return [...new Set(items)];
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}

function defaultProfile() {
  return { playerName: "", teamName: "Seu draft", runs: [], achievements: [] };
}

function loadProfile() {
  try {
    return { ...defaultProfile(), ...(JSON.parse(localStorage.getItem(PROFILE_KEY)) || {}) };
  } catch {
    return defaultProfile();
  }
}

function saveProfile() {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(state.profile));
  } catch {
    // Perfil local continua na sessão atual mesmo se o navegador bloquear storage.
  }
}

function profileTeamName() {
  return state.profile.teamName?.trim() || "Seu draft";
}

function profilePlayerName() {
  return state.profile.playerName?.trim() || "Jogador";
}

function allRunMatches(run) {
  return [
    ...(run.groupResults || []),
    ...(run.bracket?.series || []).flatMap((series) => series.games || []),
  ];
}

function runTotals(run) {
  const matches = allRunMatches(run);
  return {
    wins: matches.filter((match) => match.won).length,
    losses: matches.filter((match) => !match.won).length,
    mapsFor: matches.reduce((sum, match) => sum + match.scoreFor, 0),
    mapsAgainst: matches.reduce((sum, match) => sum + match.scoreAgainst, 0),
  };
}

function runStageLabel(run, totals) {
  if (run.champion === profileTeamName() || run.champion === "Seu draft") return "Campeão";
  if (!run.bracket || run.bracketStep < 0) return "Fase de grupos";
  const lastSeries = [...(run.bracket.series || [])].reverse().find((series) => series.games?.length);
  return lastSeries ? phaseLabel(lastSeries.round) : "Mata-mata";
}

function pickedNameKeys() {
  return pickedPlayers().map((pick) => normalizeKey(pick.name));
}

function pickedTeamKeys() {
  return pickedPlayers().map((pick) => normalizeKey(pick.team));
}

function countPickedTeam(teamKey) {
  return pickedTeamKeys().filter((team) => team.includes(teamKey)).length;
}

function countPickedNames(names) {
  const picked = pickedNameKeys();
  return names.filter((name) => picked.includes(normalizeKey(name))).length;
}

function pickedBeforeYear(year) {
  return pickedPlayers().every((pick) => Number((pick.season.match(/20\d{2}/) || [9999])[0]) < year);
}

function samePlayerTitleCount(playerKey) {
  return (state.profile.runs || []).filter((run) => (
    run.titles && (run.rosterKeys || []).includes(playerKey)
  )).length;
}

function unlockAchievement(id) {
  if (!Array.isArray(state.profile.achievements)) state.profile.achievements = [];
  if (state.profile.achievements.includes(id)) return;
  state.profile.achievements.push(id);
  saveProfile();
  const achievement = achievements.find((item) => item.id === id);
  if (achievement) queueAchievementToast(achievement);
}

function queueAchievementToast(achievement) {
  achievementToastQueue.push(achievement);
  if (!achievementToastState.active) showNextAchievementToast();
}

function showNextAchievementToast() {
  const achievement = achievementToastQueue.shift();
  if (!achievement) {
    achievementToastState.active = false;
    els.achievementToast.hidden = true;
    return;
  }
  achievementToastState.active = true;
  els.achievementToast.hidden = false;
  els.achievementToast.innerHTML = `
    <span>Conquista desbloqueada</span>
    <b>${escapeHtml(achievement.name)}</b>
    <small>${escapeHtml(achievement.description)}</small>
  `;
  clearTimeout(achievementToastState.timer);
  achievementToastState.timer = setTimeout(() => {
    showNextAchievementToast();
  }, 3600);
}

function evaluateProgressAchievements() {
  const savedRuns = state.profile.runs || [];
  const savedMatches = savedRuns.reduce((sum, item) => sum + item.wins + item.losses, 0);
  const savedWins = savedRuns.reduce((sum, item) => sum + item.wins, 0);
  const currentMatches = state.run ? allRunMatches(state.run) : [];
  const totalMatches = savedMatches + currentMatches.length;
  const totalWins = savedWins + currentMatches.filter((match) => match.won).length;

  if (totalMatches >= 1) unlockAchievement("first_run");
  if (totalWins >= 1) unlockAchievement("first_win");
  if (totalMatches >= 50) unlockAchievement("veteran");
  if (totalMatches >= 200) unlockAchievement("legend");
}

function evaluateMatchAchievements(matches) {
  matches.forEach((match) => {
    if (match.achievementsEvaluated) return;
    if (match.perfectGame) unlockAchievement("perfect_game");
    if (match.luckyWin) unlockAchievement("lucky_us");
    if (match.won && match.gameMinutes <= 20) unlockAchievement("ultra_fast");
    if (match.won && match.gameMinutes > 50) unlockAchievement("winions");
    match.achievementsEvaluated = true;
  });
  evaluateProgressAchievements();
  renderProfile();
}

function evaluateAchievements(entry, run) {
  const runs = state.profile.runs || [];
  const totalMatches = runs.reduce((sum, item) => sum + item.wins + item.losses, 0);
  const totalTitles = runs.filter((item) => item.titles).length;
  const allWins = runs.reduce((sum, item) => sum + item.wins, 0);
  const champion = entry.titles === 1;
  const matches = allRunMatches(run);
  const mvpCounts = matches.reduce((acc, match) => {
    const key = normalizeKey(match.mvp?.player || "");
    if (key) acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const maxMvpShare = matches.length ? Math.max(0, ...Object.values(mvpCounts)) / matches.length : 0;
  const series = run.bracket?.series || [];

  if (runs.length >= 1) unlockAchievement("first_run");
  if (allWins >= 1) unlockAchievement("first_win");
  if (totalTitles >= 1) unlockAchievement("first_title");
  if (totalMatches >= 50) unlockAchievement("veteran");
  if (totalMatches >= 200) unlockAchievement("legend");
  if (totalTitles >= 6) unlockAchievement("rexpeita");
  if (totalTitles >= 15) unlockAchievement("t1_brasileira");

  if (new Set(matches.map((match) => normalizeKey(match.mvp?.player || "")).filter(Boolean)).size >= 5) unlockAchievement("penakill");

  if (series.some((item) => item.winner?.id === "you" && item.games?.length === 5 && !item.games[0].won && !item.games[1].won)) unlockAchievement("reverse_sweep");

  if (!champion) return;

  if (entry.losses === 0) unlockAchievement("perfect_run");
  if (maxMvpShare >= 0.9) unlockAchievement("mvp_run");
  if (countPickedNames(legendPlayers) >= 3) unlockAchievement("ilha_lendas");
  if (series.some((item) => item.round === "Final" && item.winner?.id === "you" && item.games?.length === 5)) unlockAchievement("silver_scrapes");

  if (countPickedTeam("pain") >= 3) unlockAchievement("pain_tradicao");
  if (countPickedTeam("loud") >= 3) unlockAchievement("faz_o_l");
  if (pickedTeamKeys().filter((team) => team.includes("keyd") || team.includes("vks") || team.includes("vivo")).length >= 3) unlockAchievement("guerreiros");
  if (countPickedTeam("kabum") >= 3) unlockAchievement("ninjas");
  if (pickedBeforeYear(2018)) unlockAchievement("lol_raiz");

  if (countPickedNames(exodiaPlayers) >= 3) unlockAchievement("exodia");
  if (countPickedNames(loud2022Players) >= 5) unlockAchievement("nao_tem_como");
  if (countPickedNames(pain2015Players) >= 5) unlockAchievement("warriors");

  if (pickedNameKeys().includes("tinowns") && pickedNameKeys().includes("robo")) unlockAchievement("duo_lec");
  if (pickedNameKeys().includes("brtt") && pickedNameKeys().includes("luci")) unlockAchievement("bot_gap");
  if (pickedNameKeys().includes("kami") && pickedNameKeys().includes("brtt")) unlockAchievement("pai_filho");

  if (samePlayerTitleCount("brtt") >= 5) unlockAchievement("brtt_titles");
  if (samePlayerTitleCount("revolta") >= 5) unlockAchievement("revolta_titles");
  if (samePlayerTitleCount("robo") >= 5) unlockAchievement("robo_titles");
  if (samePlayerTitleCount("tinowns") >= 5) unlockAchievement("tinowns_titles");
  if ((state.profile.runs || []).filter((item) => !item.titles && normalizeKey(item.stage) === "final" && (item.rosterKeys || []).includes("takeshi")).length >= 5) unlockAchievement("takeshi_vices");
  if (Math.max(0, ...pickedNameKeys().map((name) => samePlayerTitleCount(name))) >= 10) unlockAchievement("goat");
}

function scrollToId(id) {
  document.querySelector(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function scrollAfterRender(target, block = "center") {
  requestAnimationFrame(() => {
    const node = typeof target === "string" ? document.querySelector(target) : target;
    node?.scrollIntoView({ behavior: "smooth", block });
  });
}

function scrollToCurrentRunMatch() {
  requestAnimationFrame(() => {
    const container = state.run?.phase === "knockout" ? els.bracket : els.groupMatches;
    const node = container?.querySelector(".run-match.active") || container?.querySelector(".run-match:last-child");
    node?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function scrollToNextMatchButton() {
  scrollAfterRender(els.nextMatchBtn, "end");
}

function setScreen(screen) {
  state.screen = screen;
  document.body.dataset.screen = screen;
  els.screens.forEach((node) => {
    node.hidden = node.dataset.screen !== screen;
  });
  if (location.hash !== `#${screen}`) {
    history.replaceState(null, "", `#${screen}`);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function storedTheme() {
  try {
    return localStorage.getItem("theme");
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Theme selection still works for the current session.
  }
}

function applyTheme(theme) {
  const choice = themeLabels[theme] ? theme : "league";
  document.body.classList.remove("dark");
  document.body.dataset.theme = choice;
  els.themeBtn.textContent = `Tema: ${themeLabels[choice]}`;
  saveTheme(choice);
}

function toggleThemeMenu() {
  const isOpen = !els.themeMenu.hidden;
  els.themeMenu.hidden = isOpen;
  els.themeBtn.setAttribute("aria-expanded", String(!isOpen));
}

function closeThemeMenu() {
  els.themeMenu.hidden = true;
  els.themeBtn.setAttribute("aria-expanded", "false");
}

function simulationDuration() {
  return state.runMode === "auto" ? 0 : SIM_DURATIONS[state.simSpeed];
}

function resolveUserGame(opponent) {
  const winner = playBo1(state.run.ourTeam, opponent);
  const normalWin = winner.id === "you";
  const luckyWin = !normalWin && Math.random() < LUCKY_COMEBACK_CHANCE;
  return { won: normalWin || luckyWin, luckyWin };
}

function renderRunControls() {
  const automatic = state.runMode === "auto";
  els.runManualBtn.classList.toggle("is-active", !automatic);
  els.runAutoBtn.classList.toggle("is-active", automatic);
  els.runManualBtn.setAttribute("aria-pressed", String(!automatic));
  els.runAutoBtn.setAttribute("aria-pressed", String(automatic));
  els.runSpeedBtn.textContent = `${speedLabels[state.simSpeed]} ▾`;
  els.runSpeedBtn.disabled = automatic;
}

function setRunMode(mode) {
  state.runMode = mode;
  if (mode === "auto") finishLiveSimulationNow();
  renderRunControls();
}

function cycleSimSpeed() {
  const index = speedOrder.indexOf(state.simSpeed);
  state.simSpeed = speedOrder[(index + 1) % speedOrder.length];
  renderRunControls();
}

function startDraft({ quickRoll = false, quickTeam = false } = {}) {
  clearLiveSimulation();
  state.rolled = null;
  state.rollSpent = false;
  state.rerollsLeft = 3;
  state.picks = {};
  state.run = null;
  state.quickDraft = quickTeam;
  els.resultBox.textContent = "";
  if (quickTeam) {
    fillQuickDraftPicks();
    els.resultBox.innerHTML = "<b>Draft rápido completo.</b> Você ainda tem 3 rerolls para sortear outro quinteto.";
    render();
    setScreen("draft");
    return;
  }
  render();
  setScreen("draft");
  if (quickRoll) rollRoster();
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function runSeed() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

function carryLine(won, opponentName) {
  const picks = pickedPlayers();
  const names = [];
  while (names.length < Math.min(3, picks.length)) {
    const name = randomItem(picks).name;
    if (!names.includes(name)) names.push(name);
  }
  return won
    ? `CARREGARAM ${names.join(", ")}`
    : `NEGADO POR ${opponentName}`;
}

function phaseLabel(phase) {
  const labels = {
    Quarterfinal: "QUARTAS",
    Semifinal: "SEMIFINAL",
    Final: "FINAL",
  };
  return labels[phase] || phase.toUpperCase();
}

function ordinal(number) {
  return `${number}º`;
}

function normalizeKey(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function clampRating(value) {
  return Math.max(60, Math.min(99, Math.round(value)));
}

const legendRatings = {
  brtt: 94,
  kami: 95,
  revolta: 94,
  tockers: 92,
  takeshi: 92,
  tinowns: 94,
  mylon: 92,
  robo: 95,
  micao: 91,
  yang: 90,
  jockster: 89,
  dynquedo: 91,
  dyNquedo: 91,
  ceos: 91,
  route: 91,
  croc: 91,
  titan: 90,
  ayu: 90,
  yampi: 89,
  nappon: 88,
  esa: 89,
  redbert: 89,
  dioud: 90,
  lep: 88,
  ranger: 89,
  rakin: 89,
  skeanz: 87,
  cariok: 89,
};

const championSplits = [
  ["CBLOL 2013", "paiN"],
  ["CBLOL 2014 Champions Series", "KaBuM"],
  ["CBLOL 2014 Regional Finals", "KaBuM"],
  ["CBLOL 2015 Split 1", "INTZ"],
  ["CBLOL 2015 Split 2", "paiN"],
  ["CBLOL 2016 Split 1", "INTZ"],
  ["CBLOL 2016 Split 2", "INTZ"],
  ["CBLOL 2017 Split 1", "RED"],
  ["CBLOL 2017 Split 2", "Team oNe"],
  ["CBLOL 2018 Split 1", "KaBuM"],
  ["CBLOL 2018 Split 2", "KaBuM"],
  ["CBLOL 2019 Split 1", "INTZ"],
  ["CBLOL 2019 Split 2", "Flamengo"],
  ["CBLOL 2020 Split 1", "KaBuM"],
  ["CBLOL 2020 Split 2", "INTZ"],
  ["CBLOL 2021 Split 1", "paiN"],
  ["CBLOL 2021 Split 2", "RED"],
  ["CBLOL 2022 Split 1", "RED"],
  ["CBLOL 2022 Split 2", "LOUD"],
  ["CBLOL 2023 Split 1", "LOUD"],
  ["CBLOL 2023 Split 2", "LOUD"],
  ["CBLOL 2024 Split 1", "LOUD"],
  ["CBLOL 2024 Split 2", "paiN"],
  ["CBLOL 2026 Cup", "LOUD"],
];

const peakRatings = [
  { name: "brtt", team: "paiN", season: "2015 Split 2", rating: 99 },
  { name: "kami", team: "paiN", season: "2015 Split 2", rating: 99 },
  { name: "kami", team: "paiN", season: "2013", rating: 99 },
  { name: "revolta", team: "INTZ", season: "2015 Split 1", rating: 99 },
  { name: "tinowns", team: "LOUD", season: "2023", rating: 99 },
  { name: "tinowns", team: "LOUD", season: "2024 Split 1", rating: 99 },
  { name: "robo", team: "LOUD", season: "2023", rating: 99 },
  { name: "robo", team: "LOUD", season: "2024 Split 1", rating: 99 },
  { name: "brtt", team: "Keyd", season: "2014", rating: 98 },
  { name: "tinowns", team: "KaBuM", season: "2014", rating: 98 },
  { name: "takeshi", team: "CNB", season: "2014", rating: 97 },
  { name: "tockers", team: "INTZ", season: "2015", rating: 97 },
  { name: "tockers", team: "INTZ", season: "2016", rating: 97 },
  { name: "mylon", team: "paiN", season: "2015 Split 2", rating: 97 },
  { name: "mylon", team: "Keyd", season: "2014", rating: 96 },
  { name: "micao", team: "INTZ", season: "2016", rating: 96 },
  { name: "route", team: "LOUD", season: "2023", rating: 97 },
  { name: "croc", team: "LOUD", season: "2023", rating: 97 },
  { name: "ceos", team: "LOUD", season: "2023", rating: 97 },
];

const manualRatings = [
  { name: "sirt", team: "paiN", season: "2015 Split 1", rating: 87 },
  { name: "sirt", team: "paiN", season: "2015 Split 2", rating: 90 },
  { name: "dioud", team: "paiN", season: "2015 Split 1", rating: 82 },
  { name: "dioud", team: "paiN", season: "2015 Split 2", rating: 85 },
  { name: "picoca", team: "paiN", season: "2016 Split 1", rating: 60 },
];

function stableVariation(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 9973;
  }
  return (hash % 7) - 3;
}

function isChampionSplit(team, season) {
  return championSplits.some(([split, champion]) => (
    season.includes(split) && normalizeKey(team).includes(normalizeKey(champion))
  ));
}

function peakOverride(playerName, team, season) {
  const playerKey = normalizeKey(playerName);
  const teamKey = normalizeKey(team);
  return [...manualRatings, ...peakRatings].find((peak) => (
    playerKey === normalizeKey(peak.name)
    && teamKey.includes(normalizeKey(peak.team))
    && season.includes(peak.season)
  ));
}

function playerRating(player, team = player.team, season = player.season) {
  const override = peakOverride(player.name, team, season);
  if (override) return override.rating;

  const nameKey = normalizeKey(player.name);
  const teamKey = normalizeKey(team);
  const year = Number((season.match(/20\d{2}/) || [2018])[0]);
  let rating = 70;

  if (legendRatings[nameKey]) {
    rating = Math.max(rating, legendRatings[nameKey]);
  }
  if (isChampionSplit(team, season)) rating += 5;
  if (["pain", "intz", "kabum", "loud", "red", "keyd", "flamengo"].some((key) => teamKey.includes(key))) rating += 3;
  if (year >= 2021) rating += 1;
  if (player.flag && player.flag.toLowerCase() === "kr") rating += 1;
  rating += stableVariation(`${player.name}-${team}-${season}-${player.role}`);

  return Math.min(98, clampRating(rating));
}

function rosterAverageRating(entry) {
  const ratedPlayers = entry.roster.players.filter((player) => roles.includes(player.role));
  const total = ratedPlayers.reduce((sum, player) => sum + playerRating(player, entry.roster.team, entry.season.label), 0);
  return total / Math.max(1, ratedPlayers.length);
}

function openRoles() {
  return roles.filter((role) => !state.picks[role]);
}

function draftComplete() {
  return roles.every((role) => state.picks[role]);
}

function pickedPlayers() {
  return roles.map((role) => state.picks[role]).filter(Boolean);
}

function teamAverageRating() {
  const picks = pickedPlayers();
  const total = picks.reduce((sum, pick) => sum + (pick.rating || playerRating(pick)), 0);
  return Math.round(total / Math.max(1, picks.length));
}

function isPlayerAlreadyPicked(player) {
  const playerKey = normalizeKey(player.name);
  return pickedPlayers().some((pick) => normalizeKey(pick.name) === playerKey);
}

function rosterKey(entry) {
  return `${entry.season.label}-${entry.roster.team}`;
}

function rolledHasNoAvailablePlayers() {
  if (!state.rolled || state.rollSpent || draftComplete()) return false;
  return rosterPlayersForDraft().every((player) => (
    state.picks[player.role] || isPlayerAlreadyPicked(player)
  ));
}

function differentRoster(candidates = completeRosters) {
  if (!state.rolled) return randomItem(candidates);
  const current = rosterKey(state.rolled);
  const filtered = candidates.filter((entry) => rosterKey(entry) !== current);
  return randomItem(filtered.length ? filtered : candidates);
}

function spendRerollIfNeeded() {
  if (draftComplete()) return false;
  const freeBlockedReroll = rolledHasNoAvailablePlayers();
  if (state.rolled && !state.rollSpent && state.rerollsLeft <= 0 && !freeBlockedReroll) {
    els.resultBox.innerHTML = "<b>Sem rerolls restantes.</b> Escolha um jogador deste elenco.";
    renderPool();
    renderRolledRoster();
    renderRollControls();
    return false;
  }
  if (state.rolled && !state.rollSpent && !freeBlockedReroll) {
    state.rerollsLeft -= 1;
  }
  return true;
}

function applyRolledRoster(entry) {
  state.rolled = entry;
  state.rollSpent = false;
  state.run = null;
  els.resultBox.textContent = "";
  render();
  setScreen("draft");
}

function animateRolledRoster(finalEntry, candidates = completeRosters) {
  state.isRolling = true;
  state.run = null;
  els.resultBox.innerHTML = "<b>Rolando...</b>";
  setScreen("draft");
  renderRollControls();

  const previewPool = candidates.length ? candidates : completeRosters;
  const startedAt = Date.now();
  const tick = () => {
    state.rolled = randomItem(previewPool);
    state.rollSpent = false;
    renderRolledRoster();
    renderPool();
  };
  tick();
  const timer = setInterval(() => {
    tick();
    if (Date.now() - startedAt >= 1000) {
      clearInterval(timer);
      state.isRolling = false;
      applyRolledRoster(finalEntry);
    }
  }, 90);
}

function rollRoster() {
  if (state.isRolling) return;
  if (draftComplete()) return;
  if (!spendRerollIfNeeded()) return;
  const finalEntry = differentRoster();
  animateRolledRoster(finalEntry);
}

function rerollTeam() {
  if (state.isRolling) return;
  if (draftComplete()) return;
  if (!spendRerollIfNeeded()) return;
  const candidates = state.rolled
    ? completeRosters.filter((entry) => entry.roster.team !== state.rolled.roster.team)
    : completeRosters;
  const finalEntry = differentRoster(candidates);
  animateRolledRoster(finalEntry, candidates);
}

function rerollYear() {
  if (state.isRolling) return;
  if (draftComplete()) return;
  if (!spendRerollIfNeeded()) return;
  const candidates = state.rolled
    ? completeRosters.filter((entry) => entry.roster.team === state.rolled.roster.team && entry.season.label !== state.rolled.season.label)
    : completeRosters;
  const pool = candidates.length ? candidates : completeRosters;
  const finalEntry = differentRoster(pool);
  animateRolledRoster(finalEntry, pool);
}

function rosterPlayersForDraft() {
  if (!state.rolled) return [];
  return state.rolled.roster.players
    .filter((player) => roles.includes(player.role))
    .map((player) => ({
      ...player,
      team: state.rolled.roster.team,
      season: state.rolled.season.label,
      source: state.rolled.season.source,
      rating: playerRating(player, state.rolled.roster.team, state.rolled.season.label),
    }));
}

function playerFromEntry(entry, player) {
  return {
    ...player,
    team: entry.roster.team,
    season: entry.season.label,
    source: entry.season.source,
    rating: playerRating(player, entry.roster.team, entry.season.label),
  };
}

function quickDraftCandidateForRole(role, pickedKeys, blockedRosterKeys = new Set()) {
  const candidates = completeRosters
    .filter((entry) => !blockedRosterKeys.has(rosterKey(entry)))
    .flatMap((entry) => entry.roster.players
      .filter((player) => player.role === role && !pickedKeys.has(normalizeKey(player.name)))
      .map((player) => ({ entry, player: playerFromEntry(entry, player) })));
  return randomItem(candidates.length ? candidates : completeRosters.flatMap((entry) => entry.roster.players
    .filter((player) => player.role === role && !pickedKeys.has(normalizeKey(player.name)))
    .map((player) => ({ entry, player: playerFromEntry(entry, player) }))));
}

function fillQuickDraftPicks() {
  state.picks = {};
  const pickedKeys = new Set();
  const blockedRosterKeys = new Set();
  roles.forEach((role) => {
    const candidate = quickDraftCandidateForRole(role, pickedKeys, blockedRosterKeys);
    if (!candidate) return;
    state.picks[role] = candidate.player;
    pickedKeys.add(normalizeKey(candidate.player.name));
    blockedRosterKeys.add(rosterKey(candidate.entry));
  });
  const firstPick = roles.map((role) => state.picks[role]).find(Boolean);
  const firstEntry = firstPick
    ? completeRosters.find((entry) => entry.roster.team === firstPick.team && entry.season.label === firstPick.season)
    : differentRoster();
  state.rolled = firstEntry || differentRoster();
  state.rollSpent = false;
  state.run = null;
}

function rerollQuickDraftTeam() {
  if (!state.quickDraft || state.isRolling || state.rerollsLeft <= 0) return;
  state.rerollsLeft -= 1;
  fillQuickDraftPicks();
  els.resultBox.innerHTML = state.rerollsLeft
    ? `<b>Quinteto trocado.</b> Ainda restam ${state.rerollsLeft} rerolls.`
    : "<b>Quinteto travado.</b> Sem rerolls restantes.";
  render();
  setScreen("draft");
}

function pickPlayer(player) {
  if (state.rollSpent) return;
  if (state.picks[player.role]) return;
  if (isPlayerAlreadyPicked(player)) return;
  state.picks[player.role] = player;
  state.rollSpent = true;
  clearLiveSimulation();
  state.run = null;
  els.resultBox.innerHTML = draftComplete()
    ? "<b>Elenco completo.</b> Comece a fase de grupos quando quiser."
    : `<b>${escapeHtml(player.name)} travado.</b> Role de novo e complete ${openRoles().map((role) => roleShort[role]).join(", ")}.`;
  renderRolledRoster();
  renderRollControls();
  renderDraft();
  renderPool();
  renderTournament();
}

function clearPick(role) {
  delete state.picks[role];
  clearLiveSimulation();
  state.run = null;
  els.resultBox.textContent = "";
  renderRolledRoster();
  renderRollControls();
  renderDraft();
  renderPool();
  renderTournament();
}

function resetDraft() {
  state.picks = {};
  state.rollSpent = false;
  state.rerollsLeft = 3;
  clearLiveSimulation();
  state.run = null;
  els.resultBox.textContent = "";
  render();
}

function render() {
  renderRunControls();
  renderProfile();
  renderStats();
  renderRolledRoster();
  renderRollControls();
  renderDraft();
  renderPool();
  renderTournament();
  renderBrowser();
}

function renderProfile() {
  els.profilePlayerName.value = state.profile.playerName || "";
  els.profileTeamName.value = state.profile.teamName === "Seu draft" ? "" : (state.profile.teamName || "");

  const runs = state.profile.runs || [];
  const titles = runs.filter((run) => run.champion === run.teamName).length;
  const best = [...runs].sort((a, b) => (
    b.titles - a.titles
    || b.wins - a.wins
    || b.mapsFor - a.mapsFor
    || a.losses - b.losses
  ))[0];
  const mvpCounts = runs.reduce((acc, run) => {
    const mvps = run.ownMvps?.length ? run.ownMvps : [];
    mvps.forEach((mvp) => {
      acc[mvp] = (acc[mvp] || 0) + 1;
    });
    return acc;
  }, {});
  const favoriteMvps = Object.entries(mvpCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  els.profileStats.innerHTML = `
    <div><span>${escapeHtml(profilePlayerName())}</span><small>jogador</small></div>
    <div><span>${escapeHtml(profileTeamName())}</span><small>time</small></div>
    <div><span>${runs.length}</span><small>splits</small></div>
    <div><span>${titles}</span><small>títulos</small></div>
    <div><span>${best ? escapeHtml(best.stage) : "—"}</span><small>melhor campanha</small></div>
    <div><span>${favoriteMvps[0] ? escapeHtml(favoriteMvps[0][0]) : "—"}</span><small>MVP favorito</small></div>
  `;

  els.historyList.innerHTML = runs.length
    ? runs.slice(0, 8).map((run) => `
      <article class="history-card">
        <b>${escapeHtml(run.stage)}</b>
        <span>${escapeHtml(run.teamName)} · ${run.wins}-${run.losses}</span>
        <em>Campeão: ${escapeHtml(run.champion || "—")}</em>
        <small>MVP: ${escapeHtml(run.mvp || "—")}</small>
      </article>
    `).join("")
    : `<div class="empty-panel">Nenhum split salvo ainda.</div>`;

  const unlocked = new Set(state.profile.achievements || []);
  els.achievementCount.textContent = `${unlocked.size}/${achievements.length}`;
  const groups = unique(achievements.map((achievement) => achievement.group));
  els.achievementList.innerHTML = groups.map((group) => {
    const items = achievements.filter((achievement) => achievement.group === group);
    const groupUnlocked = items.filter((achievement) => unlocked.has(achievement.id)).length;
    return `
      <section class="achievement-group">
        <div class="achievement-group-head">
          <b>${escapeHtml(group)}</b>
          <span>${groupUnlocked}/${items.length}</span>
        </div>
        <div class="achievement-grid">
          ${items.map((achievement) => `
            <article class="achievement-card ${unlocked.has(achievement.id) ? "unlocked" : "locked"}">
              <span>⌁</span>
              <b>${escapeHtml(achievement.name)}</b>
              <small>${escapeHtml(achievement.description)}</small>
            </article>
          `).join("")}
        </div>
      </section>
    `;
  }).join("");
}

function recordFinishedRun() {
  const run = state.run;
  if (!run || !run.finished || run.savedToProfile) return;
  const totals = runTotals(run);
  const teamName = profileTeamName();
  const champion = run.champion === "Seu draft" ? teamName : run.champion;
  const mvp = run.tournamentMvp?.player || tournamentMvp()?.player || "";
  const ownMvps = (run.mvpLog || [])
    .filter((item) => item.side === "you")
    .map((item) => item.player);
  const entry = {
    id: `${Date.now()}-${run.seed}`,
    date: new Date().toISOString(),
    seed: run.seed,
    playerName: profilePlayerName(),
    teamName,
    champion,
    mvp,
    ownMvps,
    stage: runStageLabel({ ...run, champion }, totals),
    titles: champion === teamName ? 1 : 0,
    average: teamAverageRating(),
    roster: pickedPlayers().map((pick) => `${roleShort[pick.role]} ${pick.name}`),
    rosterKeys: pickedNameKeys(),
    ...totals,
  };
  state.profile.runs = [entry, ...(state.profile.runs || [])].slice(0, 50);
  run.savedToProfile = true;
  saveProfile();
  evaluateAchievements(entry, run);
  renderProfile();
}

function resetAchievements() {
  state.profile.achievements = [];
  saveProfile();
  renderProfile();
  els.achievementToast.hidden = true;
  achievementToastQueue.length = 0;
  achievementToastState.active = false;
  clearTimeout(achievementToastState.timer);
}

function resetProfile() {
  state.profile = defaultProfile();
  saveProfile();
  renderProfile();
  els.achievementToast.hidden = true;
  achievementToastQueue.length = 0;
  achievementToastState.active = false;
  clearTimeout(achievementToastState.timer);
}

function exportSave() {
  const payload = {
    game: "5v5",
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: state.profile,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `5v5-save-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function importSave(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const parsed = JSON.parse(String(reader.result || "{}"));
      const profile = parsed.profile || parsed;
      if (!profile || !Array.isArray(profile.runs) || !Array.isArray(profile.achievements)) {
        throw new Error("save invalido");
      }
      state.profile = { ...defaultProfile(), ...profile };
      saveProfile();
      renderProfile();
      els.resultBox.innerHTML = "<b>Save importado.</b> Perfil, histórico e conquistas foram restaurados.";
      setScreen("profile");
    } catch {
      els.resultBox.innerHTML = "<b>Não consegui importar esse save.</b> Use um arquivo JSON exportado pelo 5v5.";
    } finally {
      els.importSaveInput.value = "";
    }
  });
  reader.readAsText(file);
}

function renderStats() {
  els.eventCount.textContent = data.seasons.length;
  els.rosterCount.textContent = completeRosters.length;
  els.playerCount.textContent = data.seasons.reduce((sum, season) => (
    sum + season.rosters.reduce((inner, roster) => inner + roster.players.length, 0)
  ), 0);
}

function renderRolledRoster() {
  if (!state.rolled) {
    els.seasonTitle.textContent = "Pronto para rolar";
    els.sourceLink.href = "https://lol.fandom.com/wiki/CBLOL";
    els.rolledCard.innerHTML = "<p>Role o dado para revelar um elenco.</p>";
    els.rollBtn.disabled = false;
    els.rollBtn.title = "Rolar elenco";
    els.rollBtn.setAttribute("aria-label", "Rolar elenco");
    return;
  }

  const { season, roster } = state.rolled;
  const starters = roles.map((role) => roster.players.find((player) => player.role === role)).filter(Boolean);
  els.seasonTitle.textContent = `${roster.team}`;
  els.sourceLink.href = season.source;
  els.rolledCard.innerHTML = `
    <h3>${escapeHtml(roster.team)}</h3>
    <p>${escapeHtml(season.label)}</p>
    <div class="mini-list">
      ${starters.map((player) => `
        <span>
          <b>${roleShort[player.role]}</b>
          <em>${escapeHtml(player.name)}</em>
          <strong>${playerRating(player, roster.team, season.label)}</strong>
        </span>
      `).join("")}
    </div>
  `;
}

function renderRollControls() {
  els.draftScreen.classList.toggle("quick-draft", state.quickDraft);
  document.querySelector("#rollBox").classList.toggle("complete", draftComplete());
  document.querySelector("#rollBox").classList.toggle("rolling", state.isRolling);
  document.querySelector("#rollBox").classList.toggle("blocked-roll", rolledHasNoAvailablePlayers());

  if (state.isRolling) {
    els.rollPrompt.textContent = "Rolando elenco...";
    els.rollBtn.hidden = true;
    els.rollBtn.disabled = true;
    els.rollBtn.textContent = "Rolando";
    els.rollBtn.title = "Rolando elenco";
    els.rollBtn.setAttribute("aria-label", "Rolando elenco");
    els.rerollBox.hidden = false;
    els.rerollCount.textContent = `Rerolls: ${state.rerollsLeft}`;
    els.rerollTeamBtn.disabled = true;
    els.rerollYearBtn.disabled = true;
    return;
  }

  if (state.quickDraft) {
    els.rollPrompt.textContent = `Começar rápido · ${state.rerollsLeft} reroll${state.rerollsLeft === 1 ? "" : "s"} de quinteto`;
    els.rollBtn.hidden = false;
    els.rollBtn.disabled = state.rerollsLeft <= 0;
    els.rollBtn.textContent = state.rerollsLeft > 0 ? "Outro quinteto 🎲" : "Travado";
    els.rollBtn.title = state.rerollsLeft > 0 ? "Rerrolar outro quinteto" : "Sem rerolls restantes";
    els.rollBtn.setAttribute("aria-label", els.rollBtn.title);
    els.rerollBox.hidden = true;
    els.rerollCount.textContent = `Rerolls: ${state.rerollsLeft}`;
    els.rerollTeamBtn.disabled = true;
    els.rerollYearBtn.disabled = true;
    return;
  }

  if (draftComplete()) {
    els.rollPrompt.textContent = "Elenco completo";
    els.rollBtn.hidden = false;
    els.rollBtn.disabled = true;
    els.rollBtn.textContent = "Travado";
    els.rollBtn.title = "Elenco completo";
    els.rollBtn.setAttribute("aria-label", "Elenco completo");
    els.rerollBox.hidden = false;
    els.rerollCount.textContent = `Rerolls: ${state.rerollsLeft}`;
    els.rerollTeamBtn.disabled = true;
    els.rerollYearBtn.disabled = true;
    els.rerollTeamBtn.title = "Elenco completo";
    els.rerollYearBtn.title = "Elenco completo";
    return;
  }

  const noAvailablePlayers = rolledHasNoAvailablePlayers();
  const lockedWithoutRerolls = Boolean(state.rolled && !state.rollSpent && state.rerollsLeft <= 0 && !noAvailablePlayers);
  const canNormalRoll = !state.rolled || state.rollSpent;
  els.rollPrompt.textContent = state.rolled
    ? (state.rollSpent ? "Role para o próximo jogador" : (noAvailablePlayers ? "Sem opções neste elenco" : "Não curtiu?"))
    : "Role para sortear um elenco do CBLOL";
  els.rollBtn.hidden = !canNormalRoll;
  els.rollBtn.disabled = false;
  els.rollBtn.textContent = "Rolar 🎲";
  els.rollBtn.title = state.rolled ? "Rolar próximo elenco" : "Rolar elenco";
  els.rollBtn.setAttribute("aria-label", els.rollBtn.title);
  els.rerollBox.hidden = canNormalRoll;
  els.rerollCount.textContent = noAvailablePlayers ? `Reroll livre · ${state.rerollsLeft} restantes` : `Rerolls: ${state.rerollsLeft}`;
  els.rerollTeamBtn.disabled = lockedWithoutRerolls;
  els.rerollYearBtn.disabled = lockedWithoutRerolls;
  els.rerollTeamBtn.title = noAvailablePlayers
    ? "Sem jogadores disponíveis: reroll livre"
    : (lockedWithoutRerolls ? "Sem rerolls restantes" : "Rerrolar outro time");
  els.rerollYearBtn.title = noAvailablePlayers
    ? "Sem jogadores disponíveis: reroll livre"
    : (lockedWithoutRerolls ? "Sem rerolls restantes" : "Rerrolar outro ano");
}

function renderDraft() {
  els.draftSlots.innerHTML = roles.map((role) => {
    const pick = state.picks[role];
    return `
      <div class="slot ${pick ? "filled" : ""}" data-role="${role}">
        <span class="role-watermark" aria-hidden="true"></span>
        <strong>${roleShort[role]}</strong>
        <button type="button" data-clear-role="${role}" ${state.quickDraft ? "disabled" : ""} aria-label="${pick ? `Limpar ${roleShort[role]}` : `${roleShort[role]} vazio`}">
          ${pick ? `
            <span class="picked-name">${escapeHtml(pick.name)}</span>
            <span class="picked-team">${escapeHtml(pick.team)} · ${escapeHtml(pick.season)}</span>
            <span class="picked-rating">${pick.rating || playerRating(pick)}</span>
          ` : `<span class="empty">Role e escolha ${roleName[role]}</span>`}
        </button>
      </div>
    `;
  }).join("");

  els.draftSlots.querySelectorAll("[data-clear-role]").forEach((button) => {
    button.addEventListener("click", () => {
      if (state.quickDraft) return;
      if (state.picks[button.dataset.clearRole]) clearPick(button.dataset.clearRole);
    });
  });

  if (draftComplete()) {
    els.teamAverage.innerHTML = `
      <span>Média do time</span>
      <strong>${teamAverageRating()}</strong>
    `;
  } else {
    els.teamAverage.innerHTML = "";
  }
}

function renderPool() {
  if (state.quickDraft) {
    els.poolTitle.textContent = "Elenco completo";
    els.poolMeta.textContent = `${state.rerollsLeft} reroll${state.rerollsLeft === 1 ? "" : "s"} de quinteto`;
    els.playerPool.innerHTML = `<div class="empty-panel">Use o botão de rolagem para sortear outro quinteto completo ou comece a fase de grupos.</div>`;
    return;
  }

  const pool = rosterPlayersForDraft();
  const available = pool.filter((player) => !state.picks[player.role] && !isPlayerAlreadyPicked(player));
  const noAvailablePlayers = state.rolled && !state.rollSpent && available.length === 0 && !draftComplete();
  els.poolTitle.textContent = draftComplete()
    ? "Elenco completo"
    : (state.rolled ? (state.rollSpent ? "Rolagem usada" : "Escolha um jogador") : "Nenhum elenco rolado");
  els.poolMeta.textContent = draftComplete()
    ? `Média ${teamAverageRating()}`
    : (state.rolled
      ? (state.rollSpent
        ? "Role de novo"
        : (noAvailablePlayers
          ? `Sem opções · reroll livre`
          : `${state.rerollsLeft} reroll${state.rerollsLeft === 1 ? "" : "s"} restante${state.rerollsLeft === 1 ? "" : "s"}`))
      : "Role primeiro");

  if (!state.rolled) {
    els.playerPool.innerHTML = `<div class="empty-panel">Aperte o dado para revelar um elenco.</div>`;
    return;
  }

  if (noAvailablePlayers) {
    els.playerPool.innerHTML = `
      <div class="empty-panel blocked-roster">
        <b>Sem opções válidas neste elenco.</b>
        <span>Todas as posições possíveis já estão preenchidas ou o jogador já foi escolhido. Use o reroll livre.</span>
      </div>
    `;
    return;
  }

  els.playerPool.innerHTML = pool.map((player, index) => {
    const roleTaken = Boolean(state.picks[player.role]);
    const playerTaken = isPlayerAlreadyPicked(player);
    const disabled = state.isRolling || draftComplete() || roleTaken || playerTaken || state.rollSpent;
    const disabledReason = playerTaken ? "Já escolhido" : (roleTaken ? "Posição preenchida" : player.flag || "CBLOL");
    return `
      <button class="player-card" type="button" data-index="${index}" ${disabled ? "disabled" : ""}>
        <strong>${roleShort[player.role]}</strong>
        <span>${escapeHtml(player.name)}</span>
        <b class="player-rating">${player.rating}</b>
        <em>${state.isRolling ? "Rolando..." : (state.rollSpent ? "Role de novo" : disabledReason)}</em>
      </button>
    `;
  }).join("");

  els.playerPool.querySelectorAll(".player-card").forEach((card) => {
    card.addEventListener("click", () => pickPlayer(pool[Number(card.dataset.index)]));
  });
}

function rosterPower(picks) {
  const averageRating = picks.reduce((sum, pick) => sum + (pick.rating || playerRating(pick)), 0) / Math.max(1, picks.length);
  const sameTeamMax = Math.max(...Object.values(
    picks.reduce((acc, pick) => ({ ...acc, [pick.team]: (acc[pick.team] || 0) + 1 }), {})
  ));
  const era = picks.reduce((sum, pick) => {
    const year = Number((pick.season.match(/20\d{2}/) || [2018])[0]);
    return sum + Math.min(10, Math.max(1, year - 2011));
  }, 0) / picks.length;
  const nationalityMix = unique(picks.map((pick) => pick.flag || "BR")).length;
  return 35 + averageRating * 0.72 + sameTeamMax * 3 + era * 0.9 + nationalityMix * 1.4 + Math.random() * BALANCE.userPowerChaos;
}

function makeOpponent(exclude = []) {
  const used = new Set(exclude);
  let candidate = randomItem(completeRosters);
  let guard = 0;
  while (used.has(`${candidate.season.label}-${candidate.roster.team}`) && guard < 60) {
    candidate = randomItem(completeRosters);
    guard += 1;
  }
  const starters = roles.map((role) => {
    const player = candidate.roster.players.find((item) => item.role === role) || { name: roleShort[role], role, flag: "BR" };
    return {
      ...player,
      team: candidate.roster.team,
      season: candidate.season.label,
      rating: playerRating(player, candidate.roster.team, candidate.season.label),
    };
  });
  return {
    id: `${candidate.season.label}-${candidate.roster.team}`,
    name: `${candidate.roster.team} ${candidate.season.year}`,
    team: candidate.roster.team,
    label: candidate.season.label,
    roster: starters,
    power: 38 + rosterAverageRating(candidate) * 0.72 + Math.random() * BALANCE.opponentPowerChaos + (candidate.season.year - 2012) * 0.28,
    points: 0,
    wins: 0,
    losses: 0,
  };
}

function playBo1(teamA, teamB) {
  const rawChance = teamA.power / (teamA.power + teamB.power);
  const chance = Math.max(BALANCE.minWinChance, Math.min(BALANCE.maxWinChance, rawChance));
  return Math.random() < chance ? teamA : teamB;
}

function clearLiveSimulation() {
  if (state.run?.live?.timer) {
    clearInterval(state.run.live.timer);
  }
  if (state.run) state.run.live = null;
}

function finishLiveSimulationNow() {
  const live = state.run?.live;
  if (!live) return;
  if (live.timer) clearInterval(live.timer);
  live.match.progress = 1;
  const completed = live.match;
  const complete = live.onComplete;
  state.run.live = null;
  complete(completed);
  scrollToNextMatchButton();
}

function pickChampion(role, used) {
  const pool = championPools[role] || championPools.Mid;
  const available = pool.filter((champion) => !used.has(champion));
  const champion = randomItem(available.length ? available : pool);
  used.add(champion);
  return champion;
}

function draftChampions(ourPlayers, enemyPlayers, blockedChampions = []) {
  const used = new Set(blockedChampions);
  const ours = roles.map((role) => {
    const player = ourPlayers.find((pick) => pick.role === role);
    return { role, player: player?.name || roleShort[role], champion: pickChampion(role, used), side: "you" };
  });
  const enemy = roles.map((role) => {
    const player = enemyPlayers.find((pick) => pick.role === role);
    return { role, player: player?.name || roleShort[role], champion: pickChampion(role, used), side: "enemy" };
  });
  return { ours, enemy };
}

function weightedKills(total, weights) {
  if (total <= 0) return weights.map(() => 0);
  const sum = weights.reduce((acc, value) => acc + value, 0);
  let remaining = total;
  return weights.map((weight, index) => {
    if (index === weights.length - 1) return Math.max(0, remaining);
    const base = Math.floor((total * weight) / sum);
    const value = Math.min(remaining, Math.max(0, base + Math.floor(Math.random() * 3) - 1));
    remaining -= value;
    return value;
  });
}

function makeKda(players, killsTotal, deathsTotal, won) {
  const killWeights = [0.17, 0.2, 0.26, 0.3, 0.07];
  const kills = weightedKills(killsTotal, killWeights);
  const deaths = weightedKills(deathsTotal, [0.22, 0.22, 0.18, 0.2, 0.18]);
  return roles.map((role, index) => {
    const player = players.find((pick) => pick.role === role) || { name: roleShort[role], role };
    const assists = Math.max(1, Math.round((killsTotal * (role === "Support" ? 0.78 : 0.46)) + Math.random() * (won ? 7 : 4)));
    return {
      role,
      player: player.name,
      kills: kills[index],
      deaths: deaths[index],
      assists,
    };
  });
}

function makeObjectives(won) {
  return won
    ? {
      gold: 58000 + Math.floor(Math.random() * 9000),
      towers: 7 + Math.floor(Math.random() * 4),
      dragons: 2 + Math.floor(Math.random() * 3),
      inhibitors: 1 + Math.floor(Math.random() * 3),
      barons: Math.random() > 0.35 ? 1 : 0,
    }
    : {
      gold: 45000 + Math.floor(Math.random() * 9000),
      towers: 1 + Math.floor(Math.random() * 5),
      dragons: Math.floor(Math.random() * 3),
      inhibitors: Math.random() > 0.7 ? 1 : 0,
      barons: Math.random() > 0.8 ? 1 : 0,
    };
}

function chooseMvp(match) {
  const winningKda = match.won ? match.kda.ours : match.kda.enemy;
  const winningDraft = match.won ? match.draft.ours : match.draft.enemy;
  const side = match.won ? "you" : "enemy";
  const best = winningKda
    .map((line) => ({
      ...line,
      champion: winningDraft.find((pick) => pick.role === line.role)?.champion || "",
      score: line.kills * 3 + line.assists * 1.15 - line.deaths * 1.4 + (line.role === "Support" ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score)[0];
  return { ...best, side, team: match.won ? profileTeamName() : match.opponent };
}

function makeGameMinutes() {
  const roll = Math.random();
  if (roll < 0.04) return 20;
  if (roll > 0.99) return 51 + Math.floor(Math.random() * 9);
  if (roll > 0.92) return 46 + Math.floor(Math.random() * 5);
  return 30 + Math.floor(Math.random() * 16);
}

function perfectGameChance() {
  const average = teamAverageRating();
  if (average > 97) return 0.16;
  if (average > 95) return 0.1;
  if (average > 92) return 0.045;
  return 0.025;
}

function makeMatchSimulation({ phase, opponent, won, scoreFor, scoreAgainst, bo5 = false, blockedChampions = [], luckyWin = false }) {
  const ourPlayers = pickedPlayers();
  const enemyPlayers = opponent.roster || roles.map((role) => ({ name: `${opponent.team || opponent.name} ${roleShort[role]}`, role }));
  const draft = draftChampions(ourPlayers, enemyPlayers, blockedChampions);
  const gameMinutes = makeGameMinutes();
  const perfectGame = won && !luckyWin && Math.random() < perfectGameChance();
  let ourKills = won ? 13 + Math.floor(Math.random() * 15) : 4 + Math.floor(Math.random() * 12);
  let enemyKills = won ? 4 + Math.floor(Math.random() * 12) : 13 + Math.floor(Math.random() * 15);
  if (luckyWin) {
    ourKills = 14 + Math.floor(Math.random() * 7);
    enemyKills = ourKills - 1 + Math.floor(Math.random() * 3);
  }
  if (perfectGame) enemyKills = 0;
  const match = {
    phase,
    opponent: opponent.name,
    won,
    luckyWin,
    perfectGame,
    scoreFor,
    scoreAgainst,
    bo5,
    gameMinutes,
    progress: 0,
    detail: luckyWin
      ? "VIRADA IMPROVÁVEL"
      : perfectGame
        ? "JOGO PERFEITO"
        : carryLine(won, opponent.name),
    draft,
    kda: {
      ours: makeKda(ourPlayers, ourKills, enemyKills, won),
      enemy: makeKda(enemyPlayers, enemyKills, ourKills, !won),
    },
    objectives: {
      ours: makeObjectives(won),
      enemy: makeObjectives(!won),
    },
  };
  match.mvp = chooseMvp(match);
  match.callout = luckyWin
    ? `Que sorte a nossa! ${match.mvp.player} achou a luta impossível.`
    : won
      ? randomItem(winCalls)(match.mvp.player)
    : randomItem(lossCalls);
  return match;
}

function scaledNumber(value, progress) {
  return Math.max(0, Math.floor(value * progress));
}

function scaledKda(lines, progress) {
  return lines.map((line) => ({
    ...line,
    kills: scaledNumber(line.kills, progress),
    deaths: scaledNumber(line.deaths, progress),
    assists: scaledNumber(line.assists, progress),
  }));
}

function scaledObjectives(stats, progress) {
  return {
    gold: scaledNumber(stats.gold, progress),
    towers: scaledNumber(stats.towers, progress),
    dragons: scaledNumber(stats.dragons, progress),
    inhibitors: scaledNumber(stats.inhibitors, progress),
    barons: scaledNumber(stats.barons, progress),
  };
}

function startLiveSimulation(match, onComplete) {
  const run = state.run;
  clearLiveSimulation();
  const durationMs = simulationDuration();
  if (durationMs <= 0) {
    match.progress = 1;
    onComplete(match);
    renderTournament();
    scrollToNextMatchButton();
    return;
  }
  run.live = {
    match,
    startedAt: Date.now(),
    durationMs,
    timer: null,
    onComplete,
  };
  run.message = `Draft pick fechado. ${phaseLabel(match.phase)} em andamento.`;
  run.live.timer = setInterval(() => {
    const live = state.run?.live;
    if (!live) return;
    live.match.progress = Math.min(1, (Date.now() - live.startedAt) / live.durationMs);
    if (live.match.progress >= 1) {
      clearInterval(live.timer);
      live.timer = null;
      const completed = live.match;
      const complete = live.onComplete;
      state.run.live = null;
      complete(completed);
      scrollToNextMatchButton();
    }
    renderTournament();
  }, SIM_TICK_MS);
  renderTournament();
  scrollToCurrentRunMatch();
}

function recordMvp(match) {
  if (!state.run.mvpLog) state.run.mvpLog = [];
  state.run.mvpLog.push(match.mvp);
}

function tournamentMvp() {
  const log = state.run?.mvpLog || [];
  if (!log.length) return null;
  const scores = log.reduce((acc, mvp) => {
    const key = `${mvp.team}-${mvp.player}`;
    if (!acc[key]) acc[key] = { ...mvp, count: 0 };
    acc[key].count += 1;
    return acc;
  }, {});
  return Object.values(scores).sort((a, b) => b.count - a.count)[0];
}

function tournamentMvpForTeam(teamName) {
  const log = (state.run?.mvpLog || []).filter((mvp) => mvp.team === teamName);
  if (!log.length) return null;
  const scores = log.reduce((acc, mvp) => {
    const key = `${mvp.team}-${mvp.player}`;
    if (!acc[key]) acc[key] = { ...mvp, count: 0 };
    acc[key].count += 1;
    return acc;
  }, {});
  return Object.values(scores).sort((a, b) => b.count - a.count)[0];
}

function championMvp(teamName) {
  return tournamentMvpForTeam(teamName) || tournamentMvp();
}

function startRun() {
  if (!draftComplete()) {
    els.resultBox.innerHTML = `Ainda faltam <b>${roles.length - pickedPlayers().length}</b> escolha${roles.length - pickedPlayers().length === 1 ? "" : "s"}.`;
    return;
  }

  const ourTeam = {
    id: "you",
    name: profileTeamName(),
    power: rosterPower(pickedPlayers()),
    points: 0,
    wins: 0,
    losses: 0,
  };
  const opponents = [];
  const used = [];
  while (opponents.length < 8) {
    const opponent = makeOpponent(used);
    used.push(opponent.id);
    opponents.push(opponent);
  }

  state.run = {
    seed: runSeed(),
    phase: "groups",
    ourTeam,
    opponents,
    teams: [ourTeam, ...opponents],
    groupIndex: 0,
    groupResults: [],
    bracket: null,
    bracketStep: 0,
    live: null,
    mvpLog: [],
    finished: false,
    message: "Fase de grupos começou. Jogue cada partida para ganhar pontos.",
  };

  simulateBackgroundGroups();
  els.resultBox.innerHTML = "<b>Fase de grupos começou.</b> Oito partidas, um ponto por vitória.";
  renderTournament();
  setScreen("tournament");
}

function simulateBackgroundGroups() {
  const run = state.run;
  for (let i = 0; i < run.opponents.length; i += 1) {
    for (let j = i + 1; j < run.opponents.length; j += 1) {
      const winner = playBo1(run.opponents[i], run.opponents[j]);
      const loser = winner === run.opponents[i] ? run.opponents[j] : run.opponents[i];
      winner.points += 1;
      winner.wins += 1;
      loser.losses += 1;
    }
  }
}

function playNext() {
  if (!state.run || state.run.finished) return;
  if (state.run.live) return;
  if (state.run.phase === "groups") startNextGroupGame();
  else startNextKnockoutSeries();
}

function startNextGroupGame() {
  const run = state.run;
  const opponent = run.opponents[run.groupIndex];
  const { won, luckyWin } = resolveUserGame(opponent);
  const match = makeMatchSimulation({
    phase: "GRUPOS",
    opponent,
    won,
    luckyWin,
    scoreFor: won ? 1 : 0,
    scoreAgainst: won ? 0 : 1,
  });
  startLiveSimulation(match, finishGroupGame);
}

function finishGroupGame(match) {
  const run = state.run;
  const opponent = run.opponents[run.groupIndex];
  if (match.won) {
    run.ourTeam.points += 1;
    run.ourTeam.wins += 1;
    opponent.losses += 1;
  } else {
    opponent.points += 1;
    opponent.wins += 1;
    run.ourTeam.losses += 1;
  }
  run.groupResults.push(match);
  recordMvp(match);
  evaluateMatchAchievements([match]);
  run.groupIndex += 1;
  run.message = match.won
    ? `Vitória contra ${opponent.name}. MVP: ${match.mvp.player} de ${match.mvp.champion}.`
    : `Derrota contra ${opponent.name}. MVP: ${match.mvp.player} de ${match.mvp.champion}.`;

  if (run.groupIndex >= run.opponents.length) {
    seedBracket();
  }
  renderTournament();
}

function standings() {
  if (!state.run) return [];
  return [...state.run.teams].sort((a, b) => b.points - a.points || b.power - a.power);
}

function seedBracket() {
  const run = state.run;
  const seeded = standings().slice(0, 6).map((team, index) => ({ ...team, seed: index + 1 }));
  run.bracket = {
    seeded,
    series: [
      { round: "Quarterfinal", a: seeded[0], b: seeded[5], scoreA: 0, scoreB: 0, done: false, winner: null },
      { round: "Quarterfinal", a: seeded[1], b: seeded[4], scoreA: 0, scoreB: 0, done: false, winner: null },
      { round: "Quarterfinal", a: seeded[2], b: seeded[3], scoreA: 0, scoreB: 0, done: false, winner: null },
    ],
  };
  run.phase = "knockout";
  run.bracketStep = seeded.some((team) => team.id === "you") ? run.bracket.series.findIndex((series) => series.a.id === "you" || series.b.id === "you") : -1;
    run.message = run.bracketStep >= 0 ? "Você classificou para o mata-mata. BO5 começa agora." : "Você ficou fora do top 6. Split encerrado.";
  if (run.bracketStep < 0) {
    run.finished = true;
    run.champion = seeded[0]?.name || standings()[0]?.name || "Campeão simulado";
    run.tournamentMvp = championMvp(run.champion);
  }
}

function playCpuSeries(series) {
  while (!series.done) {
    const winner = playBo1(series.a, series.b);
    if (winner.id === series.a.id) series.scoreA += 1;
    else series.scoreB += 1;
    if (series.scoreA === 3 || series.scoreB === 3) {
      series.done = true;
      series.winner = series.scoreA === 3 ? series.a : series.b;
    }
  }
}

function seriesScoreForUser(series) {
  const userScore = series.a.id === "you" ? series.scoreA : series.scoreB;
  const opponentScore = series.a.id === "you" ? series.scoreB : series.scoreA;
  return { userScore, opponentScore };
}

function startNextKnockoutSeries() {
  const run = state.run;
  const current = run.bracket.series[run.bracketStep];
  if (!current || current.done) return;

  current.games = current.games || [];
  const opponent = current.a.id === "you" ? current.b : current.a;
  const { won, luckyWin } = resolveUserGame(opponent);
  const userSide = current.a.id === "you" ? "a" : "b";
  if (won) {
    if (userSide === "a") current.scoreA += 1;
    else current.scoreB += 1;
  } else if (userSide === "a") {
    current.scoreB += 1;
  } else {
    current.scoreA += 1;
  }

  if (current.scoreA === 3 || current.scoreB === 3) {
    current.done = true;
    current.winner = current.scoreA === 3 ? current.a : current.b;
  }

  const { userScore, opponentScore } = seriesScoreForUser(current);
  const gameNumber = current.games.length + 1;
  const blockedChampions = current.games.flatMap((game) => [
    ...(game.draft?.ours || []).map((pick) => pick.champion),
    ...(game.draft?.enemy || []).map((pick) => pick.champion),
  ]);
  const match = makeMatchSimulation({
    phase: `${phaseLabel(current.round)} · JOGO ${gameNumber}`,
    won,
    luckyWin,
    opponent,
    scoreFor: won ? 1 : 0,
    scoreAgainst: won ? 0 : 1,
    blockedChampions,
  });
  match.seriesScore = `${userScore}–${opponentScore}`;
  startLiveSimulation(match, (completed) => finishKnockoutSeries(current, completed));
}

function finishKnockoutSeries(current, match) {
  const run = state.run;
  current.games = current.games || [];
  current.games.push(match);
  recordMvp(match);
  const { userScore, opponentScore } = seriesScoreForUser(current);

  if (!current.done) {
    run.message = match.won
      ? `Mapa ${current.games.length} vencido. Série ${userScore}-${opponentScore}. MVP: ${match.mvp.player}.`
      : `Mapa ${current.games.length} perdido. Série ${userScore}-${opponentScore}. MVP: ${match.mvp.player}.`;
    renderTournament();
    return;
  }

  const seriesWon = current.winner.id === "you";
  evaluateMatchAchievements(current.games);
  current.result = {
    ...match,
    phase: phaseLabel(current.round),
    won: seriesWon,
    scoreFor: userScore,
    scoreAgainst: opponentScore,
    bo5: true,
    progress: 1,
    detail: `SÉRIE ${userScore}-${opponentScore}`,
  };
  run.message = seriesWon
    ? `${phaseLabel(current.round)} vencida por ${userScore}-${opponentScore}. MVP: ${match.mvp.player}.`
    : `${phaseLabel(current.round)} perdida por ${userScore}-${opponentScore}. MVP: ${match.mvp.player}.`;

  if (!seriesWon) {
    run.finished = true;
    run.champion = current.winner.name;
    run.tournamentMvp = championMvp(run.champion);
    return;
  }

  if (current.round === "Final") {
    run.finished = true;
    run.message = "Campeão. Você venceu todas as séries do mata-mata.";
    run.champion = profileTeamName();
    run.tournamentMvp = championMvp(run.champion);
    return;
  }

  if (current.round === "Quarterfinal") {
    run.bracket.series
      .filter((series) => series.round === "Quarterfinal" && !series.done)
      .forEach(playCpuSeries);
    advanceFromQuarterfinals();
    return;
  }

  if (current.round === "Semifinal") {
    const byeTeam = run.bracket.finalBye;
    run.bracket.series.push({ round: "Final", a: run.ourTeam, b: byeTeam, scoreA: 0, scoreB: 0, done: false, winner: null });
    run.bracketStep = run.bracket.series.length - 1;
    run.message = `Semifinal vencida por ${userScore}-${opponentScore}. Final agora.`;
  }
  renderTournament();
}

function advanceFromQuarterfinals() {
  const run = state.run;
  const winners = run.bracket.series
    .filter((series) => series.round === "Quarterfinal")
    .map((series) => series.winner)
    .sort((a, b) => a.seed - b.seed);
  const semifinalTeams = winners.filter((team) => team.id !== "you");
  const opponent = semifinalTeams[0];
  run.bracket.finalBye = semifinalTeams[1];
  run.bracket.series.push({ round: "Semifinal", a: run.ourTeam, b: opponent, scoreA: 0, scoreB: 0, done: false, winner: null });
  run.bracketStep = run.bracket.series.length - 1;
  run.message = "Quartas vencidas. Semifinal agora.";
}

function renderTournament() {
  if (!state.run) {
    els.groupMatches.innerHTML = `<div class="empty-panel">Complete seu elenco e comece a fase de grupos.</div>`;
    els.standings.innerHTML = "";
    els.bracket.innerHTML = "";
    els.nextMatchBtn.disabled = true;
    els.nextMatchBtn.textContent = "Jogar próxima partida →";
    els.runActions.hidden = true;
    els.runSummary.innerHTML = "";
    els.runSeed.textContent = "O split";
    return;
  }

  const run = state.run;
  if (run.finished) recordFinishedRun();
  els.runSeed.textContent = `O split · Seed #${run.seed}`;
  const revealedGroupRows = run.groupResults.map((played) => renderRunMatch(played));
  if (run.live && run.phase === "groups") revealedGroupRows.push(renderRunMatch(run.live.match));
  els.groupMatches.innerHTML = revealedGroupRows.join("");

  els.standings.innerHTML = run.phase === "groups"
    ? ""
    : renderStandings();

  if (!run.bracket) {
    els.bracket.innerHTML = "";
  } else if (run.bracketStep < 0) {
    els.bracket.innerHTML = `<div class="empty-panel">Você terminou fora do top 6.</div>`;
  } else {
    const userSeries = run.bracket.series.filter((series) => series.a.id === "you" || series.b.id === "you");
    const bracketRows = userSeries.flatMap((series) => (series.games || []).map((game) => renderRunMatch(game)));
    if (run.live && run.phase === "knockout") bracketRows.push(renderRunMatch(run.live.match));
    els.bracket.innerHTML = bracketRows.join("") || `<div class="empty-panel">BO5 pronto para começar.</div>`;
  }

  els.nextMatchBtn.disabled = run.finished || Boolean(run.live);
  els.runActions.hidden = !run.finished;
  if (run.live) {
    const minute = Math.max(1, Math.round(run.live.match.gameMinutes * (run.live.match.progress || 0)));
    els.nextMatchBtn.textContent = `Simulando ${minute}'`;
  } else if (run.finished) {
    els.nextMatchBtn.textContent = run.message.startsWith("Campeão") ? "Campeão" : "Split encerrado";
  } else if (run.phase === "groups") {
    els.nextMatchBtn.textContent = run.groupIndex === 0
      ? `Revelar ${ordinal(run.groupIndex + 1)} partida →`
      : "Próxima partida →";
  } else {
    const series = run.bracket.series[run.bracketStep];
    const { userScore, opponentScore } = seriesScoreForUser(series);
    const nextMap = (series.games?.length || 0) + 1;
    els.nextMatchBtn.textContent = userScore || opponentScore
      ? `Revelar mapa ${nextMap} · série ${userScore}-${opponentScore} →`
      : `Revelar ${phaseLabel(series.round).toLowerCase()} · mapa ${nextMap} →`;
  }
  els.resultBox.innerHTML = `<b>${escapeHtml(run.message)}</b>`;
  els.runSummary.innerHTML = run.finished ? renderRunSummary() : "";
}

function renderDraftPick(match) {
  if (!match.draft) return "";
  const teamName = profileTeamName();
  const progress = match.progress ?? 1;
  const ourKda = match.kda ? scaledKda(match.kda.ours, progress) : [];
  const enemyKda = match.kda ? scaledKda(match.kda.enemy, progress) : [];
  const row = (pick, kdaLines, mirrored = false) => {
    const kda = kdaLines.find((line) => line.role === pick.role);
    const kdaText = kda ? `${kda.kills}/${kda.deaths}/${kda.assists}` : "0/0/0";
    if (mirrored) {
      return `
    <span class="mirrored">
      <small>${kdaText}</small>
      <strong>${escapeHtml(pick.champion)}</strong>
      <em>${escapeHtml(pick.player)}</em>
      <b>${roleShort[pick.role]}</b>
    </span>
  `;
    }
    return `
    <span>
      <b>${roleShort[pick.role]}</b>
      <em>${escapeHtml(pick.player)}</em>
      <strong>${escapeHtml(pick.champion)}</strong>
      <small>${kdaText}</small>
    </span>
  `;
  };
  return `
    <section class="draft-pick">
      <h4>DRAFT PICK</h4>
      <div class="draft-pick-grid">
        <div class="draft-side ours"><b>${escapeHtml(teamName)}</b>${match.draft.ours.map((pick) => row(pick, ourKda)).join("")}</div>
        <div class="draft-side enemy"><b>${escapeHtml(match.opponent)}</b>${match.draft.enemy.map((pick) => row(pick, enemyKda, true)).join("")}</div>
      </div>
    </section>
  `;
}

function renderObjectiveLine(label, stats) {
  return `
    <div class="objective-line">
      <b>${label}</b>
      <span>${(stats.gold / 1000).toFixed(1)}k gold</span>
      <span>${stats.towers} torres</span>
      <span>${stats.dragons} dragons</span>
      <span>${stats.inhibitors} inibs</span>
      <span>${stats.barons} baron</span>
    </div>
  `;
}

function totalKills(lines) {
  return lines.reduce((sum, line) => sum + line.kills, 0);
}

function controlNoise(match) {
  const seed = `${match.phase}-${match.opponent}-${match.gameMinutes}-${match.scoreFor}-${match.scoreAgainst}`;
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = ((hash << 5) - hash + seed.charCodeAt(index)) | 0;
  }
  return Math.abs(hash % 1000) / 1000;
}

function mapControlPercent(match, progress) {
  if (match.luckyWin) {
    const comeback = Math.max(0, (progress - 0.9) / 0.1);
    const noise = controlNoise(match);
    const losingControl = 28 + Math.sin((progress * 11 + noise) * Math.PI) * 8;
    const finalControl = 84;
    return Math.max(8, Math.min(92, Math.round(losingControl + (finalControl - losingControl) * Math.pow(comeback, 2.4))));
  }
  const reveal = Math.max(0, (progress - 0.24) / 0.76);
  const trend = (match.won ? 1 : -1) * Math.pow(reveal, 1.6) * 34;
  const noise = controlNoise(match);
  const earlyChaos = Math.sin((progress * 18 + noise * 6) * Math.PI) * (1 - reveal) * 15;
  const swing = Math.sin((progress * 5 + noise) * Math.PI) * (7 + (1 - reveal) * 5);
  return Math.max(8, Math.min(92, Math.round(50 + trend + earlyChaos + swing)));
}

function renderMatchStats(match) {
  if (!match.objectives || !match.kda) return "";
  const progress = match.progress ?? 1;
  const ours = scaledObjectives(match.objectives.ours, progress);
  const enemy = scaledObjectives(match.objectives.enemy, progress);
  const ourKda = scaledKda(match.kda.ours, progress);
  const enemyKda = scaledKda(match.kda.enemy, progress);
  const ourKills = totalKills(ourKda);
  const enemyKills = totalKills(enemyKda);
  const control = mapControlPercent(match, progress);
  const minute = Math.max(1, Math.round(match.gameMinutes * progress));
  return `
    <section class="match-sim">
      <div class="sim-clock">
        <span>Tempo</span>
        <b>${minute}'</b>
      </div>
      <div class="objective-board">
        <h4>Gold & objetivos</h4>
        <div class="kill-score">
          <span>${ourKills}</span>
          <b>Kills</b>
          <span>${enemyKills}</span>
        </div>
        <div class="control-meter" aria-label="Controle do jogo">
          <i class="our-control" style="width: ${control}%"></i>
          <i class="enemy-control" style="width: ${100 - control}%"></i>
          <span>${escapeHtml(profileTeamName())}</span>
          <span>Adversário</span>
        </div>
        ${renderObjectiveLine(profileTeamName(), ours)}
        ${renderObjectiveLine(match.opponent, enemy)}
      </div>
    </section>
  `;
}

function renderMatchFinish(match) {
  if ((match.progress ?? 1) < 1 || !match.mvp) return "";
  return `
    <section class="match-finish">
      <div class="result-splash ${match.won ? "victory" : "defeat"}">
        <span>${match.won ? "Vitória" : "Derrota"}</span>
      </div>
      <p><b>MVP:</b> ${escapeHtml(match.mvp.player)} (${escapeHtml(match.mvp.champion)}) · ${escapeHtml(match.mvp.team)}</p>
      <blockquote>${escapeHtml(match.callout)}</blockquote>
    </section>
  `;
}

function renderRunMatch(match) {
  if (match.pending) {
    return `
      <article class="run-match active">
        <div class="run-match-main">
          <span class="run-phase">${escapeHtml(match.phase)}</span>
          <span class="run-vs">vs</span>
          <strong>${escapeHtml(match.opponent)}</strong>
        </div>
        <div class="run-score pending">${match.bo5 ? "BO5" : "Próxima"}</div>
      </article>
    `;
  }
  const complete = (match.progress ?? 1) >= 1;
  const minute = Math.max(1, Math.round((match.gameMinutes || 1) * (match.progress || 0)));
  const matchDetail = [match.detail, match.seriesScore ? `Série ${match.seriesScore}` : ""].filter(Boolean).join(" · ");
  const displayScore = match.seriesScore || `${match.scoreFor}–${match.scoreAgainst}`;
  return `
    <article class="run-match ${complete ? (match.won ? "win" : "loss") : "active"}">
      <div class="run-match-main">
        <span class="run-phase">${escapeHtml(match.phase)}</span>
        <span class="run-vs">vs</span>
        <strong>${escapeHtml(match.opponent)}</strong>
        <small>${complete ? escapeHtml(matchDetail) : `Partida em andamento · ${minute}'`}</small>
      </div>
      <div class="run-score">
        ${complete ? `
          <b>${displayScore}</b>
          <span>${match.won ? "✓" : "×"}</span>
        ` : `
          <b>AO VIVO</b>
        `}
      </div>
      ${renderDraftPick(match)}
      ${renderMatchStats(match)}
      ${renderMatchFinish(match)}
    </article>
  `;
}

function renderStandings() {
  return `
    <section class="final-standings">
      <h3>Grupo · classificação final</h3>
      ${standings().map((team, index) => `
        <div class="standing-row ${team.id === "you" ? "you" : ""} ${index < 6 ? "qualified" : ""}">
          <span>${index + 1}º</span>
          <b>${escapeHtml(team.name)}</b>
          <em>${team.points} pts</em>
        </div>
      `).join("")}
      <p>Classificados 1–6 avançam</p>
    </section>
  `;
}

function renderRunSummary() {
  const run = state.run;
  const runMvp = state.run.tournamentMvp || tournamentMvp();
  const yourMvp = tournamentMvpForTeam(profileTeamName());
  const champion = state.run.champion || (state.run.message.startsWith("Campeão") ? profileTeamName() : "Campeão simulado");
  const matches = allRunMatches(run);
  const mapWins = matches.filter((match) => match.won).length;
  const mapLosses = matches.filter((match) => !match.won).length;
  const series = run.bracket?.series?.filter((item) => item.games?.length) || [];
  const seriesWins = series.filter((item) => item.winner?.id === "you").length;
  const seriesLosses = series.filter((item) => item.winner && item.winner.id !== "you").length;
  const forScore = matches.reduce((sum, match) => sum + match.scoreFor, 0);
  const againstScore = matches.reduce((sum, match) => sum + match.scoreAgainst, 0);
  const fastest = [...matches].sort((a, b) => a.gameMinutes - b.gameMinutes)[0];
  const longest = [...matches].sort((a, b) => b.gameMinutes - a.gameMinutes)[0];
  const specialMoments = [
    matches.some((match) => match.perfectGame) ? "Perfect Game" : "",
    matches.some((match) => match.luckyWin) ? "Vitória por sorte" : "",
    mapLosses === 0 && champion === profileTeamName() ? "Campanha invicta" : "",
    matches.some((match) => match.gameMinutes <= 20 && match.won) ? "Vitória aos 20" : "",
  ].filter(Boolean);
  const seriesLines = series.map((item) => {
    const { userScore, opponentScore } = seriesScoreForUser(item);
    const opponent = item.a.id === "you" ? item.b : item.a;
    return `${phaseLabel(item.round)} ${userScore}-${opponentScore} vs ${opponent.name}`;
  });
  const rosterLine = pickedPlayers().map((pick) => `${roleShort[pick.role]} ${pick.name}`).join(" · ");
  return `
    <div class="run-summary-card">
      <section class="summary-hero">
        <p>${run.seed}</p>
        <strong>${mapWins}-${mapLosses}</strong>
        <span>${champion === profileTeamName() ? "Campeão" : "Split encerrado"}</span>
      </section>
      <section class="summary-details">
        <div class="summary-stats">
          <div><b>${teamAverageRating()}</b><span>overall</span></div>
          <div><b>${forScore}-${againstScore}</b><span>mapas</span></div>
          <div><b>${seriesWins}-${seriesLosses}</b><span>séries</span></div>
          <div><b>${matches.length}</b><span>jogos</span></div>
        </div>
        <div class="summary-grid">
          <article>
            <h4>Elenco</h4>
            <p>${escapeHtml(rosterLine)}</p>
          </article>
          <article>
            <h4>MVPs</h4>
            <p>${yourMvp ? `Seu MVP: ${escapeHtml(yourMvp.player)} (${yourMvp.count}x)` : "Seu time não teve MVP neste split"}</p>
            <p>${runMvp ? `MVP do campeonato: ${escapeHtml(runMvp.player)} · ${escapeHtml(runMvp.team)}` : "MVP do campeonato indisponível"}</p>
          </article>
          <article>
            <h4>Tempo</h4>
            <p>${fastest ? `Mais rápido: ${fastest.gameMinutes}' vs ${escapeHtml(fastest.opponent)}` : "Sem jogos"}</p>
            <p>${longest ? `Mais longo: ${longest.gameMinutes}' vs ${escapeHtml(longest.opponent)}` : ""}</p>
          </article>
          <article>
            <h4>Conquistas</h4>
            <p>${specialMoments.length ? escapeHtml(specialMoments.join(" · ")) : "Split sem conquistas especiais desbloqueadas"}</p>
          </article>
        </div>
        <div class="summary-series">
          <h4>Caminho do mata-mata</h4>
          <p>${seriesLines.length ? escapeHtml(seriesLines.join(" · ")) : "Sem mata-mata neste split"}</p>
        </div>
      </section>
    </div>
  `;
}

function renderBrowser() {
  const query = els.searchInput.value.trim().toLowerCase();
  const cards = [];
  for (const season of data.seasons) {
    for (const roster of season.rosters) {
      const haystack = `${season.label} ${roster.team} ${roster.players.map((p) => p.name).join(" ")}`.toLowerCase();
      if (query && !haystack.includes(query)) continue;
      const starters = roles.map((role) => roster.players.find((p) => p.role === role)).filter(Boolean);
      cards.push(`
        <article class="roster-card">
          <h3>${escapeHtml(roster.team)}</h3>
          <p>${escapeHtml(season.label)}</p>
          <div class="mini-list">
            ${starters.map((player) => `
              <span>
                <b>${roleShort[player.role]}</b>
                <em>${escapeHtml(player.name)}</em>
                <strong>${playerRating(player, roster.team, season.label)}</strong>
              </span>
            `).join("")}
          </div>
        </article>
      `);
    }
  }
  els.rosterList.innerHTML = cards.slice(0, 80).join("") || `<p>Nenhum elenco encontrado.</p>`;
}

function openRatingFeedback(event) {
  event?.preventDefault();
  els.ratingFeedbackStatus.textContent = "";
  els.ratingFeedbackModal.hidden = false;
  document.body.classList.add("modal-open");
  requestAnimationFrame(() => els.ratingFeedbackForm.querySelector("input")?.focus());
}

function closeRatingFeedback() {
  els.ratingFeedbackModal.hidden = true;
  document.body.classList.remove("modal-open");
}

function submitRatingFeedback(event) {
  event.preventDefault();
  els.ratingFeedbackForm.reset();
  els.ratingFeedbackStatus.textContent = "Contestação registrada localmente. Depois ligamos isso ao backend.";
}

els.startBtn.addEventListener("click", () => startDraft());
els.randomBtn.addEventListener("click", () => startDraft({ quickTeam: true }));
els.brand.addEventListener("click", (event) => {
  event.preventDefault();
  setScreen("menu");
});
els.menuBtn.addEventListener("click", () => setScreen("menu"));
els.profileBtn.addEventListener("click", () => setScreen("profile"));
els.infoBtn.addEventListener("click", () => setScreen("info"));
els.browseBtn.addEventListener("click", () => {
  setScreen("menu");
  scrollToId("#browser");
});
els.profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.profile.playerName = els.profilePlayerName.value.trim();
  state.profile.teamName = els.profileTeamName.value.trim() || "Seu draft";
  saveProfile();
  renderProfile();
  els.resultBox.innerHTML = `<b>Perfil salvo.</b> Próximas runs usarão ${escapeHtml(profileTeamName())}.`;
});
els.exportSaveBtn.addEventListener("click", exportSave);
els.importSaveBtn.addEventListener("click", () => els.importSaveInput.click());
els.importSaveInput.addEventListener("change", () => importSave(els.importSaveInput.files?.[0]));
els.resetAchievementsBtn.addEventListener("click", resetAchievements);
els.resetProfileBtn.addEventListener("click", resetProfile);
els.ratingFeedbackBtn.addEventListener("click", openRatingFeedback);
els.ratingFeedbackCloseBtn.addEventListener("click", closeRatingFeedback);
els.ratingFeedbackCancelBtn.addEventListener("click", closeRatingFeedback);
els.ratingFeedbackModal.querySelector("[data-close-feedback]").addEventListener("click", closeRatingFeedback);
els.ratingFeedbackForm.addEventListener("submit", submitRatingFeedback);
els.rollBtn.addEventListener("click", () => {
  if (state.quickDraft) rerollQuickDraftTeam();
  else rollRoster();
});
els.rerollTeamBtn.addEventListener("click", rerollTeam);
els.rerollYearBtn.addEventListener("click", rerollYear);
els.simulateBtn.addEventListener("click", startRun);
els.redoRunBtn.addEventListener("click", () => {
  clearLiveSimulation();
  state.run = null;
  els.resultBox.textContent = "";
  renderTournament();
  startRun();
});
els.playAgainBtn.addEventListener("click", () => startDraft({ quickRoll: true }));
els.goMenuBtn.addEventListener("click", () => setScreen("menu"));
els.runMenuBtn.addEventListener("click", () => setScreen("menu"));
els.runManualBtn.addEventListener("click", () => setRunMode("manual"));
els.runAutoBtn.addEventListener("click", () => setRunMode("auto"));
els.runSpeedBtn.addEventListener("click", cycleSimSpeed);
els.nextMatchBtn.addEventListener("click", playNext);
els.themeBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  toggleThemeMenu();
});
els.themeMenu.querySelectorAll("[data-theme-choice]").forEach((button) => {
  button.addEventListener("click", () => {
    applyTheme(button.dataset.themeChoice);
    closeThemeMenu();
  });
});
document.addEventListener("click", (event) => {
  if (!els.themeMenu.hidden && !els.themeMenu.contains(event.target) && event.target !== els.themeBtn) {
    closeThemeMenu();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !els.ratingFeedbackModal.hidden) closeRatingFeedback();
});
els.searchInput.addEventListener("input", renderBrowser);
window.addEventListener("hashchange", () => {
  if (location.hash === "#draft") setScreen("draft");
  else if (location.hash === "#profile") setScreen("profile");
  else if (location.hash === "#info") setScreen("info");
  else if (location.hash === "#tournament" && state.run) setScreen("tournament");
  else setScreen("menu");
});

render();
applyTheme(storedTheme() || "league");
setScreen(location.hash === "#draft" ? "draft" : location.hash === "#profile" ? "profile" : location.hash === "#info" ? "info" : location.hash === "#tournament" && state.run ? "tournament" : "menu");
