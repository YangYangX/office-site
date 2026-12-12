(() => {
  if (location.pathname.endsWith('/usage.html')) {
    const english = {"当前桌面版故事 · 下方为旧版技术参考": "Current desktop story · Legacy reference below", "桌面办公室有七位可绑定智能体的员工，以及从不代表智能体的虚构来访老板 Alex。员工在 09:00–17:00 上班：观测到的真实工作由员工展示，空闲同事聊天或打台球。工作时间以外，只有真实工作会让员工来加班。Office 观察宿主提供的公开回复，虚构闲聊另有标签。下方的 Skill、Boss 代表主智能体的示例和控制台配方属于旧版或开发运行环境，不是桌面版角色或通用 MCP 设置。": "The desktop office has seven agent-ready employees and Alex, a fictional visiting boss who never represents an agent. Employees attend 09:00–17:00: real observed work gets a character, while free coworkers chat or play pool. Outside those hours, only actual work brings employees in for overtime. Office observes host-supplied public replies; fictional banter is labelled separately. The Skill, Boss-as-main-agent examples and console recipes below describe the legacy/development runtime, not the desktop cast or generic MCP setup.", "命令": "Commands", "场景库": "Scene library", "从项目理解，过渡到可执行命令": "From understanding the office to executable commands", "这页只说明怎么阅读和使用完整 manual。完整 payload、step、NPC command 和地图对象维护在": "This page explains how to use the complete manual. Payloads, steps, NPC commands and map objects are documented in", "；场景配方库和 JSON 浏览器维护在": "; scene recipes and the JSON browser are in", "。": ".", "先理解办公室表面": "First, understand the office", "先看首页的项目介绍和截图，理解你将控制什么：NPC、对话、气泡、地图对象、交互配置和运行状态。": "Start with the introduction and screenshots to understand NPCs, dialogue, bubbles, map objects, interactions and runtime state.", "查看项目介绍": "View the introduction", "再选择命令入口": "Then choose a command entry point", "固定流程用": "For fixed sequences use", "；使用者或工具的实时意图用": "; for real-time user or tool actions use", "。 只读排查时使用": ". For read-only inspection use", "查看命令入口": "View command entry points", "最后查字典和配方": "Finally, explore references and recipes", "payload、step、command、地图对象和场景配方，是把想法变成可执行指令的查询区。": "Look up payloads, steps, commands, map objects and scene recipes to turn an idea into executable instructions.", "查看场景库": "Browse scene recipes", "事件和 command plane": "Events and command plane", "查看 runtime event、payload 类型和推荐调用入口。": "Look up runtime events, payload types and recommended entry points.", "Script Step 字典": "Script Step reference", "查每一种 step 的字段、约束和使用方式。": "Find each step's fields, constraints and usage.", "NPC Command 字典": "NPC Command reference", "查底层 NPC command 的队列语义和参数。": "Check queue behavior and parameters for NPC commands.", "地图对象": "Map objects", "查可交互点、座位和门的对象名。": "Find names of interactive points, seats and doors."};
    const nodes = []; const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) { const node = walker.currentNode; if (!node.parentElement.closest('script,style,#theme-toggle') && node.textContent.trim()) nodes.push([node, node.textContent]); }
    const toggle = document.createElement('button'); toggle.id = 'language-toggle'; toggle.type = 'button'; document.querySelector('nav > div').prepend(toggle);
    const chinese = { 'Quick route': '快速索引', 'How to use this manual': '手册使用指南' };
    let zh = navigator.language.startsWith('zh');
    try {
      const language = localStorage.getItem('office-manual-language');
      if (language === 'zh' || language === 'en') zh = language === 'zh';
    } catch { /* Preferences can be blocked. */ }
    const apply = () => {
      document.documentElement.lang = zh ? 'zh-CN' : 'en';
      for (const [node, original] of nodes) {
        const key = original.trim().replace(/\s+/g, ' ');
        node.textContent = (zh ? chinese : english)[key] ?? original;
      }
    };
    toggle.addEventListener('click', () => {
      zh = !zh;
      try { localStorage.setItem('office-manual-language', zh ? 'zh' : 'en'); } catch { /* Session only. */ }
      apply();
    });
    apply();
  }

  // Keep the original controls, event listeners and translated in-page links.
  const root = document.documentElement;
  const nav = document.querySelector('body > header nav');
  const main = document.querySelector('main');
  const language = document.getElementById('language-toggle');
  const theme = document.getElementById('theme-toggle');
  const page = location.pathname.split('/').pop() || 'index.html';
  const labels = [];
  function label(element, en, zh) {
    labels.push([element, en, zh]);
    return element;
  }
  function link(href, en, zh) {
    const anchor = label(document.createElement('a'), en, zh);
    anchor.href = href;
    return anchor;
  }

  main.id = 'top';
  const skip = link('#top', 'Skip to content', '跳至正文');
  skip.className = 'manual-skip';
  document.body.prepend(skip);
  const icon = document.querySelector('link[rel="icon"]');
  if (icon) icon.href = '../media/icon.svg';
  const brand = document.createElement('a');
  brand.className = 'manual-brand';
  brand.href = '../index.html';
  brand.innerHTML = '<img width="34" height="34" src="../media/icon.svg" alt="">Corecent Office';
  const products = document.createElement('div');
  products.className = 'manual-products';
  products.append(link('../index.html#playground', 'Play', '试玩'), link('../index.html#downloads', 'Download', '下载'), link('../index.html#technical', 'Manuals', '手册'));
  const controls = document.createElement('div');
  controls.className = 'manual-controls';
  controls.append(language, theme);
  const jumps = nav.querySelector('div');
  const contents = document.createElement('details');
  contents.className = 'manual-contents';
  contents.append(label(document.createElement('summary'), 'Quick links', '快速导航'), jumps);
  document.addEventListener('click', event => {
    if (!contents.contains(event.target) || event.target.closest('a')) contents.open = false;
  });
  contents.addEventListener('keydown', event => {
    if (event.key === 'Escape' && contents.open) {
      contents.open = false;
      contents.querySelector('summary').focus();
    }
  });
  nav.replaceChildren(brand, products, controls);
  nav.className = 'manual-masthead';

  const pages = document.createElement('nav');
  pages.className = 'manual-pages';
  for (const item of [link('usage.html', 'Start here', '入门'), link('index.html', 'Overview', '概览'), link('index.html#examples', 'Recipes', '配方'), link('manual.html', 'Reference', '技术参考')]) {
    pages.append(item);
  }
  pages.append(contents);
  main.prepend(pages);
  function highlightPage() {
    const current = page === 'index.html' && location.hash === '#examples' ? 'index.html#examples' : page;
    for (const item of pages.children) {
      if (item.getAttribute('href') === current) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    const active = pages.querySelector('[aria-current]');
    if (active) document.title = active.textContent + ' · Corecent Office';
  }
  window.addEventListener('hashchange', highlightPage);

  // The original scope text and its translations remain available on demand.
  const note = main.querySelector('aside.mb-5');
  note.classList.add('manual-site-note');
  const scope = document.createElement('details');
  scope.append(label(document.createElement('summary'), 'Desktop vs. legacy tools', '桌面版与旧版工具的区别'), ...note.children);
  const warning = label(document.createElement('span'), 'Legacy commands require the development runtime. For the desktop app, see ', '旧版命令仅适用于开发环境。使用桌面版请查看');
  const setup = link('../index.html#get-started', 'MCP setup →', 'MCP 设置 →');
  note.append(warning, setup, scope);
  if ('0.2.16' !== '0.2.16') {
    const release = label(document.createElement('p'), 'Documentation v0.2.16. Downloads are v0.2.16 and exclude newer changes.', '文档版本为 0.2.16。当前下载版本为 0.2.16，尚未包含新版改动。');
    release.id = 'release-notice';
    note.prepend(release);
  }

  // Let the three guide columns use the full width under the cover illustration.
  const stats = main.querySelector('.manual-stat')?.parentElement;
  if (stats) main.querySelector('.hero-stage').append(stats);
  const update = () => {
    const zh = root.lang.startsWith('zh');
    const dark = root.dataset.theme === 'dark';
    for (const [element, en, cn] of labels) element.textContent = zh ? cn : en;
    nav.setAttribute('aria-label', zh ? '主导航' : 'Main navigation');
    pages.setAttribute('aria-label', zh ? '开发者手册' : 'Developer manuals');
    note.setAttribute('aria-label', zh ? '开发环境说明' : 'Development runtime');
    language.textContent = zh ? 'EN' : '中文';
    language.setAttribute('aria-label', zh ? 'Switch to English' : 'Switch to Chinese');
    theme.textContent = zh ? (dark ? '浅色' : '深色') : (dark ? 'Light' : 'Dark');
    theme.setAttribute('aria-label', zh ? (dark ? '切换到浅色主题' : '切换到深色主题') : (dark ? 'Switch to light theme' : 'Switch to dark theme'));
    highlightPage();
  };
  new MutationObserver(update).observe(root, { attributes: true, attributeFilter: ['lang', 'data-theme'] });
  update();

  // Keep the control outside the clipped video frame and load recordings on demand.
  for (const image of document.querySelectorAll('img[data-gif-src]')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'manual-recording';
    let playing = false;
    const caption = () => {
      button.textContent = root.lang.startsWith('zh') ? (playing ? '停止播放' : '播放录制的 GIF') : (playing ? 'Stop recording preview' : 'Play recorded GIF');
    };
    button.addEventListener('click', () => {
      playing = !playing;
      image.src = playing ? image.dataset.gifSrc : 'resources/office-map.png';
      caption();
    });
    new MutationObserver(caption).observe(root, { attributes: true, attributeFilter: ['lang'] });
    image.parentElement.after(button);
    caption();
  }
})();
