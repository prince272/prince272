"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="wrap detail">
      <h1>This page couldn’t load</h1>
      <div className="actions">
        <button className="pill primary" onClick={reset}>
          Try again
        </button>
        <a tabIndex={0} className="link" href="/">
          Return home
        </a>
      </div>
    </main>
  );
}
