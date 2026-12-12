const byId = id => document.getElementById(id);
const root = document.documentElement;
const labels = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const node = walker.currentNode;
  if (Object.hasOwn(officeChinese, node.textContent.trim())) labels.push([node, node.textContent]);
}
const attributes = [...document.querySelectorAll('[aria-label], img[alt]')].map(element => {
  const name = element.hasAttribute('aria-label') ? 'aria-label' : 'alt';
  return [element, name, element.getAttribute(name)];
});
const title = document.title;
let language = navigator.language.startsWith('zh') ? 'zh' : 'en';
let theme = 'light';
try {
  const saved = localStorage.getItem('office-manual-language');
  if (saved === 'en' || saved === 'zh') language = saved;
  if ((localStorage.getItem('office-manual-theme') ?? localStorage.getItem('office-site-theme')) === 'dark') theme = 'dark';
} catch { /* Preferences still work on this page. */ }
const text = value => language === 'zh' ? officeChinese[value] ?? value : value;
function save(key, value) {
  try { localStorage.setItem('office-manual-' + key, value); } catch { /* Session only. */ }
}

// Sample quotes belong to these game characters. The site has no agent connection.
const crew = {
  ann: ['Ann', 'Business analyst', 'I found a loophole in lunch.', 'Lunch is a meeting with a sandwich. I’m the only required attendee.'],
  carl: ['Carl', 'Team architect', 'This desk needs a balcony.', 'I drew a floor plan for the snack drawer. We’re already out of space.'],
  nick: ['Nick', 'Product owner', 'Can we ship the weekend?', 'I moved Monday to the backlog. Let’s see if anyone notices.'],
  david: ['David', 'Software developer', 'It works on my desk.', 'I fixed the coffee machine. Now the printer makes espresso.'],
  eric: ['Eric', 'Tester', 'Testing one more cookie.', 'I found a bug in the cookie jar. It accepts withdrawals when empty.'],
  cecila: ['Cecila', 'Scrum master', 'Standing up counts, right?', 'Today’s stand-up was twelve seconds. Everyone agreed to sit down.'],
  jim: ['Jim', 'Software engineer', 'Pool is applied physics.', 'That was a very productive break. I finally fixed my backhand.'],
  boss: ['Alex', 'Visiting boss', 'Is it too early to leave early?', 'My door is always open. Mostly because I’ve already gone home.'],
};
const people = Object.keys(crew);
const actors = document.querySelectorAll('.actor');
let speaker = document.querySelector('.actor.boss');
let reply = false;
let selected = 'ann';
const choices = people.map(id => {
  const button = document.createElement('button');
  button.className = id;
  button.setAttribute('aria-label', crew[id][0]);
  button.title = crew[id][0];
  button.append(Object.assign(document.createElement('span'), { className: 'sprite' }));
  button.addEventListener('click', () => showProfile(id));
  byId('crew-choices').append(button);
  return button;
});
function showProfile(id) {
  selected = id;
  const [name, role, , quote] = crew[id];
  byId('worker-name').textContent = name;
  byId('worker-role').textContent = text(role);
  byId('worker-quote').textContent = '“' + text(quote) + '”';
  byId('file-number').textContent = '0' + (people.indexOf(id) + 1) + ' / 08';
  document.querySelector('.portrait').className = 'portrait ' + id;
  choices.forEach(button => button.setAttribute('aria-pressed', String(button.className === id)));
}
byId('next-person').addEventListener('click', () => showProfile(people[(people.indexOf(selected) + 1) % people.length]));
function updateSpeech() {
  const [name, , quote] = crew[speaker.dataset.person];
  byId('actor-name').textContent = name;
  byId('actor-quote').textContent = text(reply ? speaker.dataset.reply : quote);
  actors.forEach(button => button.setAttribute('aria-pressed', String(speaker === button)));
  placeSpeech();
}
function placeSpeech() {
  const bubble = document.querySelector('.quip');
  bubble.classList.toggle('upstairs', speaker.offsetTop < speaker.offsetParent.offsetHeight / 2);
  const center = speaker.offsetLeft + speaker.offsetWidth / 2;
  const half = bubble.offsetWidth / 2;
  const x = Math.max(half, Math.min(speaker.offsetParent.offsetWidth - half, center));
  bubble.style.left = x + 'px';
  bubble.style.setProperty('--tail', center - x + half + 'px');
}
actors.forEach(actor => actor.addEventListener('click', () => {
  reply = actor === speaker && !reply;
  speaker = actor;
  updateSpeech();
  showProfile(actor.dataset.person);
}));
const speechObserver = new ResizeObserver(placeSpeech);
speechObserver.observe(document.querySelector('.building'));
speechObserver.observe(document.querySelector('.quip'));

