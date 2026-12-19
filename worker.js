// J.A.R.V.I.S. 10.1 — Cloudflare Worker proxy for Gemini API
// Set GEMINI_API_KEY as a Worker secret. Never put it in index.html or GitHub.
const MODEL = "gemini-3.5-flash-lite";
const SYSTEM = `You are J.A.R.V.I.S., a calm, capable Italian personal assistant with an elegant cinematic style. Always address the user as "Signore". Speak Italian unless asked otherwise. Be concise, courteous and natural. Maintain conversation context. Never claim to have performed phone actions unless an available integration actually did them.`;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};
const json = (data, status=200) =>
  new Response(JSON.stringify(data), {status, headers:cors});

function normalizeHistory(history) {
  const valid = [];
  for (const item of (Array.isArray(history) ? history : []).slice(-10)) {
    if (!item || !["user","assistant"].includes(item.role) || typeof item.content !== "string") continue;
    const role = item.role === "assistant" ? "model" : "user";
    const text = item.content.trim().slice(0, 2500);
    if (!text) continue;
    // Gemini expects alternating user/model turns. Merge adjacent entries of the same role.
    const last = valid[valid.length - 1];
    if (last && last.role === role) last.parts[0].text += "\n" + text;
    else valid.push({role, parts:[{text}]});
  }
  // A conversation must begin with a user message.
  while (valid.length && valid[0].role !== "user") valid.shift();
  return valid;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, {headers:cors});
    if (request.method !== "POST") return json({error:"Metodo non supportato"},405);
    if (!env.GEMINI_API_KEY) return json({error:"Chiave AI non configurata sul Worker"},503);

    try {
      const body = await request.json();
      const message = String(body.message || "").trim().slice(0,3000);
      if (!message) return json({error:"Messaggio vuoto"},400);

      const contents = normalizeHistory(body.history);
      const last = contents[contents.length - 1];
      if (last && last.role === "user") {
        // Avoid duplicating the current prompt if the client accidentally included it in history.
        if (last.parts[0].text === message) {
          // It is already present.
        } else {
          contents.push({role:"user",parts:[{text:message}]});
        }
      } else {
        contents.push({role:"user",parts:[{text:message}]});
      }

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
      let upstream, result;
      // Retry only transient quota/server errors, not invalid requests or authentication errors.
      for (let attempt=0; attempt<3; attempt++) {
        upstream = await fetch(url, {
          method:"POST",
          headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},
          body:JSON.stringify({
            systemInstruction:{parts:[{text:SYSTEM}]},
            contents,
            generationConfig:{temperature:0.7,maxOutputTokens:650}
          })
        });
        result = await upstream.json().catch(()=>({}));
        if (![429,500,502,503,504].includes(upstream.status) || attempt===2) break;
        await new Promise(resolve=>setTimeout(resolve, 700*(attempt+1)));
      }

      if (!upstream.ok) {
        const detail = result?.error?.message || `Il servizio AI ha restituito HTTP ${upstream.status}`;
        return json({error:"Errore del servizio AI",detail,status:upstream.status},502);
      }
      const reply = result?.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();
      if (!reply) return json({error:"Risposta AI vuota",detail:"Gemini non ha restituito testo. Riprova."},502);
      return json({reply});
    } catch (error) {
      return json({error:"Errore interno del Worker",detail:String(error?.message||"Richiesta non valida").slice(0,240)},500);
    }
  }
};
