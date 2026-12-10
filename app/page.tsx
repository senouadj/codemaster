import Link from "next/link";

export default function HomePage() {
  return (
    <section className="landing">
      <div>
        <p className="eyebrow">Learn by writing code</p>
        <h1>Learn to code,<br />step by step.</h1>
        <p>CodeMaster is a place to build programming skills with short lessons and hands-on projects.</p>
        <div className="landing-actions">
          <Link className="action" href="/register">Create an account</Link>
          <Link href="/dashboard" prefetch={false}>Open dashboard</Link>
        </div>
      </div>
      <figure className="code-example">
        <figcaption>hello.js</figcaption>
        <pre><code>{'const message = "Hello, world!";\nconsole.log(message);'}</code></pre>
      </figure>
    </section>
  );
}
