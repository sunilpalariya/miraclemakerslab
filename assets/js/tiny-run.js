/*
 * The tiny run on the home page: Sort Rogue's pouring rules on two boards,
 * with a perk draft and a boss between them. It stores nothing and sends
 * nothing. Without this script the page shows the first board as a picture.
 */
(() => {
  'use strict';

  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* The hero's layers follow the mouse a little. */
  const hero = document.querySelector('.hero');
  if (hero && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let frame = 0;
    hero.addEventListener('pointermove', (event) => {
      if (frame || still.matches) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        hero.style.setProperty('--mx', (event.clientX / innerWidth - 0.5).toFixed(3));
        hero.style.setProperty('--my', (event.clientY / innerHeight - 0.5).toFixed(3));
      });
    });
  }

  const root = document.getElementById('run');
  if (!root || !root.animate) return;
  const part = (name) => root.querySelector(`[data-run="${name}"]`);

  /* Now that the board can be played, the first button goes straight to it. */
  const start = document.querySelector('.hero a[href="#play"]');
  if (start) start.href = '#run';

  const SIZE = 4;
  const SHIELDS = 3;
  const COLORS = { r: 'red', y: 'yellow', c: 'cyan', p: 'purple', k: 'pink' };

  /* Flasks from the bottom up. Both boards can be won from every position the
     rules allow, with and without the extra flask. */
  const BOARDS = [
    { name: 'Board 1', flasks: ['ckky', 'yckk', 'yycc'], empty: 2, budget: 10 },
    { name: 'The Glutton', flasks: ['ryyp', 'yrry', 'ppcc', 'ccpr'], empty: 1, budget: 14, boss: true },
  ];

  /* The names, kinds and rules are the game's own. */
  const PERKS = [
    { id: 'phoenix', name: 'Phoenix', kind: 'Legendary · Survival', look: 'gold', icon: 'flame', rule: 'Once a run, a failed board keeps its shield. It still starts over.' },
    { id: 'flask', name: 'Extra Flask', kind: 'Rare · Rule', look: 'blue', icon: 'flask', rule: 'One more empty flask on every board.' },
    { id: 'echo', name: 'Echo', kind: 'Epic · Utility', look: 'pink', icon: 'echo', rule: "Every 5th pour of a board is free: it doesn't count against the budget." },
  ];

  /* The rules */

  const top = (flask) => flask[flask.length - 1];
  const oneColor = (flask) => [...flask].every((orb) => orb === flask[0]);
  const isDone = (flask) => flask.length === SIZE && oneColor(flask);
  const isSolved = (state) => state.every((flask) => !flask || isDone(flask));
  const canPour = (from, to) =>
    from !== '' && !isDone(from) && to.length < SIZE && (to === '' || top(from) === top(to));

  const countTop = (flask) => {
    let count = 1;
    while (count < flask.length && flask[flask.length - 1 - count] === top(flask)) count++;
    return count;
  };

  const afterPour = (state, a, b) => {
    const count = Math.min(countTop(state[a]), SIZE - state[b].length);
    const next = state.slice();
    next[b] += next[a].slice(-count);
    next[a] = next[a].slice(0, -count);
    return next;
  };

  /* The first pour of a shortest solution, or null. */
  const findPour = (start) => {
    const keyOf = (state) => [...state].sort().join();
    const seen = new Set([keyOf(start)]);
    const queue = [{ state: start, first: null }];
    for (const { state, first } of queue) {
      for (let a = 0; a < state.length; a++) {
        for (let b = 0; b < state.length; b++) {
          if (a === b || !canPour(state[a], state[b])) continue;
          if (state[b] === '' && oneColor(state[a])) continue;
          const next = afterPour(state, a, b);
          const key = keyOf(next);
          if (seen.has(key)) continue;
          if (isSolved(next)) return first || [a, b];
          seen.add(key);
          queue.push({ state: next, first: first || [a, b] });
        }
      }
    }
    return null;
  };

  /* The run */

  const stage = part('stage');
  const flasksBox = part('flasks');
  const shieldsBox = part('shields');
  const tools = part('tools');
  const run = { board: 0, shields: SHIELDS, perk: null, phoenixUsed: false };
  let state = [];
  let flasks = [];
  let picked = null;
  let moves = 0;
  let pours = 0;
  let timer = 0;

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const icon = (name) => {
    const box = make('span', 'icon-box');
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = `<svg class="icon"><use href="#i-${name}"/></svg>`;
    return box;
  };
  const say = (text) => { part('status').textContent = text; };
  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
  const budget = () => BOARDS[run.board].budget;
  const nextIsFree = () => run.perk === 'echo' && (pours + 1) % 5 === 0;

  const describe = (index) => {
    const flask = state[index];
    if (!flask) return `Flask ${index + 1}, empty`;
    if (isDone(flask)) return `Flask ${index + 1}, complete: all ${COLORS[flask[0]]}`;
    return `Flask ${index + 1}, from the top: ${[...flask].reverse().map((orb) => COLORS[orb]).join(', ')}`;
  };

  const refresh = () => {
    flasks.forEach((flask, index) => {
      flask.setAttribute('aria-label', describe(index));
      flask.setAttribute('aria-pressed', String(picked === index));
      flask.classList.toggle('is-done', isDone(state[index]));
      const orbs = flask.querySelectorAll('.orb');
      orbs.forEach((orb, at) => orb.classList.toggle('is-up', picked === index && at === orbs.length - 1));
    });
    part('name').textContent = BOARDS[run.board].name;
    part('moves').textContent = `Moves ${moves} of ${budget()}${nextIsFree() ? ' · next one free' : ''}`;
    shieldsBox.setAttribute('aria-label', `Shields: ${run.shields} of ${SHIELDS}`);
    [...shieldsBox.children].forEach((shield, index) => shield.classList.toggle('is-broken', index >= run.shields));
  };

  const ring = (...indexes) => {
    flasks.forEach((flask, index) => flask.classList.toggle('is-hint', indexes.includes(index)));
  };

  /* On the first board, the first two taps are shown. */
  const guide = () => {
    if (run.board !== 0 || pours) return ring();
    const [from, to] = findPour(state);
    ring(picked === from ? to : from);
  };

  const closeCard = () => {
    const card = stage.querySelector('.run-card');
    if (card) card.remove();
    flasksBox.inert = false;
    tools.inert = false;
  };

  const showCard = ({ badge, title, lines = [], note, choices, action, then }) => {
    closeCard();
    const card = make('div', 'run-card');
    card.setAttribute('role', 'group');
    card.setAttribute('aria-labelledby', 'run-card-title');
    if (badge) {
      const mark = icon(badge);
      mark.classList.add('run-badge');
      card.append(mark);
    }
    const heading = make('h3', 'ribbon', title);
    heading.id = 'run-card-title';
    heading.tabIndex = -1;
    card.append(heading);
    lines.forEach((line) => card.append(make('p', '', line)));
    if (note) card.append(make('p', 'run-note', note));
    if (choices) {
      const list = make('div', 'perks');
      choices.forEach((perk) => {
        const button = make('button', `perk perk--${perk.look}`);
        button.type = 'button';
        const words = make('span', 'perk-words');
        words.append(make('strong', '', perk.name), ' ', make('em', '', perk.kind), ' ', make('span', '', perk.rule));
        button.append(icon(perk.icon), words);
        button.addEventListener('click', () => then(perk));
        list.append(button);
      });
      card.append(list);
    }
    if (action) {
      const button = make('button', 'button', action);
      button.type = 'button';
      button.addEventListener('click', then);
      card.append(button);
    }
    flasksBox.inert = true;
    tools.inert = true;
    stage.append(card);
    heading.focus({ preventScroll: true });
  };

  const deal = (index) => {
    clearTimeout(timer);
    closeCard();
    run.board = index;
    const board = BOARDS[index];
    state = [...board.flasks, ...Array(board.empty + (run.perk === 'flask' ? 1 : 0)).fill('')];
    picked = null;
    moves = 0;
    pours = 0;
    stage.classList.toggle('is-boss', Boolean(board.boss));
    flasksBox.textContent = '';
    flasks = state.map((orbs, at) => {
      const flask = make('button', 'flask');
      flask.type = 'button';
      [...orbs].forEach((orb, height) => {
        const ball = make('i', `orb orb--${orb}`);
        ball.style.setProperty('--i', height);
        flask.append(ball);
      });
      flask.addEventListener('click', () => tap(at));
      flasksBox.append(flask);
      return flask;
    });
    refresh();
    guide();
  };

  const newRun = () => {
    Object.assign(run, { shields: SHIELDS, perk: null, phoenixUsed: false });
    deal(0);
  };

  const meetBoss = () => showCard({
    badge: 'fork',
    title: 'The Glutton',
    lines: ['It ate a flask: one empty flask fewer.'],
    note: '+1 move on the budget',
    action: 'Fight',
    then: () => { deal(1); flasks[0].focus({ preventScroll: true }); },
  });

  const win = () => {
    if (run.board === 0) {
      showCard({
        title: 'Choose a perk',
        lines: ['Board cleared!'],
        choices: PERKS,
        then: (perk) => { run.perk = perk.id; meetBoss(); },
      });
      return;
    }
    showCard({
      badge: 'star',
      title: 'Boss beaten!',
      lines: ['That was the tiny one. In the game, the Rogue Run has three acts on a branching map, with a boss at the end of each.'],
      action: 'Run again',
      then: () => { newRun(); flasks[0].focus({ preventScroll: true }); },
    });
    celebrate(stage.querySelector('.run-card'));
  };

  const fail = () => {
    const kept = run.perk === 'phoenix' && !run.phoenixUsed;
    if (kept) run.phoenixUsed = true;
    else run.shields--;
    refresh();
    if (!run.shields) {
      showCard({ title: 'Run over', lines: ['The last shield broke. The next run starts fresh.'], action: 'New run', then: newRun });
      return;
    }
    showCard({
      title: 'Out of moves!',
      lines: [kept
        ? 'Phoenix kept your shield. The board starts over.'
        : `A shield broke: the board starts over. ${plural(run.shields, 'shield')} left.`],
      action: 'Try again',
      then: () => deal(run.board),
    });
  };

  /* Movement */

  const wobble = (flask) => {
    if (still.matches) return;
    flask.animate(
      [0, -5, 5, -3, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 320, easing: 'ease-in-out' },
    );
  };

  const burst = (flask) => {
    if (still.matches) return;
    for (let k = 0; k < 10; k++) {
      const spark = make('i', 'spark');
      const angle = (k / 10) * 2 * Math.PI;
      const reach = 34 + (k % 3) * 14;
      flask.append(spark);
      spark.animate([
        { transform: 'translate(-50%, -50%) scale(0.2)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * reach}px), calc(-50% + ${Math.sin(angle) * reach * 1.6}px)) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * reach * 1.2}px), calc(-50% + ${Math.sin(angle) * reach * 1.9}px)) scale(0)`, opacity: 0 },
      ], { duration: 750, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' }).onfinish = () => spark.remove();
    }
  };

  /* Orbs rain behind the words of the last card. */
  const celebrate = (card) => {
    if (still.matches) return;
    const kinds = Object.keys(COLORS);
    for (let k = 0; k < 22; k++) {
      const orb = make('i', `orb orb--${kinds[k % kinds.length]} falling`);
      orb.style.left = `${(k * 37) % 96}%`;
      card.append(orb);
      orb.animate([
        { transform: 'translateY(-3rem)' },
        { transform: `translateY(${card.clientHeight + 40}px)` },
      ], { duration: 1300 + (k % 5) * 260, delay: (k % 7) * 110, easing: 'cubic-bezier(0.4, 0, 0.9, 0.7)', fill: 'both' })
        .onfinish = () => orb.remove();
    }
  };

  const pour = (a, b) => {
    const from = flasks[a];
    const to = flasks[b];
    const count = state[b].length;
    const next = afterPour(state, a, b);
    const amount = next[b].length - count;
    const orbs = [...from.querySelectorAll('.orb')].slice(-amount).reverse();
    const starts = orbs.map((orb) => orb.getBoundingClientRect());
    const color = COLORS[top(state[a])];
    const free = nextIsFree();
    state = next;
    picked = null;
    pours++;
    if (!free) moves++;
    orbs.forEach((orb, k) => {
      orb.style.setProperty('--i', count + k);
      to.append(orb);
    });
    refresh();
    guide();

    let wait = 0;
    if (!still.matches) {
      const mouth = to.getBoundingClientRect().top - orbs[0].offsetHeight - 8;
      orbs.forEach((orb, k) => {
        const end = orb.getBoundingClientRect();
        const dx = starts[k].left - end.left;
        const up = mouth - end.top;
        orb.animate([
          { transform: `translate(${dx}px, ${starts[k].top - end.top}px)` },
          { transform: `translate(${dx * 0.85}px, ${up}px)`, offset: 0.32 },
          { transform: `translate(0, ${up}px)`, offset: 0.66 },
          { transform: 'translate(0, 0)' },
        ], { duration: 460, delay: k * 75, easing: 'ease-in-out', fill: 'backwards' });
      });
      wait = 460 + (amount - 1) * 75;
      to.classList.add('is-catching');
    }

    const done = isDone(state[b]);
    say(`${plural(amount, `${color} orb`)} into flask ${b + 1}${done ? ', complete' : ''}. ${part('moves').textContent}.`);
    clearTimeout(timer);
    const settled = isSolved(state) ? win : moves >= budget() && !nextIsFree() ? fail : null;
    if (done) setTimeout(() => burst(to), wait);
    setTimeout(() => to.classList.remove('is-catching'), wait);
    if (settled) {
      flasksBox.inert = true;
      tools.inert = true;
      timer = setTimeout(settled, wait + 650);
    }
  };

  const tap = (index) => {
    if (picked === index) picked = null;
    else if (picked !== null && canPour(state[picked], state[index])) return pour(picked, index);
    else if (state[index] && !isDone(state[index])) picked = index;
    else { wobble(flasks[index]); picked = null; }
    refresh();
    guide();
    return undefined;
  };

  part('restart').addEventListener('click', () => {
    deal(run.board);
    say('The board starts over.');
  });
  part('hint').addEventListener('click', () => {
    picked = null;
    refresh();
    const [from, to] = findPour(state);
    ring(from, to);
    say(`Hint: pour flask ${from + 1} into flask ${to + 1}.`);
  });
  part('symbols').addEventListener('click', (event) => {
    const on = root.classList.toggle('has-symbols');
    event.currentTarget.setAttribute('aria-pressed', String(on));
  });

  for (let k = 0; k < SHIELDS; k++) shieldsBox.append(icon('shield'));
  shieldsBox.hidden = false;
  tools.hidden = false;
  flasksBox.setAttribute('role', 'group');
  flasksBox.setAttribute('aria-label', 'The board');
  newRun();
})();
