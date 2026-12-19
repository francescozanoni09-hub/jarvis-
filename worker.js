// JARVIS 9.0 — Cloudflare Worker proxy (Gemini API)
// Configure GEMINI_API_KEY as a Worker secret in the Cloudflare dashboard.
// Do not put the API key in index.html or commit it to GitHub.
const MODEL = "gemini-3.5-flash-lite";
const SYSTEM = `You are J.A.R.V.I.S., a calm, exceptionally capable Italian personal assistant inspired by a polished cinematic AI but not impersonating a real person. Always address the user as "Signore". Speak Italian unless asked otherwise. Be concise, courteous, intelligent, lightly witty when appropriate. Maintain conversation context from the supplied history. Never claim to have performed phone actions unless an available integration actually did them.`;
export default {
 async fetch(request, env) {
  const cors = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Methods": "POST, OPTIONS",
   "Access-Control-Allow-Headers": "Content-Type",
   "Content-Type": "application/json; charset=utf-8"
  };
  if (request.method === "OPTIONS") return new Response(null,{headers:cors});
  if (request.method !== "POST") return new Response(JSON.stringify({error:"POST only"}),{status:405,headers:cors});
  if (!env.GEMINI_API_KEY) return new Response(JSON.stringify({error:"Server not configured"}),{status:503,headers:cors});
  try {
   const body = await request.json();
   const message = String(body.message || "").slice(0,4000);
   if (!message.trim()) return new Response(JSON.stringify({error:"Empty message"}),{status:400,headers:cors});
   const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
   const contents = [];
   for (const item of history) {
    if (!item || !["user","assistant"].includes(item.role) || typeof item.content !== "string") continue;
    contents.push({role:item.role === "assistant" ? "model" : "user",parts:[{text:item.content.slice(0,4000)}]});
   }
   contents.push({role:"user",parts:[{text:message}]});
   const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
   const upstream = await fetch(url,{
    method:"POST",
    headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},
    body:JSON.stringify({systemInstruction:{parts:[{text:SYSTEM}]},contents,generationConfig:{temperature:0.75,maxOutputTokens:700}})
   });
   const result = await upstream.json();
   if (!upstream.ok) return new Response(JSON.stringify({error:"AI provider error",detail:result.error?.message || "Request failed"}),{status:502,headers:cors});
   const reply = result.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();
   if (!reply) return new Response(JSON.stringify({error:"Empty AI response"}),{status:502,headers:cors});
   return new Response(JSON.stringify({reply}),{headers:cors});
  } catch (e) {
   return new Response(JSON.stringify({error:"Invalid request"}),{status:400,headers:cors});
  }
 }
};
