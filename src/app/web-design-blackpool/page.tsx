import { LocalLanding } from "@/components/local/LocalLanding";
import { LOCAL_PAGES } from "@/lib/local-pages";
import { pageMetadata } from "@/lib/metadata";

const page = LOCAL_PAGES["web-design-blackpool"];

export const metadata = pageMetadata(page.path, page.title, page.description);

export default function WebDesignBlackpoolPage() {
  return <LocalLanding id="web-design-blackpool" />;
}
