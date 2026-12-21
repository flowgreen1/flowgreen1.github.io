const games = {
  cycle: {
    title: 'Follow the Drop',
    finish: 'Water keeps moving between the surface and the atmosphere.',
    rounds: [
      {
        prompt: 'Sunlight warms your lake. How can you rise into the air as water vapor?',
        choices: ['Condensation', 'Evaporation', 'Precipitation'],
        answer: 'Evaporation',
        explanation: 'During evaporation, liquid water changes into water vapor.',
      },
      {
        prompt: 'You reach cooler air. What turns water vapor into tiny droplets that can form a cloud?',
        choices: ['Runoff', 'Evaporation', 'Condensation'],
        answer: 'Condensation',
        explanation: 'Condensation changes water vapor back into liquid droplets.',
      },
      {
        prompt: 'The cloud droplets grow and start falling. What is this called?',
        choices: ['Precipitation', 'Infiltration', 'Evaporation'],
        answer: 'Precipitation',
        explanation: 'Rain and snow are both forms of precipitation.',
      },
      {
        prompt: 'Rain lands on a hillside and flows over the ground into a stream. What is that flow called?',
        choices: ['Condensation', 'Infiltration', 'Runoff'],
        answer: 'Runoff',
        explanation: 'Runoff flows over land. Infiltration happens when water soaks into the ground.',
      },
    ],
  },
  creek: {
    title: 'Creek Rescue',
    finish: 'The choices people make on land affect the water downstream.',
    rounds: [
      {
        prompt: 'Rain is about to wash litter off a parking lot. Where can you intercept it?',
        choices: ['Pick it up before it reaches the storm drain', 'Sweep it into the storm drain', 'Move it closer to the creek'],
        answer: 'Pick it up before it reaches the storm drain',
        explanation: 'Storm drains can carry runoff and litter into nearby waterways.',
      },
      {
        prompt: 'A sloped yard sends muddy water into the creek after storms. What would help?',
        choices: ['Remove the remaining plants', 'Plant ground cover on the bare slope', 'Hose mud into the street'],
        answer: 'Plant ground cover on the bare slope',
        explanation: 'Plant roots help hold soil in place and reduce erosion.',
      },
      {
        prompt: 'You find pet waste on a trail beside the creek. What should a pet owner do?',
        choices: ['Leave it for rain to wash away', 'Drop it in the creek', 'Bag it and put it in the trash'],
        answer: 'Bag it and put it in the trash',
        explanation: 'Picking it up keeps bacteria and excess nutrients out of runoff.',
      },
    ],
  },
};

const plantSteps = [
  ['Clump small particles', 'A treatment plant can help tiny suspended particles stick together into larger clumps.'],
  ['Let the clumps settle', 'Heavier clumps sink to the bottom and can be removed.'],
  ['Filter the water', 'Water passes through a filter to remove more remaining particles.'],
  ['Disinfect the water', 'Disinfection helps control germs before water is sent into the distribution system.'],
];

games.plant = {
  title: 'Treatment Lineup',
  finish: 'You ordered one example of a drinking-water treatment process. Plants can use different steps depending on their water source.',
  rounds: plantSteps.map(([answer, explanation], index) => ({
    prompt: index === 0 ? 'What comes first at this model plant?' : 'Which remaining step comes next?',
    choices: plantSteps.slice(index).map(([step]) => step).sort(),
    answer,
    explanation,
  })),
};

const player = document.getElementById('game-player');
const title = document.getElementById('game-title');
const progress = document.getElementById('game-progress');
const prompt = document.getElementById('game-prompt');
const choices = document.getElementById('game-choices');
const feedback = document.getElementById('game-feedback');
const next = document.getElementById('game-next');
const replay = document.getElementById('game-replay');

let game;
let roundIndex;
let score;
let triedWrongChoice;

function choose(button, round) {
  if (button.textContent !== round.answer) {
    feedback.textContent = 'Try another choice.';
    const otherChoice = [...choices.children].find(choice => choice !== button && !choice.disabled);
    otherChoice?.focus();
    button.disabled = true;
    triedWrongChoice = true;
    return;
  }

  if (!triedWrongChoice) score += 1;
  button.dataset.correct = 'true';
  feedback.textContent = round.explanation;
  next.textContent = roundIndex + 1 === game.rounds.length ? 'See results' : 'Next';
  next.hidden = false;
  next.focus();
  for (const choice of choices.children) choice.disabled = true;
}

function showRound() {
  const round = game.rounds[roundIndex];
  progress.textContent = `Round ${roundIndex + 1} of ${game.rounds.length}`;
  prompt.textContent = round.prompt;
  feedback.textContent = '';
  next.hidden = true;
  replay.hidden = true;
  triedWrongChoice = false;
  const buttons = round.choices.map(label => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => choose(button, round));
    return button;
  });
  choices.replaceChildren(...buttons);
  choices.hidden = false;
}

function startGame(selectedGame) {
  game = selectedGame;
  roundIndex = 0;
  score = 0;
  player.hidden = false;
  title.textContent = game.title;
  showRound();
  title.focus();
}

for (const button of document.querySelectorAll('[data-game]')) {
  button.addEventListener('click', () => startGame(games[button.dataset.game]));
}
next.addEventListener('click', () => {
  roundIndex += 1;
  if (roundIndex < game.rounds.length) {
    showRound();
    prompt.focus();
    return;
  }

  progress.textContent = `${score} of ${game.rounds.length} correct on the first try`;
  prompt.textContent = 'Game complete';
  feedback.textContent = game.finish;
  choices.replaceChildren();
  choices.hidden = true;
  next.hidden = true;
  replay.hidden = false;
  prompt.focus();
});
replay.addEventListener('click', () => startGame(game));
