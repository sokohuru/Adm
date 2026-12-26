"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");

const rules = JSON.parse(fs.readFileSync("PROPOSED_FIREBASE_RULES_SELLER_PRIVACY.json", "utf8")).rules;
const admin = fs.readFileSync("index.html", "utf8");
const functions = fs.readFileSync("functions/index.js", "utf8");

assert.equal(rules[".read"], false, "Root reads must be denied by default");
assert.equal(rules[".write"], false, "Root writes must be denied by default");
assert.equal(rules.sh_sellers[".read"].includes("auth != null"), true, "Operational seller records must require authentication");
assert.equal(rules.sh_sellers_public[".read"], true, "Public seller cards must remain readable");
assert.equal(rules.sh_riders[".read"].includes("auth != null"), true, "Rider records must require authentication");
assert.equal(rules.sh_orders["$orderId"].riderCommission[".validate"].includes("auth != null"), true, "Public users must not write rider commissions");
assert.equal(rules.sh_orders["$orderId"].totalProfit[".validate"].includes("auth != null"), true, "Public users must not write order profit");
assert.equal(admin.includes("signInWithEmailAndPassword"), true, "Admin login must use Firebase Authentication");
assert.equal(admin.includes("admin1234"), false, "Default administrator credentials must not return");
assert.equal(functions.includes('whatsapp: "", // Never publish a seller phone number without explicit consent.'), true, "Seller migration must not publish phone numbers by default");
assert.equal(functions.includes("exports.bootstrapOwnerClaims"), true, "Owner-only claims bootstrap must exist");
assert.equal(functions.includes("exports.aiHqRead"), true, "AI HQ read endpoint must exist");
assert.equal(functions.includes("exports.aiHqWrite"), true, "AI HQ controlled write endpoint must exist");
console.log("Security staging invariants: PASS");
