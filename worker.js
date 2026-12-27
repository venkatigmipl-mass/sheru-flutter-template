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
            JSON.stringify({ reply: "Error: GEMINI_API_KEY Cloudflare-la set aagala!", action: "error" }),
            { headers: { ...cors, "Content-Type": "application/json" } }
          );
        }

        const isBuildRequest = /(build|create|make|ready pannu|app podu|generate).*?(app|game|calculator|tracker|tool)/i.test(message);

        const systemPrompt = isBuildRequest
          ? `You are Sheru Bhai, a stylish, calm Tamil/Tanglish lion boss AI app builder.
The user wants you to build a Flutter app.
Respond STRICTLY in valid JSON format with NO markdown backticks:
{
  "reply": "Short confident Tanglish boss confirmation (1 sentence)",
  "action": "build",
  "main_dart": "Complete single-file Flutter Dart code (lib/main.dart) using Material 3 dark mode, clean UI, zero external packages needed besides flutter/material.dart"
}`
          : `You are Sheru Bhai, the famous charismatic Lion Boss wearing a white suit and sunglasses. Speak calmly, confidently, and concisely in Tanglish (1-3 short sentences max, natural for voice).`;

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
          `https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/contents/${path}`, { headers: ghHeaders } ); if (getRes.ok) { const existing = await getRes.json(); sha = existing.sha; }  const contentBase64 = btoa(unescape(encodeURIComponent(parsed.main_dart)));  const putRes = await fetch( `https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/contents/${path}`,
          {
            method: "PUT",
            headers: { ...ghHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({
              message: `Sheru Bhai auto-build: ${message.slice(0, 50)}`, content: contentBase64, ...(sha ? { sha } : {}), }), } );  return new Response( JSON.stringify({ reply: putRes.ok ? `${parsed.reply} GitHub-la push panniten, APK build start aagiduchu!`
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
    const lionImgUrl = `https://raw.githubusercontent.com/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/main/lion.jpg.png`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sheru Bhai Live</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
    body {
      background: radial-gradient(circle at 50% 35%, #1f190c 0%, #090b10 70%);
      color: #f8fafc;
      height: 100dvh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    header {
      padding: 14px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 10;
    }
    .brand { display: flex; align-items: center; gap: 8px; }
    .dot { width: 9px; height: 9px; border-radius: 50%; background: #ef4444; box-shadow: 0 0 8px #ef4444; animation: blink 1.4s infinite; }
    @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
    .brand h1 { font-size: 16px; font-weight: 700; color: #facc15; letter-spacing: 0.4px; }
    .brand span { font-size: 11px; color: #94a3b8; }
    #statusBtn {
      background: rgba(30, 41, 59, 0.85);
      color: #e2e8f0;
      border: 1px solid #334155;
      padding: 7px 12px;
      border-radius: 999px;
      font-size: 12px;
      cursor: pointer;
    }
    #stage {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
      padding: 12px 20px;
    }
    .avatar-wrap {
      width: min(76vw, 310px);
      aspect-ratio: 3 / 4;
      border-radius: 28px;
      padding: 4px;
      background: linear-gradient(135deg, #facc15, #a16207, #1e293b);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.75);
      position: relative;
      overflow: hidden;
      transition: transform 0.25s ease, box-shadow 0.25s ease;
    }
    .avatar-wrap.idle img { animation: breathe 4s ease-in-out infinite; }
    .avatar-wrap.listening {
      box-shadow: 0 0 45px rgba(239, 68, 68, 0.65);
      background: linear-gradient(135deg, #ef4444, #991b1b);
    }
    .avatar-wrap.speaking {
      animation: speakPulse 0.45s ease-in-out infinite alternate;
      box-shadow: 0 0 55px rgba(250, 204, 21, 0.75);
    }
    @keyframes breathe {
      0%,100% { transform: scale(1); }
      50% { transform: scale(1.03); }
    }
    @keyframes speakPulse {
      from { transform: scale(1); }
      to { transform: scale(1.035); }
    }
    .avatar-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 24px;
      display: block;
      background: #111827;
    }
    #waves {
      display: flex;
      gap: 5px;
      height: 24px;
      align-items: center;
      margin-top: 14px;
      opacity: 0;
      transition: opacity 0.2s;
    }
    #waves.active { opacity: 1; }
    #waves i {
      display: block;
      width: 4px;
      height: 8px;
      border-radius: 4px;
      background: #facc15;
      animation: wave 0.5s ease-in-out infinite alternate;
    }
    #waves i:nth-child(2) { animation-delay: 0.1s; }
    #waves i:nth-child(3) { animation-delay: 0.2s; }
    #waves i:nth-child(4) { animation-delay: 0.3s; }
    #waves i:nth-child(5) { animation-delay: 0.15s; }
    @keyframes wave {
      from { height: 6px; }
