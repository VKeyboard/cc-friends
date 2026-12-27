const kv = await Deno.openKv();
const C = (s: unknown) => String(s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
const H = { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
const get = async (k: string[]) => (await kv.get(k)).value;
const put = (k: string[], v: unknown) => kv.set(k, v);

Deno.serve(async (req) => {
  const u = new URL(req.url), p = u.pathname;
  if (req.method === "OPTIONS") return J({ ok: 1 });
  let b: any = {};
  if (req.method === "POST") { try { b = await req.json(); } catch { } }
  if (p === "/" || p === "/health") return J({ ok: 1 });
  if (p === "/player") {
    const c = C(b.code); if (!c) return J({ e: "code" }, 400);
    await put(["p", c], { code: c, at: Date.now() });
    return J({ code: c, friends: ((await get(["f", c])) as string[] || []).length });
  }
  if (p === "/friend") {
    const a = C(b.code), o = C(b.friend);
    if (!a || !o || a === o) return J({ e: "codes" }, 400);
    const fa = ((await get(["f", a])) as string[]) || [];
    const fo = ((await get(["f", o])) as string[]) || [];
    if (!fa.includes(o)) fa.push(o);
    if (!fo.includes(a)) fo.push(a);
    await put(["f", a], fa); await put(["f", o], fo);
    return J({ ok: 1, friends: fa.length });
  }
  if (p === "/friends") {
    const c = C(u.searchParams.get("code"));
    return J({ friends: ((await get(["f", c])) as string[]) || [] });
  }
  if (p === "/life") {
    const a = C(b.from), o = C(b.to);
    if (!a || !o) return J({ e: "codes" }, 400);
    const fo = ((await get(["f", o])) as string[]) || [];
    if (!fo.includes(a)) return J({ e: "not friends" }, 403);
    const n = Number((await get(["l", o])) || 0) + 1;
    await put(["l", o], Math.min(9, n));
    return J({ ok: 1 });
  }
  if (p === "/inbox") {
    const c = C(u.searchParams.get("code"));
    const n = Number((await get(["l", c])) || 0);
    await put(["l", c], 0);
    return J({ lives: n });
  }
  if (p === "/card" && req.method === "POST") {
    const c = C(b.code); if (!c) return J({ e: "code" }, 400);
    const k = b.card || {};
    await put(["c", c], { code: c, name: String(k.name || "").slice(0, 24), levels: +k.levels || 0, stars: +k.stars || 0, gold: +k.gold || 0 });
    return J({ ok: 1 });
  }
  if (p === "/card") {
    const c = C(u.searchParams.get("code"));
    return J((await get(["c", c])) || { code: c, empty: 1 });
  }
  return J({ e: "nf" }, 404);
});
