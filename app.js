import {categories, newRound, role} from './game.js';
const main = document.querySelector('main');
const help = document.querySelector('dialog');
const drawings = {
  users: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 6 0 0114 0v2M16 4a4 4 0 010 7m2 3q4 1 4 7"/>',
  cards: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  play: '<path fill="currentColor" d="M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1z"/>',
  hide: '<path d="M3 3l18 18M9 5C15 3 20 8 22 12l-3 4M5 7l-3 5q6 10 15 6M9 9a4 4 0 005 5"/>',
  eye: '<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 115 2l-2 2v1m0 3v.2"/>',
  down: '<path d="M6 9l6 6 6-6"/>'
};
const icon = id => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[id]}</svg>`;
const logo = '<img class="logo" src="./title.svg" alt="Impostor">';
const crew = '<img class="crew" src="./crew.svg" alt="">';
const button = (action,label,image='',cls='primary') =>
  `<button class="${cls}" data-action="${action}">${image ? icon(image) : ''}${label}</button>`;
const esc = str => str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let names = Array(12).fill(''), count = 4, category = 'Random';
let round, index, stage, previousWord, unlockedAt = 0;
function render(screen, markup, guard = false) {
  stage = screen;
  unlockedAt = guard ? performance.now() + 420 : 0;
  main.className = screen;
  main.innerHTML = markup;
  main.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function setup() {
  round = undefined;
  render('setup',`
    <h1>${crew}${logo}</h1>
    <section>
      <div class="row">
        <h2>${icon('users')}Players</h2>
        <div class="stepper">
          <button data-action="minus" aria-label="Remove player">−</button>
          <output></output>
          <button data-action="plus" aria-label="Add player">+</button>
        </div>
      </div>
      <div id="names"></div>
      <div class="row category">
        <label for="deck">${icon('cards')}Category</label>
        <div class="select"><select id="deck">${categories.map(c=>`<option ${category===c?'selected':''}>${c}</option>`).join('')}</select>${icon('down')}</div>
      </div>
      ${button('start','Start game','play')}
    </section>
    ${button('rules','How to play','help','link')}`);
  roster();
}
function roster(){
  main.querySelector('output').textContent = count;
  main.querySelector('[data-action="minus"]').disabled = count===3;
  main.querySelector('[data-action="plus"]').disabled = count===12;
  main.querySelector('#names').innerHTML = names.slice(0,count).map((n,i)=>
    `<input data-slot="${i}" aria-label="Player ${i+1} name" placeholder="Player ${i+1}" value="${esc(n)}" maxlength="20" spellcheck="false" autocomplete="off" autocorrect="off" enterkeyhint="${i===count-1?'done':'next'}">`).join('');
}
function deal() {
  round = newRound(names.slice(0,count), category, previousWord);
  previousWord = round.word;
  index = 0;
  cover();
}
function progress() {
  return `<div class="progress" aria-hidden="true">${round.names.map((_,i)=>`<i class="${i<=index?'filled':''}"></i>`).join('')}</div>
    <small>Player ${index+1} of ${count}</small>`;
}
function cover() {
  render('covered', `${logo}<section>${progress()}
    <div class="face">${crew}<p>Pass the phone to</p>
    <h2>${esc(round.names[index])}</h2>
    <p>Only you should see your card.</p></div>
    ${button('show','Reveal my role','eye')}
    </section>`, true);
}
function show() {
  const word = role(round,index);
  render('secret', `${logo}<section>${progress()}
    <div class="face">
    <p class="badge">${round.category}</p>
    ${word ? `<p>Your secret word is</p><h2>${word}</h2><p>Remember it. Give a subtle clue when it’s your turn.</p>`
      : `<h2>You’re the impostor!</h2><p><strong>Your hint</strong><br>${round.hint}</p><p>Try to blend in.</p>`}
    </div>
    ${button('hide',index+1===count?'Hide &amp; finish':'Hide &amp; pass','hide')}
    </section>`,true);
}
function discussion() {
  render('discuss',`${logo}<section>
    <small>Everyone’s seen their card</small>
    <h2>Give a clue</h2>
    <p class="who"><strong>${esc(round.names[round.starter])}</strong> goes first</p>
    <ol>
    <li>Go clockwise. Say <strong>one related word</strong> each. Keep it subtle and never say the secret word.</li>
    <li>Discuss who might be bluffing. On three, all point to your suspect.</li>
    <li>Pick whoever gets the most votes. If it’s a tie, vote again between those players.</li>
    </ol>
    ${button('end','Reveal impostor','eye')}
    </section>`,true);
}
function result(){
  render('result',`${logo}<section>
    ${crew}<p>The impostor was</p><h2>${esc(round.names[round.impostor])}</h2>
    <div class="answer"><small>Secret word</small><h3>${round.word}</h3></div>
    <p>Voted them out? Your group wins!<br>Otherwise the impostor wins.</p>
    ${button('start','Next round','play')}</section>
    ${button('setup','Change players or category','','link')}`,true);
}
main.addEventListener('input', e => {
  if(e.target.matches('input')) names[Number(e.target.dataset.slot)] = e.target.value;
});
main.addEventListener('change', e => { if(e.target.id==='deck') category=e.target.value; });
main.addEventListener('keydown', e => {
  if(e.key==='Enter' && e.target.matches('input') && !e.isComposing){
    e.preventDefault();
    const next = e.target.nextElementSibling;
    if(next) next.focus(); else e.target.blur();
  }
});
main.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if(!btn || btn.disabled || performance.now()<unlockedAt) return;
  switch(btn.dataset.action) {
    case 'minus': if(count>3){count--; roster();} break;
    case 'plus': if(count<12){count++; roster();} break;
    case 'rules': help.showModal(); break;
    case 'start': deal(); break;
    case 'show': if(stage==='covered') show(); break;
    case 'hide': if(stage==='secret'){ if(++index===count) discussion(); else cover(); } break;
    case 'end': if(stage==='discuss') result(); break;
    case 'setup': setup(); break;
  }
});
function conceal() { if(stage==='secret') cover(); }
document.addEventListener('visibilitychange',()=>{if(document.hidden) conceal()});
window.addEventListener('pagehide',conceal);
window.addEventListener('blur',conceal);
setup();
