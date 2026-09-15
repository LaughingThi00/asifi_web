# Media

## Identity and ownership

The frontend works with an application media identity such as `mediaId`. It never stores, constructs, guesses, or deletes Google Cloud Storage object URLs.

Example application URL:

```text
/api/v1/media/{mediaId}/content
```

The NestJS server owns the bucket, object key, upload authorization, content authorization, visibility, transformations, deletion, replacement, and GCS credentials.

Do not add `NEXT_PUBLIC_GCS_PUBLIC_MEDIA_BASE_URL`, direct bucket names, signed URL keys, or browser GCS SDK credentials.

## Frontend model

Generated API types define the transport contract. A small view model may expose only safe presentation data:

```ts
type MediaRef = {
  mediaId: string;
  kind: "image" | "video";
  visibility: "public" | "private";
  alt?: string;
  width?: number;
  height?: number;
  durationSeconds?: number;
};
```

Do not persist short-lived access URLs as durable identities.

## Components

The reusable boundary includes:

- `MediaImage`
- `MediaVideo`
- `MediaUploader`
- upload progress
- replace and delete actions
- failed-upload recovery

Components accept a media identity and obtain an application content URL or response from the server. They do not accept arbitrary storage keys from untrusted UI.

## Public and private delivery

Public media may use Next.js image optimization only when the server contract explicitly exposes a safe public application URL and dimensions are known.

Private media requires an authenticated application content path. Do not route it through image optimization when optimization would omit credentials, cache content across users, or weaken authorization. Prefer a same-origin server endpoint with correct private cache headers. Blob URLs may be used for an authenticated Fetch response when necessary, and must be revoked after use.

The service worker does not cache private media by default.

## Upload flow

1. Validate basic file type and size for immediate UX feedback.
2. Submit to the server media endpoint with credentials and CSRF protection.
3. Let the browser set the multipart boundary.
4. Show byte progress when supported by the selected upload transport.
5. Receive the server-created `mediaId` and metadata.
6. Attach that identity to the owning resource through a server mutation.
7. Recover or discard incomplete uploads through server-defined endpoints.

Client validation is advisory. The server revalidates type, size, content, ownership, and malicious payload concerns.

## Replace and delete

Replacement is a server operation with explicit ownership and lifecycle semantics. The UI must not delete the old object before the new media has been accepted and attached.

Deletion confirmations identify the asset and consequence. The server decides whether deletion is allowed, whether references block it, and whether physical deletion is immediate or retained. Refresh every view that may show the affected identity after success.

## Image safety

- Require meaningful alt text for content images, or empty alt text for decorative images.
- Reserve layout space with known dimensions or aspect ratio.
- Do not render user SVG or HTML as trusted same-origin active content.
- Restrict external URLs and unsafe schemes.
- Respect server-provided content type and disposition.
- Do not bypass server moderation or visibility flags.

## Video and Range requests

`MediaVideo` must allow the browser to issue Range requests to the application media endpoint. The server is responsible for `206 Partial Content`, `Accept-Ranges`, `Content-Range`, content length, and authorization for every request.

Avoid eagerly loading video on list pages. Use metadata or a safe poster, lazy-load the player, provide captions when available, and expose native keyboard controls.

## Failure behavior

- A failed upload retains enough local form state for a deliberate retry.
- An expired private response refetches through the application endpoint.
- A deleted or forbidden item shows a stable placeholder without leaking its former URL.
- Abort in-flight work on removal or navigation where safe.
- Never display raw storage errors, bucket names, object keys, or signed query strings.

## Tests

Cover upload validation, progress, retry, replace, delete, private authorization failure, public image rendering, blob URL cleanup where used, and video Range-compatible source behavior. End-to-end tests must prove that the browser never needs GCS credentials or direct object construction.
