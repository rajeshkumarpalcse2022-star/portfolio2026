const MARKUP = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*)/;

/**
 * Inline rich text renderer for the About section.
 *  *text*   -> elegant italic serif highlight
 *  **text** -> bold sans-serif emphasis
 *  ***text*** -> bold + italic serif (headline stat treatment)
 */
export default function RichText({ text = "" }) {
  const tokens = text
    .split(MARKUP)
    .filter((part) => part !== "" && part !== undefined);

  return (
    <>
      {tokens.map((token, i) => {
        if (token.startsWith("***")) {
          return (
            <strong key={i} className="font-serif italic font-semibold text-white">
              {token.slice(3, -3)}
            </strong>
          );
        }
        if (token.startsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-white">
              {token.slice(2, -2)}
            </strong>
          );
        }
        if (token.startsWith("*")) {
          return (
            <em key={i} className="font-serif italic text-white/90">
              {token.slice(1, -1)}
            </em>
          );
        }
        return <span key={i}>{token}</span>;
      })}
    </>
  );
}
