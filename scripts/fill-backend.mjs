/**
 * Fills a local backend with one sample site, so every page has something to show.
 * Run it once, after `pnpm migration:run` and `pnpm seed` in the backend:
 *
 *   npm run fill-backend
 *
 * It only talks to the public API (the same routes the web app and a camera box use).
 */
import { readFile } from "node:fs/promises";

// 1. DATA
const API = (process.env.API_BASE_URL ?? "http://localhost:5001").replace(/\/+$/, "") + "/v1";
const PASSWORD = "Passw0rd!demo";
const OWNER = { name: "Rahim Uddin", email: "rahim.owner@demo.com", password: PASSWORD };
const TEAM = [
  { displayName: "Nasrin Akter", email: "nasrin@demo.com", phone: "+8801811222333", role: "manager" },
  { displayName: "Karim Mia", email: "karim.guard@demo.com", phone: "+8801911444555", role: "guard" },
  { displayName: "Sumaiya Rahman", email: "sumaiya@demo.com", phone: "+8801611666777", role: "viewer" },
];

if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/)/.test(API)) {
  console.error(`This script only fills a backend on your own computer. API_BASE_URL is ${API}`);
  process.exit(1);
}

// 2. HELPERS
async function call(method, path, { token, device, body, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (device) headers.Authorization = `Device ${device}`;
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(API + path, { method, headers, body: form ?? (body ? JSON.stringify(body) : undefined) });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw Object.assign(new Error(`${method} ${path} -> ${res.status} ${JSON.stringify(data?.message ?? data)}`), { status: res.status });
  return data;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function account({ name, email, password }) {
  const made = await call("POST", "/auth/register", { body: { name, email, password } });
  if (!made.devCode) throw new Error("The backend did not return devCode. Set EXPOSE_DEV_CODES=true in its .env and restart it.");
  await call("POST", "/auth/verify-email", { body: { email, code: made.devCode } });
  return (await call("POST", "/auth/login", { body: { email, password } })).accessToken;
}

// 3. RUN
async function main() {
  let token;
  try {
    token = await account(OWNER);
  } catch (e) {
    if (e.status === 409) return console.log(`Sample data is already there. Log in as ${OWNER.email} / ${PASSWORD}`);
    throw e;
  }

  const { site, area } = await call("POST", "/onboarding", { token, body: { name: "Rahim's House, Uttara", kind: "home", address: "House 12, Road 7, Sector 4, Uttara, Dhaka" } });
  const s = `/sites/${site.id}`;
  await call("POST", `${s}/billing/plan`, { token, body: { planCode: "standard" } });
  await call("PATCH", `${s}/areas/${area.id}`, { token, body: { name: "Front gate" } });
  const walk = await call("POST", `${s}/areas`, { token, body: { name: "Side walkway" } });
  const roof = await call("POST", `${s}/areas`, { token, body: { name: "Rooftop" } });

  // The simulator replays recorded time, so ten minutes of readings can be sent in a second.
  const { device } = await call("POST", `${s}/devices`, { token, body: { kind: "simulator", name: "Home gateway" } });
  const { key } = await call("POST", `${s}/devices/${device.id}/credentials`, { token, body: { label: "sample data" } });

  const camera = (name, areaId) => call("POST", `${s}/cameras`, { token, body: { name, areaId, deviceId: device.id, sourceKind: "simulator" } });
  const camGate = await camera("Front gate", area.id);
  const camWalk = await camera("Side walkway", walk.id);
  const camRoof = await camera("Rooftop stairs", roof.id);

  const zone = (cam, name, kind, polygon) => call("POST", `${s}/cameras/${cam.id}/zones/quickstart`, { token, body: { name, kind, polygon } });
  await zone(camWalk, "Walkway after dark", "restricted", [[0.55, 0.32], [0.82, 0.3], [0.9, 0.98], [0.6, 0.98]]);
  await zone(camRoof, "Roof edge", "restricted", [[0.05, 0.4], [0.35, 0.38], [0.4, 0.95], [0.02, 0.95]]);
  const gateZone = await zone(camGate, "Gate inside line", "entrance", [[0.2, 0.55], [0.8, 0.55], [0.9, 0.95], [0.1, 0.95]]);
  const gateZoneId = (gateZone.zone ?? gateZone).id;
  await call("POST", `${s}/zones/${gateZoneId}/rules`, { token, body: { templateCode: "overcrowding", name: "Too many people at the gate", params: { max: 3 } } });

  // Two events: somebody walks into a zone and stays for 12 seconds.
  const seq = {};
  async function person(cam, box, minutesAgo) {
    const start = Date.now() - minutesAgo * 60_000;
    const readings = Array.from({ length: 14 }, (_, i) => ({
      cameraId: cam.id, seq: (seq[cam.id] = (seq[cam.id] ?? 0) + 1), capturedAt: new Date(start + i * 1000).toISOString(),
      model: { code: "core-detect", version: "1.0" }, frame: { w: 1280, h: 720 },
      detections: i < 12 ? [{ cls: "person", conf: 0.91, box }] : [],
    }));
    await call("POST", "/device/readings", { device: key, body: { readings } });
    await wait(700);
    return new Date(start + 6000).toISOString();
  }
  async function snapshot(cam, file, capturedAt, detections = []) {
    const form = new FormData();
    form.set("image", new Blob([await readFile(new URL(`../public/demo/${file}`, import.meta.url))], { type: "image/jpeg" }), file);
    form.set("meta", JSON.stringify({ cameraId: cam.id, capturedAt, detections, modelCode: "core-detect", frame: { w: 1280, h: 720 } }));
    await call("POST", "/device/snapshots", { device: key, form });
  }
  const roofBox = [0.12, 0.45, 0.1, 0.4];
  const walkBox = [0.64, 0.33, 0.13, 0.5];
  await snapshot(camRoof, "walkway-empty.jpg", await person(camRoof, roofBox, 95));
  await snapshot(camGate, "walkway-empty.jpg", new Date().toISOString());
  await call("POST", "/device/heartbeat", { device: key, body: { swVersion: "1.4.2", uptimeS: 3600, cameras: [camGate, camWalk, camRoof].map((c) => ({ cameraId: c.id, state: "ok" })) } });

  // The team: each person gets an account and accepts the invitation.
  for (const person of TEAM) {
    const theirs = await account({ name: person.displayName, email: person.email, password: PASSWORD });
    const invite = await call("POST", `${s}/members/invite`, { token, body: person });
    const inviteToken = invite.token ?? invite.inviteToken ?? invite.devToken;
    if (inviteToken) await call("POST", "/invites/accept", { token: theirs, body: { token: inviteToken } });
    if (person.role === "guard") {
      const { items } = await call("GET", `${s}/incidents?limit=5`, { token });
      const older = items.find((i) => i.cameraId === camRoof.id);
      if (older) {
        await call("POST", `${s}/incidents/${older.id}/acknowledge`, { token: theirs });
        await call("POST", `${s}/incidents/${older.id}/notes`, { token: theirs, body: { text: "Water tank cleaner, expected visit." } });
      }
    }
  }
  // The second event comes after the first one was answered, so one incident is still waiting.
  await snapshot(camWalk, "walkway-person.jpg", await person(camWalk, walkBox, 6), [{ cls: "person", conf: 0.91, box: walkBox }]);
  await call("POST", `${s}/members/contacts`, { token, body: { displayName: "Jamal (neighbour)", phone: "+8801511888999" } });
  await call("POST", `${s}/exports`, { token, body: { reportType: "incidents", format: "csv" } });
  await call("POST", "/support/tickets", { token, body: { siteId: site.id, category: "false_alarm", subject: "Walkway alert fires for our own driver", body: "Our driver parks on the walkway every night. Can I stop this alert for him?" } });

  console.log(`Done. Log in as ${OWNER.email} with password ${PASSWORD}`);
  console.log(`Team logins (same password): ${TEAM.map((t) => t.email).join(", ")}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
