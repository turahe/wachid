export function BlogHero() {
  return (
    <section className="blog-hero" aria-labelledby="blog-hero-heading">
      <div className="blog-hero__bricks" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="blog-hero__copy">
        <h1 id="blog-hero-heading">Notes from the stack</h1>
        <p>
          Short essays on queues, failure, caches, and the systems that have to keep working after
          the diagram is forgotten.
        </p>
      </div>
    </section>
  );
}
