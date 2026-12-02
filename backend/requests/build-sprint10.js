import { writeFileSync } from "node:fs";

const base = "{{baseUrl}}";
const event = { title: "Sprint 10 Postman Etkinliği", category: "Seminer", date: "15-12-2026", capacity: 30 };
const checks = {
  status(code) { return `pm.test("HTTP ${code}", () => pm.response.to.have.status(${code}));`; },
  noHash: `pm.test("Parola hash'i yanıtta yok", () => pm.expect(pm.response.text()).not.to.include("passwordHash"));`,
  error: `pm.test("Ortak hata biçimi", () => pm.expect(pm.response.json().error.message).to.be.a("string"));`,
};

function item(name, method, path, body, auth, assertions = [], before = []) {
  const request = { method, header: [], url: { raw: `${base}${path}`, host: [base], path: path.slice(1).split("/") } };
  if (auth === "A" || auth === "B" || auth === "changed") {
    const variable = auth === "changed" ? "changedToken" : `token${auth}`;
    request.auth = { type: "bearer", bearer: [{ key: "token", value: `{{${variable}}}`, type: "string" }] };
  } else if (auth) {
    request.header.push({ key: "Authorization", value: auth });
  }
  if (body) {
    request.header.push({ key: "Content-Type", value: "application/json" });
    request.body = { mode: "raw", raw: JSON.stringify(body), options: { raw: { language: "json" } } };
  }
  const result = { name, request, event: [{ listen: "test", script: { type: "text/javascript", exec: assertions } }] };
  if (before.length) result.event.unshift({ listen: "prerequest", script: { type: "text/javascript", exec: before } });
  return result;
}