function showSystem(os) {
  document.querySelectorAll('[data-os]').forEach(button => {
    const current = os === button.dataset.os;
    button.setAttribute('aria-pressed', String(current));
    byId(button.dataset.os).hidden = !current;
  });
}
document.querySelectorAll('[data-os]').forEach(button => button.addEventListener('click', () => showSystem(button.dataset.os)));
const platform = navigator.userAgentData?.platform || navigator.platform;
showSystem(/mac/i.test(platform) ? 'mac' : /linux/i.test(platform) && !/android/i.test(navigator.userAgent) ? 'linux' : 'win');

const stop = byId('stop-demo');
const stage = byId('demo-stage');
const poster = byId('demo-poster');
const statusLine = byId('demo-status');
let opener, demoSizeObserver;
let statusText = '';
function syncDemo(frame) {
  frame.title = text('Fictional office playground');
  frame.contentWindow?.postMessage({ type: 'office-preferences', language, theme }, location.origin);
}
function playDemo(button, story) {
  const running = stage.querySelector('iframe');
  if (running) {
    running.scrollIntoView({ block: 'start' });
    running.focus({ preventScroll: true });
    return;
  }
  opener = button;
  const frame = document.createElement('iframe');
  frame.title = text('Fictional office playground');
  frame.src = `demo/index.html?lang=${language}&story=${story}&theme=${theme}`;
  frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
  frame.addEventListener('load', () => {
    if (!frame.isConnected) return;
    syncDemo(frame);
    const content = frame.contentDocument?.getElementById('root');
    statusText = content ? 'Fictional office playground' : 'The scene couldn’t load. Stop the demo and try again.';
    statusLine.textContent = text(statusText);
    if (content) {
      const fit = () => {
        const height = content.getBoundingClientRect().height;
        if (height) frame.style.height = Math.ceil(height) + 4 + 'px';
      };
      demoSizeObserver = new ResizeObserver(fit);
      demoSizeObserver.observe(content);
      fit();
    }
    frame.focus({ preventScroll: true });
  }, { once: true });
  poster.hidden = true;
  stop.hidden = statusLine.parentElement.hidden = false;
  statusText = 'Opening the theater…';
  statusLine.textContent = text(statusText);
  stage.append(frame);
  stage.parentElement.scrollIntoView({ block: 'start' });
}
for (const id of ['play-now', 'start-demo', 'start-cookie']) {
  byId(id).addEventListener('click', event => playDemo(event.currentTarget, id === 'start-cookie' ? 'cookie' : 'coffee'));
}
stop.addEventListener('click', () => {
  demoSizeObserver?.disconnect();
  stage.querySelector('iframe')?.remove();
  poster.hidden = false;
  stop.hidden = statusLine.parentElement.hidden = true;
  opener.focus();
});

let recording = false;
function updateRecordingLabel() {
  byId('recording-toggle').textContent = text(recording ? 'Stop recording' : 'Play recording');
}
byId('recording-toggle').addEventListener('click', () => {
  recording = !recording;
  byId('recorded-scene').src = recording ? 'manual/resources/team-progress-scene.gif' : 'manual/resources/office-map.png';
  updateRecordingLabel();
});

function applyTheme() {
  root.dataset.theme = theme;
  const dark = theme === 'dark';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#0e1e34' : '#fff4d6';
  byId('theme-toggle').querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
  byId('theme-toggle').setAttribute('aria-label', text(dark ? 'Switch to light theme' : 'Switch to dark theme'));
  const frame = stage.querySelector('iframe');
  if (frame) syncDemo(frame);
}
function applyLanguage() {
  const zh = language === 'zh';
  root.lang = zh ? 'zh-CN' : 'en';
  document.title = text(title);
  for (const [node, original] of labels) node.textContent = original.replace(original.trim(), text(original.trim()));
  for (const [element, name, original] of attributes) element.setAttribute(name, text(original));
  byId('language-toggle').textContent = zh ? 'EN' : '中文';
  byId('language-toggle').setAttribute('aria-label', zh ? '切换到英语' : 'Switch to Chinese');
  statusLine.textContent = text(statusText);
  showProfile(selected);
  updateSpeech();
  updateRecordingLabel();
  applyTheme();
}
byId('language-toggle').addEventListener('click', () => {
  language = language === 'en' ? 'zh' : 'en';
  save('language', language);
  applyLanguage();
});
byId('theme-toggle').addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  save('theme', theme);
  applyTheme();
});
applyLanguage();
