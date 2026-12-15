"use strict";
(() => {
  const config = window.RETRY_AI_CONFIG || {};
  const form = document.getElementById("ai-chat-form");
  if (!form) return;
  const messagesEl = document.getElementById("ai-messages");
  const input = document.getElementById("ai-question");
  const send = document.getElementById("ai-send");
  const status = document.getElementById("ai-status");
  const count = document.getElementById("ai-char-count");
  const subject = document.getElementById("ai-subject");
  const level = document.getElementById("ai-level");
  const clear = document.getElementById("ai-clear");
  const history = [];
  const MAX_HISTORY = 12;
  let busy = false;
  let turnstileToken = "";
  let turnstileWidgetId = null;

  function setupTurnstile() {
    if (!config.turnstileSiteKey) { setStatus("Human verification is not configured", true); return; }
    if (!window.turnstile) { setTimeout(setupTurnstile, 250); return; }
    const container = document.getElementById("ai-turnstile");
    if (!container || turnstileWidgetId !== null) return;
    try {
      turnstileWidgetId = window.turnstile.render(container, {
        sitekey: config.turnstileSiteKey,
        callback: token => { turnstileToken = token; setStatus("Verified · Ready", false); },
        "expired-callback": () => { turnstileToken = ""; setStatus("Verification expired. Please verify again.", true); },
        "error-callback": () => { turnstileToken = ""; setStatus("Cloudflare verification could not load. Open this page in Chrome and retry.", true); }
      });
    } catch {
      turnstileToken = "";
      setStatus("Cloudflare verification could not load. Check the site key and allowed domain.", true);
    }
  }

  function setStatus(message, error) {
    status.textContent = message;
    status.dataset.state = error ? "error" : "ready";
  }
  function addMessage(role, text) {
    const wrapper = document.createElement("div");
    wrapper.className = "ai-message " + (role === "user" ? "user" : "assistant");
    const avatar = document.createElement("div");
    avatar.className = "ai-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = role === "user" ? "YOU" : "AI";
    const bubble = document.createElement("div");
    bubble.className = "ai-bubble";
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    bubble.appendChild(paragraph);
    wrapper.append(avatar, bubble);
    messagesEl.appendChild(wrapper);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return wrapper;
  }
  function updateCount() { count.textContent = input.value.length + " / 4000"; }
  function setBusy(value) { busy=value; send.disabled=value; input.disabled=value; send.textContent=value?"Teaching…":"Send question"; }

  async function sendQuestion(question) {
    if (busy) return;
    if (!config.apiUrl || config.apiUrl.includes("YOUR-SUBDOMAIN")) {
      setStatus("AI backend setup pending", true);
      addMessage("assistant", "The AI Tutor page is ready, but the secure backend URL has not been configured yet.");
      return;
    }
    const clean = question.trim();
    if (!clean || clean.length > 4000) return;
    if (!turnstileToken) {
      setStatus("Complete the Cloudflare verification widget before sending a question.", true);
      return;
    }
    addMessage("user", clean);
    history.push({role:"user",content:clean});
    if(history.length>MAX_HISTORY) history.splice(0,history.length-MAX_HISTORY);
    const context = {subject:subject.value,level:level.value,language:document.documentElement.lang==="te"?"Telugu":"Telugu or English according to the student's question"};
    setBusy(true); setStatus("Your teacher is preparing an explanation…",false);
    const pending=addMessage("assistant","Thinking…");
    try {
      const response=await fetch(config.apiUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history,context,turnstileToken})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok){
        const errors={400:"Please check your question and try again.",403:"Cloudflare could not verify this browser. Reload the page and complete verification again.",429:"The tutor is busy or the usage limit was reached. Please try later.",503:"The AI service is not configured or is temporarily unavailable."};
        throw new Error(errors[response.status]||"Unable to get a response. Please try again.");
      }
      const answer=typeof data.answer==="string"?data.answer.trim():"";
      if(!answer) throw new Error("The tutor returned an empty answer. Please try again.");
      pending.querySelector(".ai-bubble").textContent=answer;
      history.push({role:"assistant",content:answer});
      if(history.length>MAX_HISTORY) history.splice(0,history.length-MAX_HISTORY);
      setStatus("Connected · Chat is temporary",false);
    } catch(error) {
      pending.remove(); addMessage("assistant",error.message||"Something went wrong. Please try again."); setStatus("Connection issue",true);
    } finally {\n      turnstileToken = "";\n      if (window.turnstile && turnstileWidgetId !== null) window.turnstile.reset(turnstileWidgetId);\n      setBusy(false); input.focus();\n    }
  }

  form.addEventListener("submit",event=>{event.preventDefault();const q=input.value;if(!q.trim())return;input.value="";updateCount();sendQuestion(q);});
  input.addEventListener("input",updateCount);
  clear.addEventListener("click",()=>{if(busy)return;history.length=0;messagesEl.replaceChildren();addMessage("assistant","New lesson started! నమస్కారం! Ask your next question in Telugu or English.");setStatus("Chat cleared · Ready",false);input.focus();});
  document.querySelectorAll("[data-prompt]").forEach(button=>button.addEventListener("click",()=>{input.value=button.dataset.prompt;updateCount();input.focus();}));
  setStatus(config.apiUrl&&!config.apiUrl.includes("YOUR-SUBDOMAIN")?"Ready to connect":"Backend setup pending",!config.apiUrl||config.apiUrl.includes("YOUR-SUBDOMAIN"));
  updateCount();
  setupTurnstile();
})();
