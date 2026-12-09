import { parse } from "@babel/parser";
import type { AuthScenario, AuthSnapshot, BackendSnapshot, TraceStep } from "@/lib/trace";

export const authExample = `import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "./user.model";

const router = express.Router();

router.post("/login", async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.status(401).json({ error: "Invalid email or password" });

  const passwordMatches = await bcrypt.compare(req.body.password, user.passwordHash);
  if (!passwordMatches) return res.status(401).json({ error: "Invalid email or password" });

  const token = jwt.sign(
    { sub: user.id },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );
  res.cookie("access_token", token, { httpOnly: true, secure: true, sameSite: "strict" });
  return res.json({ user: { id: user.id, email: user.email } });
});

router.post("/logout", (_req, res) => {
  res.clearCookie("access_token");
  return res.status(204).end();
});`;

function lineOf(source: string, pattern: RegExp, fallback: number) {
  const index = source.split("\n").findIndex((line) => pattern.test(line));
  return index < 0 ? fallback : index + 1;
}

export function simulateAuthFlow(source: string, scenario: AuthScenario): TraceStep[] {
  parse(source, { sourceType: "unambiguous", plugins: ["jsx", "typescript"] });
  const isPasswordAuth = /bcrypt\.(?:compare|compareSync)\s*\(|argon2\.verify\s*\(|verifyPassword\s*\(/i.test(source);
  const hasToken = /jwt\.sign\s*\(|\.signAsync\s*\(/i.test(source);
  const hasSession = /req\.session|session\s*\(/i.test(source);
  const hasCookie = /res\.(?:cookie|clearCookie)\s*\(/i.test(source);
  const isLogout = scenario === "logout";
  if (!isLogout && !isPasswordAuth) throw new Error("Guided login scenarios need a password verification call such as bcrypt.compare() or argon2.verify(). Other auth patterns can still be read in static-analysis mode.");
  if (isLogout && !/res\.clearCookie|req\.session\.(?:destroy|delete)|logout|revoke|invalidate/i.test(source)) throw new Error("No logout route, session clear, token revoke, or cookie clear pattern was found in this snippet.");

  const routePattern = isLogout ? /(?:app|router|\w+Routes)\.(?:post|delete)\s*\(\s*["'][^"']*logout[^"']*["']/i : /(?:app|router|\w+Routes)\.(?:post)\s*\(\s*["'][^"']*(?:login|signin|sign-in)[^"']*["']/i;
  const routeMatch = source.match(isLogout ? /(?:app|router|\w+Routes)\.(post|delete)\s*\(\s*["']([^"']*logout[^"']*)["']/i : /(?:app|router|\w+Routes)\.(post)\s*\(\s*["']([^"']*(?:login|signin|sign-in)[^"']*)["']/i);
  const routeMethod = routeMatch?.[1]?.toUpperCase() ?? "POST";
  const routePath = routeMatch?.[2] ?? (isLogout ? "/logout" : "/login");
  const routeLine = lineOf(source, routePattern, lineOf(source, /(?:login|logout)\s*\(/i, 1));
  const methods: AuthSnapshot["mechanisms"] = [];
  if (isPasswordAuth) methods.push("password-hash");
  if (hasToken) methods.push("jwt");
  if (hasSession) methods.push("session");
  if (hasCookie) methods.push("cookie");
  const steps: TraceStep[] = [];
  const add = (line: number, title: string, explanation: string, phase: BackendSnapshot["phase"], auth: AuthSnapshot, status?: number, responseBody?: Record<string, string>) => {
    const snapshot: BackendSnapshot = {
      analysisMode: "simulated", routeName: "Authentication flow", phase,
      direction: phase === "request" ? "outbound" : phase === "response" || phase === "frontend" ? "inbound" : "internal",
      method: routeMethod, path: routePath, status,
      requestBody: isLogout ? {} : { email: "learner@example.com", password: scenario === "login-valid" ? "••••••••" : "incorrect password" },
      responseBody: responseBody as BackendSnapshot["responseBody"], tasks: [], nextId: 1, auth,
    };
    steps.push({ line, file: "javascript", kind: "backend", title, explanation, variables: { authenticated: auth.signedIn, credentialCheck: auth.credentialStatus }, output: [], callStack: [], backend: snapshot });
  };
  const base: AuthSnapshot = { signedIn: false, credentialStatus: "not-checked", mechanisms: methods, tokenState: "none", user: null };

  add(routeLine, isLogout ? "Logout request arrives" : "Login request arrives", isLogout ? "The client asks to end its authentication state. This is a guided scenario mapped to the logout-related code; no API request is actually sent." : "The client submits mock credentials. The password is hidden in this visualization; no real user data is read and no API request is sent.", "request", base);

  if (isLogout) {
    if (hasSession) add(lineOf(source, /req\.session/, routeLine), "Session is cleared or invalidated", "The code references session state. In a real app, logout should invalidate the server-side session so a copied session ID cannot keep working.", "middleware", { ...base, signedIn: false, tokenState: "cleared" });
    if (hasCookie) add(lineOf(source, /res\.clearCookie\s*\(/, routeLine), "Authentication cookie is cleared", "The response asks the browser to remove the authentication cookie. Cookie options must match the options used when it was created.", "response", { ...base, signedIn: false, tokenState: "cleared" }, 204, {});
    else if (hasToken) add(lineOf(source, /(?:revoke|invalidate|blacklist).*token|token.*(?:revoke|invalidate|blacklist)/i, routeLine), "Token revocation pattern found", "This source contains a token revocation or invalidation pattern. Stateless JWTs otherwise remain valid until expiry unless the server adds a revocation strategy.", "middleware", { ...base, signedIn: false, tokenState: "cleared" });
    add(routeLine, "Logout response returns", "The guided logout ends with the simulated client signed out. Clearing a cookie alone does not revoke a copied bearer token unless the backend also tracks revocation.", "frontend", { ...base, signedIn: false, tokenState: "cleared" }, 204, {});
    return steps;
  }

  if (/findOne\s*\(|findUnique\s*\(|findByEmail\s*\(/i.test(source)) add(lineOf(source, /findOne\s*\(|findUnique\s*\(|findByEmail\s*\(/i, routeLine), "Account lookup", "The server looks for the submitted account. A missing account should follow a safe failure response; this demo uses a mock account and does not query a database.", "validation", base);
  const accepted = scenario === "login-valid";
  const credentialLine = lineOf(source, /bcrypt\.(?:compare|compareSync)\s*\(|argon2\.verify\s*\(|verifyPassword\s*\(/i, routeLine);
  add(credentialLine, accepted ? "Password hash matches" : "Password hash does not match", accepted ? "The guided scenario supplies the correct mock password. A password verification function compares it with a stored hash; it does not decrypt the hash." : "The guided scenario supplies an incorrect mock password, so verification fails and the handler should return before signing a token or creating a session.", "validation", { ...base, credentialStatus: accepted ? "accepted" : "rejected", signedIn: false, tokenState: accepted ? "none" : "rejected" });
  if (!accepted) {
    add(lineOf(source, /status\s*\(\s*401\s*\)/, credentialLine), "401 response returns", "Invalid credentials produce an unauthorized response. The response should avoid revealing whether the email or password was the incorrect part.", "response", { ...base, credentialStatus: "rejected", signedIn: false, tokenState: "rejected" }, 401, { error: "Invalid email or password" });
    return steps;
  }

  let state: AuthSnapshot = { ...base, credentialStatus: "accepted", signedIn: true, user: "learner@example.com" };
  if (hasToken) {
    add(lineOf(source, /jwt\.sign\s*\(|\.signAsync\s*\(/i, credentialLine), "Access token is issued", "After credentials pass, the server signs a mock access token. A real token must use a protected secret, limited claims, and an expiry; CodeFlow does not create a usable JWT.", "mutation", { ...state, tokenState: "issued" });
    state = { ...state, tokenState: "issued" };
  }
  if (hasSession) {
    add(lineOf(source, /req\.session/, credentialLine), "Session is established", "The server records authenticated state in a session. In a real app, the session store and cookie settings determine persistence and security.", "mutation", { ...state, tokenState: "issued" });
    state = { ...state, tokenState: "issued" };
  }
  if (hasCookie) add(lineOf(source, /res\.cookie\s*\(/, credentialLine), "Token is placed in a cookie", "The server sets a cookie. HttpOnly, Secure, SameSite, expiry, CSRF defenses, and matching cookie-clearing options all matter; settings are not verified by this guided demo.", "response", { ...state, tokenState: "issued" });
  add(lineOf(source, /res\.(?:json|send)\s*\(/, routeLine), "Login response returns", "The simulated client is authenticated. The response is illustrative and contains no real token or user record.", "response", state, 200, { message: "Signed in (mock scenario)" });
  return steps;
}
