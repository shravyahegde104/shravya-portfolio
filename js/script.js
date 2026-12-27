// JavaScript interactions: welcome popup, clock, theme persistence, collection, filters and form validation.
document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light") body.classList.add("light-theme");
  themeToggle.addEventListener("click", () => {
    body.classList.toggle("light-theme");
    localStorage.setItem("portfolio-theme", body.classList.contains("light-theme") ? "light" : "dark");
  });

  const modal = document.getElementById("welcomeModal");
  const closeModal = () => modal.hidden = true;
  document.getElementById("closeWelcome").addEventListener("click", closeModal);
  document.getElementById("enterSite").addEventListener("click", closeModal);
  modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
  if (sessionStorage.getItem("welcome-seen") === "yes") modal.hidden = true;
  else { sessionStorage.setItem("welcome-seen", "yes"); }

  const clock = document.getElementById("clock");
  function updateClock() {
    const now = new Date();
    clock.textContent = now.toLocaleDateString("en-IN", {day:"2-digit", month:"short", year:"numeric"}) + " · " +
      now.toLocaleTimeString("en-IN", {hour:"2-digit", minute:"2-digit", second:"2-digit"});
  }
  updateClock(); setInterval(updateClock, 1000);

  // Dynamic hobbies/books/movies collection; saved locally in this browser.
  const input = document.getElementById("itemInput"), type = document.getElementById("itemType");
  const list = document.getElementById("collectionList"), search = document.getElementById("searchItems");
  const count = document.getElementById("itemCount"), empty = document.getElementById("collectionEmpty");
  let items = JSON.parse(localStorage.getItem("portfolio-shelf") || "[]");
  if (!items.length) items = [
    {name:"The Kite Runner", type:"Book"},
    {name:"Reading", type:"Hobby"},
    {name:"Psychological thrillers", type:"Movie"}
  ];
  function saveItems(){ localStorage.setItem("portfolio-shelf", JSON.stringify(items)); }
  function renderItems() {
    const query = search.value.trim().toLowerCase();
    const shown = items.filter(item => item.name.toLowerCase().includes(query) || item.type.toLowerCase().includes(query));
    list.innerHTML = "";
    count.textContent = `${items.length} ITEM${items.length === 1 ? "" : "S"}`;
    empty.hidden = shown.length > 0;
    if (!shown.length) empty.textContent = items.length ? "No matching entries. Try another search." : "No entries yet. Add the first item above.";
    shown.forEach(item => {
      const row = document.createElement("div"); row.className = "collection-item";
      const main = document.createElement("div"); main.className = "collection-item-main";
      const dot = document.createElement("span"); dot.className = "item-dot";
      const textWrap = document.createElement("div");
      const title = document.createElement("strong"); title.textContent = item.name;
      const subtitle = document.createElement("small"); subtitle.textContent = item.type.toUpperCase();
      textWrap.append(title, subtitle); main.append(dot, textWrap);
      const remove = document.createElement("button"); remove.className = "remove-item"; remove.type = "button"; remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${item.name}`);
      remove.addEventListener("click", () => { items = items.filter(entry => entry.id !== item.id); saveItems(); renderItems(); });
      row.append(main, remove); list.append(row);
    });
  }
  function addItem() {
    const name = input.value.trim();
    if (!name) { input.focus(); input.setCustomValidity("Please enter an item."); input.reportValidity(); input.setCustomValidity(""); return; }
    if (items.some(item => item.name.toLowerCase() === name.toLowerCase() && item.type === type.value)) {
      input.setCustomValidity("This item is already in your shelf."); input.reportValidity(); input.setCustomValidity(""); return;
    }
    items.unshift({id:Date.now().toString(), name, type:type.value});
    saveItems(); input.value = ""; renderItems(); input.focus();
  }
  document.getElementById("addItem").addEventListener("click", addItem);
  input.addEventListener("keydown", event => { if (event.key === "Enter") addItem(); });
  search.addEventListener("input", renderItems);
  // Ensure starter records have stable IDs for deletion.
  items = items.map((item, index) => ({...item, id:item.id || `starter-${index}`})); saveItems(); renderItems();

  // Project category filtering.
  document.querySelectorAll(".filter-chip").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".filter-chip").forEach(chip => chip.classList.remove("active"));
      button.classList.add("active");
      const filter = button.dataset.filter;
      document.querySelectorAll(".project-card").forEach(card => {
        card.hidden = filter !== "all" && !card.dataset.category.split(" ").includes(filter);
      });
    });
  });

  // Feedback form validation. This demo validates locally; it does not send/store messages.
  const form = document.getElementById("feedbackForm"), feedback = document.getElementById("feedback");
  const charCount = document.getElementById("charCount"), message = document.getElementById("formMessage");
  feedback.addEventListener("input", () => charCount.textContent = feedback.value.length);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const purpose = form.querySelector('input[name="purpose"]:checked');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!name) { message.textContent = "Please enter your name."; document.getElementById("fullName").focus(); return; }
    if (!emailPattern.test(email)) { message.textContent = "Please enter a valid email address."; document.getElementById("email").focus(); return; }
    if (!purpose) { message.textContent = "Please select what your message is about."; return; }
    if (feedback.value.trim().length < 10 || feedback.value.trim().length > 500) { message.textContent = "Your message must contain 10–500 characters."; feedback.focus(); return; }
    message.textContent = "Validation successful! This demo does not send messages yet.";
    form.reset(); charCount.textContent = "0";
  });
});


// Interactive skill explorer
const skillDetails = {
  programming: ["Programming", "Java supports object-oriented application development; Python is used in academic system projects; JavaScript adds browser-side interactivity; SQL supports relational data operations."],
  web: ["Web & Backend", "HTML and CSS structure and style interfaces. React and TypeScript are used in the Expense Tracker frontend, while Spring Boot supports its backend and REST API layer."],
  tools: ["Data & Tools", "MySQL is used for relational storage. Git and GitHub support version control and source hosting; VS Code and Google Colab support development and experimentation."]
};
document.querySelectorAll(".skill-explorer").forEach((card) => {
  card.addEventListener("click", () => {
    const detail = skillDetails[card.dataset.skill];
    const panel = document.getElementById("skillDetail");
    if (detail && panel) panel.innerHTML = `<strong>${detail[0]}</strong><span>${detail[1]}</span>`;
    document.querySelectorAll(".skill-explorer").forEach((item) => item.classList.toggle("selected", item === card));
  });
});

// Keyboard-accessible portfolio command terminal
const terminalForm = document.getElementById("terminalForm");
const terminalInput = document.getElementById("terminalInput");
const terminalOutput = document.getElementById("terminalOutput");
if (terminalForm && terminalInput && terminalOutput) {
  const commands = {
    help: "Available: about, skills, projects, certifications, contact, clear.",
    about: "Academic profile: Computer Science and Engineering student specialising in Data Science at SJBIT, Bengaluru.",
    skills: "Programming: Java, Python, JavaScript, SQL. Web: HTML, CSS, React, Spring Boot. Tools: MySQL, Git, GitHub, VS Code, Google Colab.",
    projects: "Projects: Expense Tracker; Digital Declutter Assistant; Vending Machine (Python); Criminal Management System (Python).",
    certifications: "NPTEL Elite — Human Computer Interaction (Hindi), 94%. THINK2IMPACT IDEATHON 2.0 — Certificate of Appreciation, IC-AISMART 2025.",
    contact: "Email: shravyahegde104@gmail.com | GitHub: github.com/shravyahegde104-collab | LinkedIn: linkedin.com/in/shravya-hegde-848918385"
  };
  terminalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const command = terminalInput.value.trim().toLowerCase();
    if (!command) return;
    if (command === "clear") terminalOutput.innerHTML = "";
    else {
      const line = document.createElement("p");
      line.className = "terminal-command";
      line.textContent = `visitor@portfolio:~$ ${command}`;
      terminalOutput.appendChild(line);
      const result = document.createElement("p");
      if (commands[command]) {
        result.textContent = commands[command];
        const target = command === "about" ? "about" : command === "skills" ? "skills" : command === "projects" ? "projects" : command === "certifications" ? "certifications" : command === "contact" ? "contact" : null;
        if (target) {
          const link = document.createElement("a");
          link.href = `#${target}`;
          link.textContent = " Open section ↗";
          link.style.color = "#f0c879";
          result.appendChild(link);
        }
      } else {
        result.className = "terminal-error";
        result.textContent = `Command not found: ${command}. Type help for the command list.`;
      }
      terminalOutput.appendChild(result);
    }
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
    terminalInput.value = "";
  });
}

