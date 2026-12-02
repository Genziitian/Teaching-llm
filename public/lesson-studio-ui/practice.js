import { background, W, H } from './render.js';
const challenges = [{
  a: 1,
  h: 2,
  k: -1,
  formula: 'y = (x − 2)² − 1'
}, {
  a: -1,
  h: -3,
  k: 2,
  formula: 'y = −(x + 3)² + 2'
}, {
  a: 2,
  h: 0,
  k: 3,
  formula: 'y = 2x² + 3'
}, {
  a: -2,
  h: 3,
  k: -2,
  formula: 'y = −2(x − 3)² − 2'
}];
export function setupPractice(pages, asset, ask, canAsk) {
  const el = id => document.getElementById(id);
  const graph = el('practiceGraph'),
    ctx = graph.getContext('2d');
  const vars = ['a', 'h', 'k'];
  let challenge = -1;
  const sliders = vars.map(name => el('practice-' + name));
  const coefficients = () => Object.fromEntries(vars.map((name, i) => [name, Number(sliders[i].value)]));
  function draw() {
    const values = coefficients();
    // Standard form needs a nonzero leading coefficient.
    if (!values.a) values.a = Number(sliders[0].value = 1);
    background(ctx, 'Graph', {
      graph: values
    });
    sliders.forEach((slider, i) => {
      el('value-' + vars[i]).textContent = slider.value;
    });
  }
  sliders.forEach(slider => slider.addEventListener('input', draw));
  el('challenge').onclick = () => {
    challenge = (challenge + 1) % challenges.length;
    el('target').textContent = 'Find the vertex of ' + challenges[challenge].formula + '.';
    el('prediction').hidden = false;
    el('result').textContent = '';
    el('prediction').reset();
  };
  el('prediction').onsubmit = event => {
    event.preventDefault();
    const goal = challenges[challenge],
      form = event.currentTarget;
    if (Number(form.x.value) === goal.h && Number(form.y.value) === goal.k) {
      vars.forEach((name, i) => {
        sliders[i].value = goal[name];
      });
      draw();
      el('result').textContent = 'Correct. The plotted vertex is (' + goal.h + ', ' + goal.k + ').';
    } else {
      el('result').textContent = 'Try again. In y = a(x − h)² + k, the squared term vanishes at x = h.';
    }
  };
  const questions = pages.filter(p => p.kind.startsWith('QUESTION'));
  const chooser = el('practiceQuestion');
  chooser.replaceChildren(...questions.map(p => new Option(p.title, p.page)));
  function showQuestion() {
    const row = pages[Number(chooser.value) - 1];
    el('practicePrompt').textContent = row.prompt || row.title;
    el('worked').hidden = true;
    el('showWorking').textContent = 'Reveal worked solution';
    el('practiceBroadcast').hidden = !canAsk();
  }
  chooser.onchange = showQuestion;
  el('showWorking').onclick = async () => {
    const page = Number(chooser.value),
      solution = pages.slice(page).find(p => p.kind.startsWith('ANSWER'));
    const image = el('worked');
    try {
      image.src = await asset(solution.page + '.webp');
    } catch (e) {
      el('practicePrompt').textContent = e.message;
      return;
    }
    image.dataset.page = solution.page;
    image.alt = 'Worked solution for ' + pages[page - 1].title;
    image.hidden = !image.hidden;
    el('showWorking').textContent = image.hidden ? 'Reveal worked solution' : 'Hide solution';
  };
  el('practiceBroadcast').onclick = () => ask(el('practicePrompt').textContent);
  showQuestion();
  draw();
}
