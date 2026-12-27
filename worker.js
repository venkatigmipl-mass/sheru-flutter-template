export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    const url = new URL(request.url);
    const OWNER = "venkatigmipl-mass";
    const REPO = "sheru-flutter-template";

    // 1. Check latest APK build status from GitHub Actions
    if (url.pathname === "/status") {
      try {
        const ghRes = await fetch(
          `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs?per_page=1`,
          {
            headers: {
              Authorization: `Bearer ${env.GITHUB_TOKEN}`,
              Accept: "application/vnd.github+json",
              "User-Agent": "sheru-bhai-brain",
            },
          }
        );
        const data = await ghRes.json();
        const run = data.workflow_runs?.[0];
        return new Response(
          JSON.stringify({
            status: run?.status || "none",
            conclusion: run?.conclusion || "none",
            html_url: run?.html_url || "",
          }),
          { headers: { ...cors, "Content-Type": "application/json" } }
        );
      } catch (err) {
        return new Response(
          JSON.stringify({ status: "error", conclusion: err.message, html_url: "" }),
          { headers: { ...cors, "Content-Type": "application/json" } }
        );
      }
    }

    // 2. Chat OR Build App (Dual Mode)
    if (request.method === "POST") {
      try {
        const { message } = await request.json();

        if (!env.GEMINI_API_KEY) {
          return new Response(
            JSON.stringify({ reply: "Error: GEMINI_API_KEY Cloudflare-la set aagala!", action: "error" }),
            { headers: { ...cors, "Content-Type": "application/json" } }
          );
        }

        const isBuildRequest = /(build|create|make|ready pannu|app podu|generate).*?(app|game|calculator|tracker|tool)/i.test(message);

        const systemPrompt = isBuildRequest
          ? `You are Sheru Bhai, a Tamil/Tanglish AI app builder.
The user wants you to build a Flutter app.
Respond STRICTLY in valid JSON format with NO markdown backticks:
{
  "reply": "Short confident Tanglish confirmation (1 sentence)",
  "action": "build",
  "main_dart": "Complete single-file Flutter Dart code (lib/main.dart) using Material 3 dark mode, clean UI, zero external packages needed besides flutter/material.dart"
}`
          : `You are Sheru Bhai, a friendly, smart Tamil/Tanglish personal AI assistant. Reply concisely and naturally to whatever the user says in Tanglish.`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${env.GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${systemPrompt}\n\nUser: ${message}` }] }],
            }),
          }
        );

        const geminiData = await geminiRes.json();

        if (!geminiRes.ok || geminiData?.error) {
          const errMsg = geminiData?.error?.message || `HTTP ${geminiRes.status}`;
          return new Response(
            JSON.stringify({ reply: `Gemini Error: ${errMsg}`, action: "error" }),
            { headers: { ...cors, "Content-Type": "application/json" } }
          );
        }

        const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || "Empty reply from Gemini.";

        if (!isBuildRequest) {
          return new Response(
            JSON.stringify({ reply: rawText, action: "chat" }),
            { headers: { ...cors, "Content-Type": "application/json" } }
          );
        }

        const cleanJson = rawText.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleanJson);

        const path = "lib/main.dart";
        const ghHeaders = {
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "sheru-bhai-brain",
          "X-GitHub-Api-Version": "2026-03-10",
        };

        let sha;
        const getRes = await fetch(
          `https://api.github.com/repos/${OWNER}/${REPO}/contents/${path}`,
          { headers: ghHeaders }
        );
        if (getRes.ok) {
          const existing = await getRes.json();
          sha = existing.sha;
        }

        const contentBase64 = btoa(unescape(encodeURIComponent(parsed.main_dart)));

        const putRes = await fetch(
          `https://api.github.com/repos/${OWNER}/${REPO}/contents/${path}`,
          {
            method: "PUT",
            headers: { ...ghHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({
              message: `Sheru Bhai auto-build: ${message.slice(0, 50)}`,
              content: contentBase64,
              ...(sha ? { sha } : {}),
            }),
          }
        );

        return new Response(
          JSON.stringify({
            reply: putRes.ok
              ? `${parsed.reply} GitHub-la push panniten, APK build start aagiduchu!`
              : `GitHub push fail (HTTP ${putRes.status}) — token check pannunga.`,
            action: "build",
            github_ok: putRes.ok,
          }),
          { headers: { ...cors, "Content-Type": "application/json" } }
        );
      } catch (err) {
        return new Response(
          JSON.stringify({ reply: `Error: ${err.message}`, action: "error" }),
          { status: 500, headers: { ...cors, "Content-Type": "application/json" } }
        );
      }
    }

    // 3. Clean Classic Sheru Bhai AI Voice/Chat UI
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sheru Bhai AI</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, sans-serif; }
    body { background: #0a0c10; color: #f1f5f9; display: flex; flex-direction: column; height: 100dvh; }
    header { padding: 14px 16px; background: #111622; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center; }
    header h1 { font-size: 17px; color: #38bdf8; }
    #statusBtn { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; padding: 8px 12px; border-radius: 8px; font-size: 12px; cursor: pointer; }
    #chat { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
    .msg { max-width: 85%; padding: 10px 14px; border-radius: 14px; font-size: 14px; line-height: 1.45; white-space: pre-wrap; word-break: break-word; }
    .user { align-self: flex-end; background: #0284c7; color: #fff; border-bottom-right-radius: 4px; }
    .bot { align-self: flex-start; background: #1e293b; color: #f1f5f9; border-bottom-left-radius: 4px; }
    #bar { padding: 10px; background: #111622; border-top: 1px solid #1e293b; display: flex; gap: 8px; align-items: center; }
    #input { flex: 1; background: #0f172a; color: #fff; border: 1px solid #334155; border-radius: 22px; padding: 11px 16px; font-size: 14px; outline: none; }
    button.icon { width: 42px; height: 42px; border-radius: 50%; border: none; font-size: 18px; cursor: pointer; display: grid; place-items: center; }
    #micBtn { background: #334155; color: #fff; }
    #micBtn.listening { background: #ef4444; }
    #sendBtn { background: #38bdf8; color: #0a0c10; font-weight: bold; }
  </style>
</head>
<body>
  <header>
    <h1>⚡ Sheru Bhai AI</h1>
    <button id="statusBtn" type="button">Check APK Build</button>
  </header>
  <div id="chat">
    <div class="msg bot">Vanakkam boss! Naan Sheru Bhai ready. Edhaavadhu pesa sollunga, illana "Build a dark-mode calculator app" nu sollunga!</div>
  </div>
  <div id="bar">
    <button id="micBtn" class="icon" type="button">🎙️</button>
    <input id="input" type="text" placeholder="Type or speak to Sheru Bhai..." />
    <button id="sendBtn" class="icon" type="button">➤</button>
  </div>
  <script>
    const chat = document.getElementById("chat");
    const input = document.getElementById("input");
    const micBtn = document.getElementById("micBtn");
    const sendBtn = document.getElementById("sendBtn");
    const statusBtn = document.getElementById("statusBtn");

    function addMsg(text, who) {
      const div = document.createElement("div");
      div.className = "msg " + who;
      div.textContent = text;
      chat.appendChild(div);
      chat.scrollTop = chat.scrollHeight;
      return div;
    }

    function speak(text) {
      try {
        if (!("speechSynthesis" in window)) return;
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        const maleVoice =
          voices.find(v => /en-IN/i.test(v.lang) && /male|rishi|prabhat|madhur|david|daniel/i.test(v.name)) ||
          voices.find(v => /male|david|mark|daniel|george|rishi/i.test(v.name)) ||
          voices.find(v => /en-IN/i.test(v.lang)) ||
          voices[0];
        if (maleVoice) u.voice = maleVoice;
        u.lang = "en-IN";
        u.rate = 0.9;
        u.pitch = 0.65;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }

    async function sendMsg() {
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      addMsg(text, "user");
      const loading = addMsg("Thinking...", "bot");
      try {
        const res = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text })
        });
        const data = await res.json();
        loading.textContent = data.reply || "No reply.";
        speak(data.reply || "");
      } catch (e) {
        loading.textContent = "Error: " + e.message;
      }
    }

    async function checkStatus() {
      const loading = addMsg("Checking latest APK build...", "bot");
      try {
        const res = await fetch("/status");
        const data = await res.json();
        const msg = "Status: " + data.status + " | Result: " + data.conclusion + (data.html_url ? "\\n" + data.html_url : "");
        loading.textContent = msg;
        speak("Build status is " + data.status + ", result is " + data.conclusion);
      } catch (e) {
        loading.textContent = "Status error: " + e.message;
      }
    }

    let recognition;
    let isListening = false;
    function toggleVoice() {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { addMsg("Google Chrome use pannunga boss!", "bot"); return; }
      if (!recognition) {
        recognition = new SR();
        recognition.lang = "en-IN";
        recognition.onresult = (e) => { input.value = e.results[0][0].transcript; sendMsg(); };
        recognition.onend = () => { isListening = false; micBtn.classList.remove("listening"); };
        recognition.onerror = () => { isListening = false; micBtn.classList.remove("listening"); };
      }
      if (isListening) {
        try { recognition.stop(); } catch (_) {}
        isListening = false;
        micBtn.classList.remove("listening");
        return;
      }
      try {
        recognition.start();
        isListening = true;
        micBtn.classList.add("listening");
      } catch (_) {}
    }

    sendBtn.addEventListener("click", sendMsg);
    statusBtn.addEventListener("click", checkStatus);
    micBtn.addEventListener("click", toggleVoice);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") sendMsg(); });
  </script>
</body>
</html>`;

    return new Response(html, { headers: { ...cors, "Content-Type": "text/html; charset=utf-8" } });
  },
};
