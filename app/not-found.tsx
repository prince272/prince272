export default function Missing() {
  return (
    <main id="main" className="wrap detail">
      <h1>Page not found</h1>
      <p>That link may have changed.</p>
      <a tabIndex={0} className="pill primary" href="/#work">
        Browse projects
      </a>
    </main>
  );
}
