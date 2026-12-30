/** The part after these names a person or a list, or is an invite code that lets someone in. */
const PRIVATE_PART = /^\/(join|lists|u)\/(?!new$)[^/]+/;

/** The address of a visited page as Vercel may see it. The privacy policy promises this. */
export function redactUrl(address: string): string {
  const { origin, pathname } = new URL(address);
  return origin + pathname.replace(PRIVATE_PART, "/$1/[hidden]");
}
