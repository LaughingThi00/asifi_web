import { PageHeading } from "@/components/layout/page-heading";
import { MediaUploader } from "@/features/media/media-components";

export default function MediaPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeading
        eyebrow="Account"
        title="Media"
        description="Upload, replace, and delete through application endpoints. No bucket name or GCS object URL enters the UI."
      />
      <section className="mt-10">
        <MediaUploader />
      </section>
    </main>
  );
}
