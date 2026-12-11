import { getSettings } from "@/lib/settings";
import { ChatWidget } from "./ChatWidget";

export async function HelpBot() {
  const { whatsapp } = await getSettings();
  return <ChatWidget whatsapp={whatsapp} />;
}
