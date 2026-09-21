/**
 * Renders a JSON-LD structured-data script. Server component — safe to embed
 * in any page. Helps Google show rich results for the chamber and its members.
 */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
