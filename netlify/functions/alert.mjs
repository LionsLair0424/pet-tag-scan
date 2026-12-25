// Sends the alert to ntfy. The secret channel name lives in the Netlify
// environment variable NTFY_TOPIC, never in the public page.
const PETS = { keeva: "Keeva", seth: "Seth", culann: "Cu Llann" };

export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return new Response("Not configured", { status: 500 });

  let data;
  try { data = await req.json(); } catch { return new Response("Bad request", { status: 400 }); }

  const pet = PETS[String(data.pet || "").toLowerCase()] || "Your pet";
  const body = { topic, tags: ["dog", "round_pushpin"] };

  const lat = Number(data.lat), lon = Number(data.lon), acc = Number(data.acc);
  if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
    const map = `https://maps.google.com/?q=${lat},${lon}`;
    body.title = `${pet} was found!`;
    body.message = `Location within about ${Number.isFinite(acc) ? Math.round(acc) : "?"} m. Tap to open the map.`;
    body.priority = 5;
    body.click = map;
    body.actions = [{ action: "view", label: "Open map", url: map }];
  } else {
    body.title = `${pet}'s tag was scanned!`;
    body.message = "Someone just scanned the tag. Waiting to see if they share their location.";
    body.priority = 4;
  }

  const r = await fetch("https://ntfy.sh/", { method: "POST", body: JSON.stringify(body) });
  return new Response(r.ok ? "ok" : "failed", { status: r.ok ? 200 : 502 });
};

export const config = { path: "/api/alert" };
