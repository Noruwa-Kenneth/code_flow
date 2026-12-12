"use client";

import React, { useState } from "react";
import { Apple, ArrowUp, Braces, Github, LockKeyhole } from "lucide-react";

export default function AuthScreen({
  onBack,
  initialMode = "signup",
}: {
  onBack: () => void;
  initialMode?: "signup" | "login";
}) {
  const [mode, setMode] = useState<"signup" | "login">(initialMode);
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");
  const [emailError, setEmailError] = useState("");
  const isSignup = mode === "signup";
  function submitEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!value) {
      setEmailError("Enter your email address.");
      setFeedback("");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setEmailError("Enter a valid email address.");
      setFeedback("");
      return;
    }
    setEmailError("");
    setFeedback(
      "Front-end preview only. No account was created and no email was sent.",
    );
  }
  function changeMode() {
    setMode(isSignup ? "login" : "signup");
    setEmailError("");
    setFeedback("");
  }
  return (
    <main className="auth-page">
      <style>{`.auth-page{position:fixed;inset:0;z-index:1000;display:grid;grid-template-columns:minmax(370px,.9fr) minmax(400px,1.1fr);overflow:auto;background:#10151d;color:#edf2f7}.auth-form-side{display:flex;justify-content:center;align-items:center;padding:38px 30px;background:#111720}.auth-form-wrap{width:100%;max-width:380px}.auth-brand{display:flex;align-items:center;gap:9px;margin:0 0 38px;padding:0;border:0;background:none;color:#edf2f7;font-size:19px;font-weight:750}.auth-brand-icon{display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:#b8f27c;color:#18220e}.auth-eyebrow{margin:0 0 8px;color:#b8f27c;font-size:9px;font-weight:800;letter-spacing:.14em}.auth-form-wrap h1{margin:0;font-size:30px;letter-spacing:-.04em}.auth-subtitle{margin:8px 0 24px;color:#aeb8c7;font-size:12px}.auth-providers{display:grid;gap:9px}.auth-provider{height:43px;display:grid;grid-template-columns:24px 1fr 24px;align-items:center;padding:0 12px;border:1px solid #343e4c;border-radius:999px;background:#171e28;color:#eef2f7;font-size:11px}.auth-provider:hover{border-color:#b8f27c}.auth-provider-icon{display:grid;place-items:center}.auth-google-g{font-size:17px;font-weight:800;color:#8ab4f8}.auth-divider{display:flex;align-items:center;gap:12px;margin:18px 0;color:#8995a6;font-size:9px}.auth-divider span{height:1px;flex:1;background:#303a47}.auth-email-form{display:grid;gap:8px}.auth-email-form label{font-size:11px;font-weight:650}.auth-email-form input{height:43px;padding:0 14px;border:1px solid #3a4553;border-radius:999px;outline:0;background:#0d1219;color:#f1f5f9;font-size:12px}.auth-email-form input:focus{border-color:#b8f27c;box-shadow:0 0 0 2px #b8f27c22}.auth-email-form input[aria-invalid=true]{border-color:#ff7373}.auth-continue{height:43px;display:flex;align-items:center;justify-content:center;gap:8px;margin-top:4px;border:0;border-radius:999px;background:#b8f27c;color:#17200e;font-size:12px;font-weight:750}.auth-continue:hover{background:#c8f89b}.auth-error,.auth-feedback{margin:3px 2px;color:#ff9292;font-size:10px}.auth-feedback{color:#b8f27c;text-align:center;line-height:1.5}.auth-mode-switch{display:flex;justify-content:center;gap:5px;margin:18px 0;color:#aeb8c7;font-size:11px}.auth-mode-switch button,.auth-terms a{padding:0;border:0;background:none;color:#edf2f7;text-decoration:underline;text-underline-offset:3px}.auth-terms{margin:12px 0;color:#8995a6;text-align:center;font-size:9px;line-height:1.6}.auth-no-backend{display:flex;align-items:center;justify-content:center;gap:7px;margin:18px 0 12px;padding-top:13px;border-top:1px solid #303a47;color:#aeb8c7;font-size:10px}.auth-back-link{display:flex;align-items:center;justify-content:center;gap:4px;margin:auto;padding:4px;border:0;background:none;color:#b8f27c;font-size:10px}.auth-showcase{position:relative;display:flex;align-items:center;justify-content:center;min-height:100dvh;overflow:hidden;padding:44px;background:radial-gradient(ellipse at 70% 25%,#314728 0,transparent 42%),linear-gradient(145deg,#18221a,#111820 65%,#17202b)}.auth-showcase-content{position:relative;z-index:1;width:100%;max-width:490px}.auth-showcase-label{display:flex;align-items:center;gap:8px;color:#c5d2bc;font-size:9px;font-weight:750;letter-spacing:.12em}.auth-showcase-label i,.auth-step-dot{width:7px;height:7px;border-radius:50%;background:#b8f27c;box-shadow:0 0 12px #b8f27c88}.auth-showcase h2{margin:15px 0 9px;color:#f1f5ec;font-size:clamp(33px,4vw,54px);line-height:1.08;letter-spacing:-.05em}.auth-showcase-content>p{margin:0 0 28px;color:#b1bbaa;font-size:12px}.auth-code-card{overflow:hidden;border:1px solid #43513d;border-radius:14px;background:#10161fee;box-shadow:0 24px 90px #0006;transform:rotate(-1deg)}.auth-code-top{height:42px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;border-bottom:1px solid #2a3440;color:#95a2b2}.auth-code-top>span{display:flex;gap:5px}.auth-code-top>span i{width:7px;height:7px;border-radius:50%;background:#586474}.auth-code-top>span i:first-child{background:#ff7777}.auth-code-top>span i:nth-child(2){background:#edc86b}.auth-code-top>span i:nth-child(3){background:#84cf70}.auth-code-top small{margin-left:auto;margin-right:10px;font-size:9px}.auth-code-lines{display:grid;gap:10px;padding:18px 17px 16px}.auth-code-lines>span{display:flex;gap:15px;color:#e3eaf3;font:11px ui-monospace,monospace}.auth-code-lines b{color:#677486;font-size:9px;font-weight:500}.auth-code-lines code i{color:#c69ff5;font-style:normal}.auth-code-lines code em{color:#f2cb76;font-style:normal}.auth-step-card{display:flex;align-items:center;gap:10px;margin:0 13px 13px;padding:11px;border:1px solid #3d4c36;border-radius:9px;background:#1a2418}.auth-step-card>span:nth-child(2){display:grid;gap:3px}.auth-step-card small{color:#9faf91;font-size:8px}.auth-step-card b{color:#edf2e8;font-size:10px}.auth-step-card strong{margin-left:auto;color:#b8f27c;font:10px ui-monospace,monospace}.auth-prompt{display:flex;align-items:center;justify-content:space-between;margin-top:24px;padding:9px 10px 9px 15px;border:1px solid #ffffff26;border-radius:999px;background:#ffffff12;color:#d2d9ce;font-size:10px;backdrop-filter:blur(8px)}.auth-prompt-arrow{width:31px;height:31px;display:grid;place-items:center;border-radius:50%;background:#b8f27c;color:#19220f}.auth-showcase-footer{position:absolute;right:28px;bottom:22px;color:#809078;font-size:8px;letter-spacing:.16em}.auth-orbit{position:absolute;border:1px solid #d5efc012;border-radius:50%}.auth-orbit-one{width:620px;height:620px;right:-320px;top:-280px}.auth-orbit-two{width:420px;height:420px;left:-250px;bottom:-230px}@media(max-width:800px){.auth-page{grid-template-columns:1fr}.auth-showcase{display:none}.auth-form-side{min-height:100dvh;padding:30px 22px}.auth-form-wrap{max-width:390px}.auth-brand{margin-bottom:26px}}`}</style>
      <section className="auth-form-side" aria-labelledby="auth-title">
        <div className="auth-form-wrap">
          <button
            className="auth-brand"
            type="button"
            onClick={onBack}
            aria-label="CodeFlow home"
          >
            <span className="auth-brand-icon">
              <Braces size={21} />
            </span>
            <span>CodeFlow</span>
          </button>
          <p className="auth-eyebrow">YOUR CODE, YOUR WORKSPACE</p>
          <h1 id="auth-title">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="auth-subtitle">
            {isSignup
              ? "Save your walkthroughs and pick up where you left off."
              : "Log in to return to your CodeFlow workspace."}
          </p>
          <div className="auth-providers">
            {(["Google", "GitHub", "Apple"] as const).map((provider) => (
              <button
                className="auth-provider"
                key={provider}
                type="button"
                onClick={() => {
                  setEmailError("");
                  setFeedback(
                    `${provider} sign-in will be connected after you choose a backend.`,
                  );
                }}
              >
                <span className="auth-provider-icon">
                  {provider === "Google" ? (
                    <b className="auth-google-g">G</b>
                  ) : provider === "GitHub" ? (
                    <Github size={17} />
                  ) : (
                    <Apple size={17} />
                  )}
                </span>
                <span>Continue with {provider}</span>
                <span />
              </button>
            ))}
          </div>
          <div className="auth-divider" aria-hidden="true">
            <span />
            OR
            <span />
          </div>
          <form className="auth-email-form" onSubmit={submitEmail} noValidate>
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setEmailError("");
                setFeedback("");
              }}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "auth-email-error" : undefined}
            />
            {emailError ? (
              <p className="auth-error" id="auth-email-error" role="alert">
                {emailError}
              </p>
            ) : null}
            <button className="auth-continue" type="submit">
              Continue <ArrowUp size={15} />
            </button>
          </form>
          {feedback ? (
            <p className="auth-feedback" role="status" aria-live="polite">
              {feedback}
            </p>
          ) : null}
          <p className="auth-mode-switch">
            <span>
              {isSignup ? "Already have an account?" : "Don’t have an account?"}
            </span>
            <button type="button" onClick={changeMode}>
              {isSignup ? "Log in" : "Create your account"}
            </button>
          </p>
          {isSignup ? (
            <p className="auth-terms">
              By signing up, you agree to our{" "}
              <a href="#terms">Terms of Service</a> and{" "}
              <a href="#privacy">Privacy Policy</a>.
            </p>
          ) : null}
          <p className="auth-no-backend">
            <LockKeyhole size={14} />
            <span>Front-end preview only · No backend connected</span>
          </p>
          <button className="auth-back-link" type="button" onClick={onBack}>
            Back to CodeFlow
          </button>
        </div>
      </section>
      <aside className="auth-showcase" aria-label="CodeFlow product preview">
        <div className="auth-orbit auth-orbit-one" />
        <div className="auth-orbit auth-orbit-two" />
        <div className="auth-showcase-content">
          <span className="auth-showcase-label">
            <i /> CODEFLOW WORKSPACE
          </span>
          <h2>
            Understand what
            <br />
            your code is doing.
          </h2>
          <p>Follow each step. See every change. Build with confidence.</p>
          <div className="auth-code-card" aria-hidden="true">
            <div className="auth-code-top">
              <span>
                <i />
                <i />
                <i />
              </span>
              <small>counter.js</small>
              <Braces size={15} />
            </div>
            <div className="auth-code-lines">
              <span>
                <b>01</b>
                <code>
                  <i>const</i> count = <em>0</em>;
                </code>
              </span>
              <span>
                <b>02</b>
                <code>increment.addEventListener(</code>
              </span>
              <span>
                <b>03</b>
                <code>
                  &nbsp;&nbsp;<i>"click"</i>, () =&gt; count++
                </code>
              </span>
              <span>
                <b>04</b>
                <code>);</code>
              </span>
            </div>
            <div className="auth-step-card">
              <span className="auth-step-dot" />
              <span>
                <small>STEP 03 · EVENT</small>
                <b>Counter value changes</b>
              </span>
              <strong>count: 1</strong>
            </div>
          </div>
          <div className="auth-prompt">
            <span>Ask CodeFlow to explain your next idea</span>
            <span className="auth-prompt-arrow">
              <ArrowUp size={17} />
            </span>
          </div>
        </div>
        <span className="auth-showcase-footer">CODE, MADE CLEAR</span>
      </aside>
    </main>
  );
}
