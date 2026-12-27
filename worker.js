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

    // 0. Serve Lion Boss image directly via Worker
    if (url.pathname === "/lion") {
      const imgRes = await fetch(
        `https://raw.githubusercontent.com/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/main/lion.jpg.png`,
        {
          headers: {
            Authorization: `Bearer ${env.GITHUB_TOKEN}`,
            "User-Agent": "sheru-bhai-brain",
          },
        }
      );
      if (!imgRes.ok) {
        return new Response("Image not found", { status: imgRes.status });
      }
      return new Response(imgRes.body, {
        headers: {
          ...cors,
          "Content-Type": imgRes.headers.get("Content-Type") || "image/png",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    // 0.5. Serve Sheru Bhai Intro Audio via Worker
    if (url.pathname === "/intro") {
      const audioRes = await fetch(
        `https://raw.githubusercontent.com/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/main/intro.mp3`,
        {
          headers: {
            Authorization: `Bearer ${env.GITHUB_TOKEN}`,
            "User-Agent": "sheru-bhai-brain",
          },
        }
      );
      if (!audioRes.ok) {
        return new Response("Audio not found", { status: audioRes.status });
      }
      return new Response(audioRes.body, {
        headers: {
          ...cors,
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    // 1. Check latest APK build status from GitHub Actions
    if (url.pathname === "/status") {
      const ghRes = await fetch(
        `https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/actions/runs?per_page=1`,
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
    }

    // 2. Chat OR Build App (Dual Mode)
    if (request.method === "POST") {
      try {
        const { message } = await request.json();

        if (!env.GEMINI_API_KEY) {
          return new Response(
            JSON.stringify({ reply: "Error: GEMINI_API_KEY set aagala!", action: "error" }),
            { headers: { ...cors, "Content-Type": "application/json" } }
          );
        }

        const isBuildRequest = /(build|create|make|ready pannu|app podu|generate).*?(app|game|calculator|tracker|tool)/i.test(message);

        const systemPrompt = isBuildRequest
          ? `You are Sheru Bhai, a stylish Tamil/Tanglish lion boss AI app builder. Respond STRICTLY in valid JSON with NO markdown backticks: {"reply":"Short Tanglish confirmation","action":"build","main_dart":"Complete single-file Flutter Dart code (lib/main.dart) using Material 3 dark mode"}`
          : `You are Sheru Bhai, the charismatic Lion Boss wearing a white suit and sunglasses. Reply calmly, confidently, and concisely in Tanglish (1-3 short sentences max, natural for voice).`;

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
          `https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/contents/${path}`,
          { headers: ghHeaders }
        );
        if (getRes.ok) {
          const existing = await getRes.json();
          sha = existing.sha;
        }

        const contentBase64 = btoa(unescape(encodeURIComponent(parsed.main_dart)));

        const putRes = await fetch(
          `https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/contents/${path}`,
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
              : `GitHub push fail (HTTP ${putRes.status}) — token/owner/repo check pannunga.`,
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

    // 3. Sheru Bhai Lion Boss Live Video-Call UI
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sheru Bhai Live</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif}
    body{background:radial-gradient(circle at 50% 35%,#1f190c 0%,#090b10 70%);color:#f8fafc;height:100dvh;display:flex;flex-direction:column;overflow:hidden}
    header{padding:14px 16px;display:flex;justify-content:space-between;align-items:center;z-index:10;gap:8px}
    .brand{display:flex;align-items:center;gap:8px}
    .dot{width:9px;height:9px;border-radius:50%;background:#ef4444;box-shadow:0 0 8px #ef4444;animation:blink 1.4s infinite}
    @keyframes blink{0%,100%{opacity:1}50%{opacity:.35}}
    .brand h1{font-size:16px;font-weight:700;color:#facc15;letter-spacing:.4px}
    .brand span{font-size:11px;color:#94a3b8}
    .hdr-btns{display:flex;gap:6px}
    .hdr-btn{background:rgba(30,41,59,.85);color:#e2e8f0;border:1px solid #334155;padding:7px 11px;border-radius:999px;font-size:12px;cursor:pointer}
    #introBtn{color:#facc15;border-color:rgba(250,204,21,.5)}
    #stage{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px 20px}
    .avatar-wrap{width:min(76vw,310px);aspect-ratio:3/4;border-radius:28px;padding:4px;background:linear-gradient(135deg,#facc15,#a16207,#1e293b);box-shadow:0 20px 60px rgba(0,0,0,.75);overflow:hidden;transition:transform .25s,box-shadow .25s}
    .avatar-wrap.idle img{animation:breathe 4s ease-in-out infinite}
    .avatar-wrap.listening{box-shadow:0 0 45px rgba(239,68,68,.65);background:linear-gradient(135deg,#ef4444,#991b1b)}
    .avatar-wrap.speaking{animation:speakPulse .45s ease-in-out infinite alternate;box-shadow:0 0 55px rgba(250,204,21,.75)}
    @keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
    @keyframes speakPulse{from{transform:scale(1)}to{transform:scale(1.035)}}
    .avatar-wrap img{width:100%;height:100%;object-fit:cover;border-radius:24px;display:block;background:#111827}
    #waves{display:flex;gap:5px;height:24px;align-items:center;margin-top:14px;opacity:0;transition:opacity .2s}
    #waves.active{opacity:1}
    #waves i{display:block;width:4px;height:8px;border-radius:4px;background:#facc15;animation:wave .5s ease-in-out infinite alternate}
    #waves i:nth-child(2){animation-delay:.1s}
    #waves i:nth-child(3){animation-delay:.2s}
    #waves i:nth-child(4){animation-delay:.3s}
    #waves i:nth-child(5){animation-delay:.15s}
    @keyframes wave{from{height:6px}to{height:22px}}
    #subtitle{margin-top:12px;max-width:92%;min-height:48px;background:rgba(15,23,42,.78);border:1px solid rgba(250,204,21,.25);padding:10px 16px;border-radius:16px;font-size:14px;line-height:1.45;text-align:center}
    #stateLabel{margin-top:6px;font-size:11px;color:#94a3b8;letter-spacing:.5px;text-transform:uppercase}
    #bar{padding:12px 14px 18px;display:flex;gap:10px;align-items:center;background:rgba(9,11,16,.9);border-top:1px solid #1e293b}
    #input{flex:1;background:#111827;color:#fff;border:1px solid #334155;border-radius:24px;padding:12px 16px;font-size:14px;outline:none}
    button.ctrl{width:48px;height:48px;border-radius:50%;border:none;font-size:20px;cursor:pointer;display:grid;place-items:center;flex-shrink:0}
    #micBtn{background:#1e293b;color:#facc15;border:1px solid #facc15}
    #micBtn.listening{background:#ef4444;color:#fff;border-color:#ef4444}
    #sendBtn{background:#facc15;color:#0a0c10;font-weight:bold}
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <div class="dot"></div>
      <div><h1>SHERU BHAI LIVE</h1><span>Lion Boss AI</span></div>
    </div>
    <div class="hdr-btns">
      <button id="introBtn" class="hdr-btn" type="button">▶ Intro</button>
      <button id="statusBtn" class="hdr-btn" type="button">APK Status</button>
    </div>
  </header>
  <main id="stage">
    <div id="avatarWrap" class="avatar-wrap idle">
      <img src="/lion" alt="Sheru Bhai Lion Boss" />
    </div>
    <div id="waves"><i></i><i></i><i></i><i></i><i></i></div>
    <div id="subtitle">Vanakkam boss! Mic press panni pesunga, illana type pannunga.</div>
    <div id="stateLabel">Connected • Ready</div>
  </main>
  <div id="bar">
    <button id="micBtn" class="ctrl" type="button">🎙️</button>
    <input id="input" type="text" placeholder="Talk to Sheru Bhai..." />
    <button id="sendBtn" class="ctrl" type="button">➤</button>
  </div>
  <script>
    const avatarWrap=document.getElementById("avatarWrap");
    const waves=document.getElementById("waves");
    const subtitle=document.getElementById("subtitle");
    const stateLabel=document.getElementById("stateLabel");
    const input=document.getElementById("input");
    const micBtn=document.getElementById("micBtn");
    const sendBtn=document.getElementById("sendBtn");
    const statusBtn=document.getElementById("statusBtn");
    const introBtn=document.getElementById("introBtn");

    function setMode(m,l){avatarWrap.className="avatar-wrap "+m;waves.className=m==="speaking"?"active":"";stateLabel.textContent=l;}

    const introAudio=new Audio("/intro");
    introAudio.onplay=()=>setMode("speaking","Sheru Bhai speaking...");
    introAudio.onended=()=>setMode("idle","Connected • Ready");
    introAudio.onerror=()=>{subtitle.textContent="intro.mp3 GitHub-la upload pannunga boss!";setMode("idle","Audio missing");};
    introBtn.addEventListener("click",()=>{
      try{if("speechSynthesis" in window)window.speechSynthesis.cancel();}catch(_){}
      subtitle.textContent="20,000 sambalam vangitu nimmathiya thoonguravanum irukkan... aana 20 latcham sambathichum thookam illama thavikkiravanum irukkan.";
      introAudio.currentTime=0;
      introAudio.play().catch(()=>{});
    });

    function speak(text){
      try{
        if(!("speechSynthesis" in window))return;
        window.speechSynthesis.cancel();
        const u=new SpeechSynthesisUtterance(text);
        const voices=window.speechSynthesis.getVoices();
        const maleVoice=
          voices.find(v=>/en-IN/i.test(v.lang)&&/male|rishi|prabhat|madhur|david|daniel/i.test(v.name))||
          voices.find(v=>/male|david|mark|daniel|george|rishi/i.test(v.name))||
          voices.find(v=>/en-IN/i.test(v.lang))||
          voices[0];
        if(maleVoice)u.voice=maleVoice;
        u.lang="en-IN";
        u.rate=0.88;
        u.pitch=0.55;
        u.onstart=()=>setMode("speaking","Sheru Bhai speaking...");
        u.onend=()=>setMode("idle","Connected • Ready");
        u.onerror=()=>setMode("idle","Connected • Ready");
        window.speechSynthesis.speak(u);
      }catch(_){setMode("idle","Connected • Ready");}
    }

    async function sendMsg(){
      const text=input.value.trim();if(!text)return;
      input.value="";subtitle.textContent="Thinking...";setMode("idle","Thinking...");
      try{
        const res=await fetch("/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:text})});
        const data=await res.json();
        const reply=data.reply||"No reply.";
        subtitle.textContent=reply;speak(reply);
      }catch(e){subtitle.textContent="Error: "+e.message;setMode("idle","Connection error");}
    }

    async function checkStatus(){
      subtitle.textContent="Checking latest APK build...";
      try{
        const res=await fetch("/status");const data=await res.json();
        const msg="APK Build: "+data.status+" | Result: "+data.conclusion;
        subtitle.textContent=msg;speak(msg);
      }catch(e){subtitle.textContent="Status error: "+e.message;}
    }

    let recognition,isListening=false;
    function toggleVoice(){
      const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(!SR){subtitle.textContent="Voice-kku Google Chrome use pannunga boss!";return;}
      if(!recognition){
        recognition=new SR();recognition.lang="en-IN";
        recognition.onresult=(e)=>{input.value=e.results[0][0].transcript;sendMsg();};
        recognition.onend=()=>{isListening=false;micBtn.classList.remove("listening");if(stateLabel.textContent==="Listening...")setMode("idle","Connected • Ready");};
        recognition.onerror=()=>{isListening=false;micBtn.classList.remove("listening");setMode("idle","Connected • Ready");};
      }
      if(isListening){try{recognition.stop();}catch(_){}isListening=false;micBtn.classList.remove("listening");setMode("idle","Connected • Ready");return;}
      try{recognition.start();isListening=true;micBtn.classList.add("listening");setMode("listening","Listening...");}catch(_){}
    }

    sendBtn.addEventListener("click",sendMsg);
    statusBtn.addEventListener("click",checkStatus);
    micBtn.addEventListener("click",toggleVoice);
    input.addEventListener("keydown",(e)=>{if(e.key==="Enter")sendMsg();});
  </script>
</body>
</html>`;

    return new Response(html, { headers: { ...cors, "Content-Type": "text/html; charset=utf-8" } });
  },
};
