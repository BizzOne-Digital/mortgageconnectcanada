export function JsonLd({ data }: { data: object }) {
  // JSON.stringify output with "<" escaped cannot break out of the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
