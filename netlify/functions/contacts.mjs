// Returns the "who to call" list. The numbers live in the Netlify environment
// variable CONTACTS (format: "Name|+15551234567;Name2|+15557654321"), not in the repo.
export default async () => {
  const list = (process.env.CONTACTS || "")
    .split(";")
    .map(s => s.trim().split("|"))
    .filter(p => p.length === 2 && /^\+?[0-9]{7,15}$/.test(p[1].trim()))
    .map(([name, phone]) => ({ name: name.trim(), phone: phone.trim() }));
  return new Response(JSON.stringify(list), {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
};

export const config = { path: "/api/contacts" };
