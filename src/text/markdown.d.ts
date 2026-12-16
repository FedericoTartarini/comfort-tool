/** A Markdown file, which mdsvex compiles to a Svelte component when the app is built (ADR-0003 rule 6). */
declare module "*.md" {
  import type { Component } from "svelte";
  const component: Component;
  export default component;
}
