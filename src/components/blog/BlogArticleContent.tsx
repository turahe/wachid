import type { ArticleBlock } from "../../blog/types";

function Heading({
  as: Tag,
  id,
  text,
}: {
  as: "h2" | "h3" | "h4" | "h5" | "h6";
  id: string;
  text: string;
}) {
  return <Tag id={id}>{text}</Tag>;
}

export function BlogArticleContent({ content }: { content: ArticleBlock[] }) {
  return (
    <div className="blog-prose">
      {content.map((block, index) => {
        switch (block.type) {
          case "h2":
          case "h3":
          case "h4":
          case "h5":
          case "h6":
            return <Heading key={block.id} as={block.type} id={block.id} text={block.text} />;
          case "p":
            return <p key={index}>{block.text}</p>;
          case "ul":
            return (
              <ul key={index}>
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={index}>
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            );
          case "blockquote":
            return (
              <blockquote key={index}>
                <p>{block.text}</p>
                {block.cite ? <cite>{block.cite}</cite> : null}
              </blockquote>
            );
          case "code":
            return (
              <pre key={index}>
                <code data-language={block.language}>{block.code}</code>
              </pre>
            );
          case "table":
            return (
              <div key={index} className="blog-table-wrap">
                <table>
                  {block.caption ? <caption>{block.caption}</caption> : null}
                  <thead>
                    <tr>
                      {block.headers.map((header) => (
                        <th key={header} scope="col">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row) => (
                      <tr key={row.join("-")}>
                        {row.map((cell) => (
                          <td key={cell}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "image":
            return (
              <figure key={index}>
                <img src={block.src} alt={block.alt} />
                {block.caption ? <figcaption>{block.caption}</figcaption> : null}
              </figure>
            );
          case "embed":
            return (
              <figure key={index} className="blog-embed">
                <video controls preload="metadata" playsInline>
                  <source src={block.src} type="video/mp4" />
                  {block.title}
                </video>
                {block.caption ? <figcaption>{block.caption}</figcaption> : null}
              </figure>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
