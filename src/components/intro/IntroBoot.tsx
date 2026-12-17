/**
 * Marks the page as "intro pending" before the first paint, so the opening covers the
 * hero from the very first frame instead of appearing after hydration.
 * It runs on every full page load, and stores nothing: a refresh shows the opening again.
 * It sits in the document head and only acts on the home page. Without JavaScript nothing is marked, so the opening never covers the content.
 */
const SCRIPT = `if(location.pathname==="/")document.documentElement.setAttribute("data-intro","")`;

export function IntroBoot() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
