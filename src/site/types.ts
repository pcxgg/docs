import type { Root } from 'hast';

/** One page in the manifest (everything but its body). */
export interface PageMeta {
  /** Plugin id: the first folder under content/. */
  plugin: string;
  /** Site path, no trailing slash: /xinventories/features/groups. */
  path: string;
  /** File under content/: xinventories/features/groups.md. */
  file: string;
  title: string;
  description: string;
  /** Sidebar order inside its group, lowest first. */
  order: number;
  /** Shorter name for the sidebar. */
  label: string;
  /** Sidebar group key: '' for pages at the plugin root, else the folder path under it. */
  group: string;
  /** Last commit date of the file (ISO), or null outside git. */
  updated: string | null;
}

export interface SidebarGroup {
  key: string;
  title: string;
  order: number;
  pages: PageMeta[];
}

export interface PluginNav {
  plugin: string;
  groups: SidebarGroup[];
  /** Every page in reading order (groups in order, pages in order), for previous and next. */
  flat: PageMeta[];
}

export interface Manifest {
  pages: PageMeta[];
  nav: Record<string, PluginNav>;
}

export interface Heading {
  id: string;
  title: string;
  depth: number;
}

/** A page's compiled body, loaded per page. */
export interface PageBody {
  hast: Root;
  headings: Heading[];
}

export interface SearchEntry {
  /** Site path with an optional #heading. */
  href: string;
  title: string;
  /** Page title when the entry is a heading. */
  page?: string;
  plugin: string;
  text: string;
}
