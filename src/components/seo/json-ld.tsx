type JsonLdPrimitive = string | number | boolean | null;
type JsonLdValue = JsonLdPrimitive | JsonLdObject | readonly JsonLdValue[];
type JsonLdObject = { readonly [key: string]: JsonLdValue | undefined };

export type WebSiteJsonLd = JsonLdObject & {
  readonly "@context": "https://schema.org";
  readonly "@type": "WebSite";
  readonly name: string;
  readonly url: string;
};

export type OrganizationJsonLd = JsonLdObject & {
  readonly "@context": "https://schema.org";
  readonly "@type": "Organization";
  readonly name: string;
  readonly url: string;
};

export type SoftwareApplicationJsonLd = JsonLdObject & {
  readonly "@context": "https://schema.org";
  readonly "@type": "SoftwareApplication";
  readonly name: string;
  readonly applicationCategory: string;
};

type JsonLdProps = { data: JsonLdObject };

export function JsonLd({ data }: JsonLdProps) {
  const serialized = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialized }} />;
}