const collection = {
  info: {
    name: "Kampüs API - Sprint 10",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
    description: "Sprint 10 kayıt, giriş, token ve etkinlik sahipliği. Yerel backend açıkken sırayla bir kez çalıştırın. Kayıt e-postaları her çalışmada yenilenir.",
  },
  variable: [
    { key: "baseUrl", value: "http://localhost:3000" },
    { key: "emailA", value: "" }, { key: "emailB", value: "" },
    { key: "passwordA", value: "" }, { key: "passwordB", value: "" },
    { key: "tokenA", value: "" }, { key: "tokenB", value: "" },
    { key: "changedToken", value: "" },
    { key: "userA", value: "" }, { key: "userB", value: "" },
    { key: "eventId", value: "" }, { key: "invalidLoginMessage", value: "" },
  ],
  item: [
    item("01 Kullanıcı A kaydı (201)", "POST", "/auth/register", { name: "Ayşe", email: "{{emailA}}", password: "{{passwordA}}" }, null,
      [checks.status(201), checks.noHash, `pm.test("Kullanıcı bilgileri", () => { const u=pm.response.json(); pm.expect(u).to.have.keys("_id","name","email"); pm.collectionVariables.set("userA",u._id); });`],
      [`const suffix=Date.now()+"_"+Math.random().toString(36).slice(2); pm.collectionVariables.set("emailA","ayse_"+suffix+"@ornek.com"); pm.collectionVariables.set("emailB","berk_"+suffix+"@ornek.com"); pm.collectionVariables.set("passwordA",suffix+"_A"); pm.collectionVariables.set("passwordB",suffix+"_B");`]),
    item("02 Aynı e-posta (409)", "POST", "/auth/register", { name: "Ayşe", email: "{{emailA}}", password: "{{passwordA}}" }, null, [checks.status(409), checks.error]),
    item("03 Eksik kayıt alanı (400)", "POST", "/auth/register", { name: "Ayşe", email: "{{emailA}}" }, null, [checks.status(400), checks.error]),
    item("04 Kullanıcı B kaydı (201)", "POST", "/auth/register", { name: "Berk", email: "{{emailB}}", password: "{{passwordB}}" }, null,
      [checks.status(201), checks.noHash, `pm.collectionVariables.set("userB",pm.response.json()._id);`]),
    item("05 Kullanıcı A girişi (200)", "POST", "/auth/login", { email: "{{emailA}}", password: "{{passwordA}}" }, null,
      [checks.status(200), checks.noHash, `pm.test("token ve user", () => { const data=pm.response.json(); pm.expect(data).to.have.keys("token","user"); pm.collectionVariables.set("tokenA",data.token); });`]),
    item("06 Kullanıcı B girişi (200)", "POST", "/auth/login", { email: "{{emailB}}", password: "{{passwordB}}" }, null,
      [checks.status(200), checks.noHash, `pm.collectionVariables.set("tokenB",pm.response.json().token);`]),
    item("07 Yanlış parola (401)", "POST", "/auth/login", { email: "{{emailA}}", password: "yanlis" }, null,
      [checks.status(401), checks.error, `pm.collectionVariables.set("invalidLoginMessage",pm.response.json().error.message);`]),
    item("08 Kayıtsız e-posta (401)", "POST", "/auth/login", { email: "yok_{{emailA}}", password: "yanlis" }, null,
      [checks.status(401), checks.error, `pm.test("Aynı hata mesajı", () => pm.expect(pm.response.json().error.message).to.equal(pm.collectionVariables.get("invalidLoginMessage")));`]),
    item("09 Token ile /auth/me (200)", "GET", "/auth/me", null, "A", [checks.status(200), checks.noHash, `pm.test("Doğru kullanıcı", () => pm.expect(pm.response.json()._id).to.equal(pm.collectionVariables.get("userA")));`]),
    item("10 Token olmadan /auth/me (401)", "GET", "/auth/me", null, null, [checks.status(401), checks.error]),
    item("11 Son harfi değiştirilmiş token (401)", "GET", "/auth/me", null, "changed", [checks.status(401), checks.error], [
      `const token = pm.collectionVariables.get("tokenA");`,
      `const last = token.endsWith("A") ? "Q" : "A";`,
      `pm.collectionVariables.set("changedToken", token.slice(0, -1) + last);`,
    ]),
    item("12 Bearer olmadan (401)", "GET", "/auth/me", null, "{{tokenA}}", [checks.status(401), checks.error]),
    item("13 Herkese açık etkinlik listesi (200)", "GET", "/events", null, null, [checks.status(200), `pm.test("Liste dönüyor", () => pm.expect(pm.response.json()).to.be.an("array"));`]),
    item("14 Token olmadan etkinlik oluşturma (401)", "POST", "/events", event, null, [checks.status(401), checks.error]),
    item("15 A, sahte owner ile oluşturur (201)", "POST", "/events", { ...event, owner: "{{userB}}" }, "A",
      [checks.status(201), `pm.test("Owner token sahibinden", () => { const e=pm.response.json(); pm.expect(e.owner).to.equal(pm.collectionVariables.get("userA")); pm.collectionVariables.set("eventId",e._id); });`]),
    item("16 B, A'nın etkinliğini güncelleyemez (403)", "PATCH", "/events/{{eventId}}", { title: "Başkasının" }, "B", [checks.status(403), checks.error]),
    item("17 B, A'nın etkinliğini silemez (403)", "DELETE", "/events/{{eventId}}", null, "B", [checks.status(403), checks.error]),
    item("18 A kendi etkinliğini günceller (200)", "PATCH", "/events/{{eventId}}", { title: "Güncellenmiş Etkinlik" }, "A", [checks.status(200)]),
    item("19 A kendi etkinliğini siler (204)", "DELETE", "/events/{{eventId}}", null, "A", [checks.status(204), `pm.test("Boş yanıt", () => pm.expect(pm.response.text()).to.equal(""));`]),
  ],
};

writeFileSync(new URL("./kampus-api-sprint10.json", import.meta.url), JSON.stringify(collection, null, 2) + "\n");
