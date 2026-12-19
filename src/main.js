import './style.css';

const stops = [
  { time: '09:10', icon: '☕', title: 'Pick up coffee', note: 'Juniper Coffee · 4 min walk', state: 'ready' },
  { time: '09:35', icon: '↗', title: 'Walk to the studio', note: 'Dry window until 10:20', state: 'weather' },
  { time: '12:20', icon: '🥬', title: 'Groceries', note: 'Market Hall · curbside slot held', state: 'held' },
  { time: '17:40', icon: '◌', title: 'Head home', note: 'Take the 18 bus · 11 min faster', state: 'transit' }
];

const app = document.querySelector('#app');
app.innerHTML = `
  <div class="noise"></div>
  <nav>
    <a class="brand" href="#top" aria-label="PulsePath home"><span class="brand-mark">P</span><span>pulsepath</span></a>
    <div class="nav-links"><a href="#how">How it works</a><a href="#impact">Your impact</a></div>
    <button class="text-button" id="navPlan">Build my plan <span>↗</span></button>
  </nav>
  <section class="hero" id="top">
    <div class="eyebrow"><span class="live-dot"></span> LIVE CONDITIONS · BROOKLYN, NY</div>
    <div class="hero-copy">
      <h1>Make room for<br><em>better days.</em></h1>
      <p>PulsePath reshapes your errands around real weather, transit, and your energy—so the planet-friendly option feels like the easy one.</p>
      <div class="hero-actions"><button class="primary" id="buildPlan">Plan my day <span>→</span></button><button class="watch" id="watchDemo"><span class="play">▶</span> See it in motion</button></div>
      <p class="microcopy">No account needed · Your first plan stays on your device</p>
    </div>
    <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div>
    <div class="sun"></div>
    <div class="forecast-card float-card"><span class="weather-icon">☀</span><div><strong>72°</strong><small>Clear until 10:20</small></div><span class="trend">+3°</span></div>
    <div class="route-card float-card"><span class="route-spark">⌁</span><div><strong>12 min saved</strong><small>by bundling your route</small></div></div>
  </section>
  <section class="planner-shell" id="planner">
    <div class="planner-heading"><div><span class="kicker">TODAY’S RHYTHM</span><h2>A day that moves<br>with you.</h2></div><div class="date-pill"><span>◉</span> Tuesday, October 8</div></div>
    <div class="planner-grid">
      <section class="itinerary card"><div class="section-label">YOUR ADAPTIVE ROUTE <span>04 STOPS</span></div><div class="timeline">${stops.map((stop, index) => `<div class="stop"><div class="time">${stop.time}</div><div class="line"><span class="node ${stop.state}">${stop.icon}</span>${index < stops.length - 1 ? '<i></i>' : ''}</div><div class="stop-detail"><strong>${stop.title}</strong><small>${stop.note}</small></div></div>`).join('')}</div><button class="replan" id="replan">✦ Rebalance this plan</button></section>
      <aside class="insight card"><div class="section-label">A GENTLE NUDGE</div><div class="leaf">✦</div><h3>Swap one small thing.</h3><p>Taking the bus home today cuts 1.8 kg of CO₂ and avoids the rain starting at 18:15.</p><div class="impact-meter"><div><span>LOWER IMPACT</span><b>82</b></div><div class="meter"><i></i></div><small>Better than 76% of similar trips</small></div><button class="ghost" id="acceptNudge">I’ll take the bus <span>→</span></button></aside>
    </div>
  </section>
  <section class="how" id="how"><span class="kicker">LESS GUESSWORK, MORE GOING</span><h2>Your city is always<br>changing. Your plan can too.</h2><div class="steps"><article><span>01</span><h3>Tell us the must-dos</h3><p>Add errands, appointments, and the way you’d like to move.</p></article><article><span>02</span><h3>We read the moment</h3><p>Weather, transit, opening hours, and route efficiency become one picture.</p></article><article><span>03</span><h3>You get the good window</h3><p>A humane plan with space to breathe—and a clear reason for every suggestion.</p></article></div></section>
  <section class="impact" id="impact"><div><span class="kicker">THE QUIET COMPOUND EFFECT</span><h2>Small choices,<br><em>measurable good.</em></h2><p>PulsePath makes lower-carbon movement visible without making your day harder.</p></div><div class="impact-stat"><strong id="carbonValue">14.2</strong><span>kg CO₂e avoided</span><small>from plans like yours this month</small><div class="mini-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></section>
  <footer><a class="brand" href="#top"><span class="brand-mark">P</span><span>pulsepath</span></a><p>Designed for the beautiful mess of real life.</p><span>Built with AWS · 2025</span></footer>
  <dialog id="planDialog"><button class="close" aria-label="Close">×</button><span class="kicker">START WITH ONE THING</span><h2>What needs to happen today?</h2><label for="task">An errand, appointment, or place</label><div class="input-row"><input id="task" placeholder="e.g. pick up a prescription" autofocus><button id="addTask">Add →</button></div><p class="dialog-result" aria-live="polite"></p></dialog>
`;

const dialog = document.querySelector('#planDialog');
const openPlan = () => dialog.showModal();
document.querySelector('#buildPlan').onclick = openPlan;
document.querySelector('#navPlan').onclick = openPlan;
document.querySelector('.close').onclick = () => dialog.close();
document.querySelector('#addTask').onclick = async () => {
  const task = document.querySelector('#task').value.trim();
  const result = document.querySelector('.dialog-result');
  if (!task) {
    result.textContent = 'Add a task first—anything you need to make room for.';
    return;
  }
  const apiUrl = import.meta.env.VITE_PLAN_API_URL;
  if (!apiUrl) {
    result.textContent = `Added “${task}”. PulsePath would place it in your clearest, lowest-impact window.`;
    return;
  }
  result.textContent = 'Finding a calmer window…';
  try {
    const response = await fetch(apiUrl, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, context: { transportPreference: 'transit' } })
    });
    const plan = await response.json();
    if (!response.ok) throw new Error(plan.message);
    result.textContent = `${plan.suggestion} ${plan.reason}`;
  } catch (_error) {
    result.textContent = 'Your plan is saved locally for now. Please try the live planner again shortly.';
  }
};
document.querySelector('#replan').onclick = (event) => { event.currentTarget.textContent = '✓ Plan refreshed for the 10:20 rain'; };
document.querySelector('#acceptNudge').onclick = (event) => { event.currentTarget.textContent = '✓ Bus route added'; document.querySelector('#carbonValue').textContent = '16.0'; };
document.querySelector('#watchDemo').onclick = () => document.querySelector('#planner').scrollIntoView({ behavior: 'smooth' });
