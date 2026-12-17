import { isAdmin, isConfigured } from "@/lib/auth";
import { getContent } from "@/lib/store";
import { Editor } from "./editor";
import { Login } from "./login";

export default async function Admin() {
  return (await isAdmin()) ? <Editor initial={await getContent()} /> : <Login ready={isConfigured()} />;
}