// Live message preview for the feedback form
const feedbackInput = document.getElementById("feedback");
const messagePreview = document.getElementById("messagePreview");
if (feedbackInput && messagePreview) {
  const updateMessagePreview = () => {
    const value = feedbackInput.value.trim();
    messagePreview.textContent = value || "Your message preview will appear here.";
  };
  feedbackInput.addEventListener("input", updateMessagePreview);
  updateMessagePreview();
}

// Hidden experience: PROJECT AFTER HOURS. Nothing is added to the visible navigation.
(() => {
  const style = document.createElement('style');
  style.textContent = `
  #afterHours{position:fixed;inset:0;z-index:9999;display:none;place-items:center;padding:18px;background:rgba(4,8,12,.94);color:#e8e5df;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;overflow:auto}
  #afterHours.open{display:grid}#afterHours .ah-shell{width:min(760px,100%);max-height:92vh;overflow:auto;border:1px solid #75664e;background:radial-gradient(circle at 80% 0%,#26313b,#10151d 58%);box-shadow:0 25px 100px #000;border-radius:14px;padding:clamp(18px,4vw,34px);position:relative}
  #afterHours .ah-top{display:flex;justify-content:space-between;gap:12px;color:#b9a47c;font-size:11px;letter-spacing:.16em}#afterHours h2{font:clamp(28px,6vw,46px)/1.1 Georgia,serif;letter-spacing:.02em;margin:24px 0 8px;color:#f0dfbd}#afterHours p{color:#bdc3c9;line-height:1.7;font-size:13px}#afterHours .ah-close{background:none;border:1px solid #655b4a;color:#eee;padding:7px 12px;border-radius:6px;cursor:pointer}
  #afterHours .ah-panel{border:1px solid #414957;background:#111923;padding:16px;border-radius:9px;margin-top:18px}#afterHours input{background:#080d13;border:1px solid #58606b;color:#f4ead6;padding:12px;border-radius:6px;max-width:100%;font:13px monospace}#afterHours button.ah-btn{background:#d4b77f;color:#17191c;border:0;border-radius:6px;padding:11px 15px;font-weight:700;cursor:pointer;margin:5px 4px 5px 0}#afterHours button:focus-visible,#afterHours input:focus-visible{outline:2px solid #f1d59c;outline-offset:3px}
  #afterHours .ah-status{min-height:22px;color:#d4b77f;font-size:12px}#afterHours .ah-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-top:12px}#afterHours .ah-tile{aspect-ratio:1;border:1px solid #59616d;background:#202a36;color:#e6d6b5;border-radius:8px;font-size:clamp(20px,5vw,30px);cursor:pointer}#afterHours .ah-tile.matched{background:#273d37;border-color:#8cae9a}#afterHours .ah-hidden{display:none!important}#afterHours .ah-foot{font-size:10px;color:#78828c;margin-top:22px}
  `;
  document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'afterHours'; root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true'); root.setAttribute('aria-label','After Hours secret room');
  root.innerHTML = `<div class="ah-shell"><div class="ah-top"><span>ARCHIVE // 00:00</span><button class="ah-close" id="ahClose" type="button">Close ×</button></div><h2>The room behind the room.</h2><p>A quiet corner of the portfolio. You found the entrance; the archive still needs its final key.</p><div class="ah-panel" id="ahRiddle"><div style="color:#d4b77f;font-size:11px;letter-spacing:.12em">THE FIRST LOCK</div><p>“I have keys, but no locks. I have space, but no room. You can enter, but not walk in.”</p><label for="ahAnswer" style="display:block;font-size:12px;margin:12px 0 7px;color:#d9d1c3">What am I?</label><input id="ahAnswer" type="text" autocomplete="off" placeholder="Your answer"><button class="ah-btn" id="ahSolve" type="button">Unlock archive</button><div class="ah-status" id="ahRiddleStatus" aria-live="polite"></div></div><div class="ah-panel ah-hidden" id="ahArcade"><div style="color:#d4b77f;font-size:11px;letter-spacing:.12em">THE MEMORY CABINET</div><p>Match all four pairs to open the final drawer.</p><div class="ah-grid" id="ahGrid"></div><div class="ah-status" id="ahGameStatus" aria-live="polite">0 / 4 pairs found</div><p id="ahFinal" class="ah-hidden">ARCHIVE OPEN. You found the little world hidden beneath the professional one. Keep being curious.</p></div><div class="ah-foot">No links. No announcements. Just a little curiosity. Press ESC to leave.</div></div>`;
  document.body.appendChild(root);
  const close = () => { root.classList.remove('open'); document.getElementById('ahClose')?.blur(); };
  const open = () => { root.classList.add('open'); document.getElementById('ahClose').focus(); };
  document.getElementById('ahClose').addEventListener('click', close);
  root.addEventListener('click', e => { if(e.target === root) close(); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && root.classList.contains('open')) close(); });
  const answer = document.getElementById('ahAnswer');
  const solve = () => { if(answer.value.trim().toLowerCase() === 'keyboard') { document.getElementById('ahRiddle').classList.add('ah-hidden'); document.getElementById('ahArcade').classList.remove('ah-hidden'); startGame(); } else document.getElementById('ahRiddleStatus').textContent = 'Not quite. Think of the tool you used to enter this room.'; };
  document.getElementById('ahSolve').addEventListener('click', solve); answer.addEventListener('keydown',e=>{if(e.key==='Enter')solve();});
  function startGame(){ const grid=document.getElementById('ahGrid'); if(grid.dataset.ready)return; grid.dataset.ready='1'; const symbols=['✦','⌘','☾','◇','✦','⌘','☾','◇']; for(let i=symbols.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[symbols[i],symbols[j]]=[symbols[j],symbols[i]];} let first=null, lock=false, pairs=0; symbols.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.className='ah-tile';b.textContent='?';b.setAttribute('aria-label','Hidden tile '+(i+1));b.addEventListener('click',()=>{if(lock||b.classList.contains('matched')||b===first)return;b.textContent=s;b.dataset.symbol=s;if(!first){first=b;return;}if(first.dataset.symbol===s){first.classList.add('matched');b.classList.add('matched');first.disabled=b.disabled=true;first=null;pairs++;document.getElementById('ahGameStatus').textContent=pairs+' / 4 pairs found';if(pairs===4)document.getElementById('ahFinal').classList.remove('ah-hidden');}else{lock=true;const prev=first;first=null;setTimeout(()=>{prev.textContent='?';b.textContent='?';lock=false;},650);}});grid.appendChild(b);}); }
  // Secret phrase is intentionally absent from visible page content. Ignore typing in editable controls.
  let buffer=''; document.addEventListener('keydown', e => { const el=e.target; if(el && (el.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(el.tagName))) return; if(e.ctrlKey||e.altKey||e.metaKey) return; if(e.key.length!==1) return; buffer=(buffer+e.key.toLowerCase()).slice(-12); if(buffer.endsWith('midnight')){buffer='';open();} });
})();
