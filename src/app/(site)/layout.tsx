import { SiteFooter, SiteHeader } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([getSessionUser(), publicBrand()]);
  return (
    <>
      <SiteHeader user={user} companyName={brand.companyName} />
      <main id="main">
        <div className="wrap page">{children}</div>
      </main>
      <SiteFooter supportEmail={brand.supportEmail} />
    </>
  );
}
