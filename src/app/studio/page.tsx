import { permanentRedirect } from "next/navigation";

export default function StudioRedirectPage() {
  permanentRedirect("/about");
}
