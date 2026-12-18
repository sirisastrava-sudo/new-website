import type { Metadata } from "next";
import { MediaUploadForm } from "@/components/media-upload-form";
import { requireDashboardUser } from "@/lib/page-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Media Management" };

export default async function AdminMediaPage() {
  await requireDashboardUser("ADMIN");
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <>
      <div className="dashboard-header"><div><span className="eyebrow">Admin / Media</span><h1>Media library</h1><p>Upload an approved image to the app&apos;s local persistent media directory, then use its URL in service content.</p></div></div>
      <MediaUploadForm />
      <div className="service-grid" style={{ marginTop: 24 }}>
        {assets.map((asset) => <article className="content-panel" key={asset.id}>
          {asset.publicUrl && (
            // External image hosts are admin-controlled; bypass the Next.js image proxy.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset.publicUrl} alt={asset.fileName} style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 12, marginBottom: 12 }} />
          )}
          <strong>{asset.fileName}</strong><p>{asset.contentType} · Added {asset.createdAt.toLocaleDateString()}</p>
          <code>{asset.publicUrl}</code>
        </article>)}
      </div>
      {!assets.length && <div className="empty-state">Uploaded media will be listed here.</div>}
    </>
  );
}
