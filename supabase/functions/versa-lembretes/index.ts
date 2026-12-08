// VERSA · manda os lembretes da agenda (15 min antes), mesmo com o app fechado
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const SITE = "https://raquelgadret.github.io/Versa-app/";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

type Chaves = { publica: string; privada: string };
async function chaves(): Promise<Chaves> {
  const { data } = await sb.from("push_config").select("publica, privada").eq("id", 1).maybeSingle();
  if (data) return data as Chaves;
  const k = webpush.generateVAPIDKeys();
  await sb.from("push_config").upsert({ id: 1, publica: k.publicKey, privada: k.privateKey }, { onConflict: "id", ignoreDuplicates: true });
  const r = await sb.from("push_config").select("publica, privada").eq("id", 1).single();
  if (r.error) throw r.error;
  return r.data as Chaves;
}

async function enviarPendentes(k: Chaves) {
  const agora = Date.now();
  const { data: devidos, error } = await sb.from("lembretes").select("id").eq("enviado", false).lte("quando", new Date(agora).toISOString()).limit(300);
  if (error) throw error;
  let enviados = 0;
  if (devidos && devidos.length) {
    // marca antes de mandar, para nunca chegar duas vezes
    const { data: lote } = await sb.from("lembretes").update({ enviado: true }).in("id", devidos.map((d) => d.id)).eq("enviado", false)
      .select("id, user_id, quando, titulo, corpo, tag");
    const porUsuaria = new Map<string, any[]>();
    for (const x of lote || []) {
      if (new Date(x.quando).getTime() < agora - 20 * 60000) continue; // atrasado demais: não incomoda
      if (!porUsuaria.has(x.user_id)) porUsuaria.set(x.user_id, []);
      porUsuaria.get(x.user_id)!.push(x);
    }
    for (const [uid, itens] of porUsuaria) {
      const { data: subs } = await sb.from("push_inscricoes").select("endpoint, p256dh, auth").eq("user_id", uid);
      for (const s of subs || []) {
        for (const x of itens) {
          try {
            const det = webpush.generateRequestDetails(
              { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
              JSON.stringify({ titulo: x.titulo, corpo: x.corpo, tag: x.tag }),
              { vapidDetails: { subject: SITE, publicKey: k.publica, privateKey: k.privada }, TTL: 900, urgency: "high" },
            );
            const r = await fetch(det.endpoint, { method: "POST", headers: det.headers as Record<string, string>, body: det.body });
            if (r.status === 404 || r.status === 410) { await sb.from("push_inscricoes").delete().eq("endpoint", s.endpoint); break; }
            if (r.ok) enviados++;
            else console.log("aviso recusado", r.status, await r.text());
          } catch (e) { console.log("erro ao avisar", String(e)); }
        }
      }
    }
  }
  // limpeza: lembretes antigos já enviados
  await sb.from("lembretes").delete().eq("enviado", true).lt("quando", new Date(agora - 2 * 864e5).toISOString());
  return enviados;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const k = await chaves();
    if (req.method === "GET") return json({ publica: k.publica });
    return json({ enviados: await enviarPendentes(k) });
  } catch (e) {
    return json({ erro: String((e as Error)?.message || e) }, 500);
  }
});
