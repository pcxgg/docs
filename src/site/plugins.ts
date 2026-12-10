/**
 * The plugins this site documents. One entry per folder under content/. The order here is the
 * order on the home page and in the header menu.
 */
export interface PluginInfo {
  /** Folder under content/ and first part of every URL. */
  id: string;
  name: string;
  /** One line for the home page card. */
  tagline: string;
  /** Platforms and versions, as the plugin's own badges state them. */
  platforms: string;
  /** The plugin's brand color: a small section marker only, never text or fills. */
  accent: string;
  /** GitHub repository under github.com/pcxgg. */
  repo: string;
  /** False while the plugin is not released (no downloads, no issue tracker link). */
  released: boolean;
  /** A paid plugin: its repository is private, so no issue tracker or GitHub download links. */
  premium?: boolean;
}

export const PLUGINS: PluginInfo[] = [
  {
    id: 'xinventories',
    name: 'xInventories',
    tagline: 'Separate inventories for every world, group of worlds or game mode.',
    platforms: 'Spigot, Paper and Folia 1.20.5+, with a Velocity companion',
    accent: '#7C3AED',
    repo: 'xinventories',
    released: true,
  },
  {
    id: 'packmerger',
    name: 'PackMerger',
    tagline: 'Merges every resource pack your server needs into one, hosts it and sends it.',
    platforms: 'Paper, Folia and Spigot 1.21.4+',
    accent: '#0EA47A',
    repo: 'packmerger',
    released: true,
  },
  {
    id: 'hardcoreban',
    name: 'HardcoreBan',
    tagline: 'Death in a hardcore world costs something, without ending the game for good.',
    platforms: 'Spigot, Paper and Folia 1.21+, with a Velocity plugin',
    accent: '#C81E1E',
    repo: 'hardcoreban',
    released: true,
  },
  {
    id: 'xhomes',
    name: 'xHomes',
    tagline: 'Named homes and a teleport back, with limits per rank.',
    platforms: 'Spigot, Paper and Folia 1.21+',
    accent: '#DB2777',
    repo: 'xhomes',
    released: true,
  },
  {
    id: 'xlifesteal',
    name: 'xLifesteal',
    tagline: 'A Lifesteal SMP: every kill costs a heart.',
    platforms: 'Spigot, Paper and Folia 1.21.1+, with Velocity and BungeeCord plugins',
    accent: '#DC2626',
    repo: 'xlifesteal',
    released: true,
    premium: true,
  },
];

export const SITE = {
  name: 'PCX Docs',
  url: 'https://docs.pcx.sh',
  docsRepo: 'https://github.com/pcxgg/docs',
  github: 'https://github.com/pcxgg',
  status: 'https://status.pcx.sh',
  /** Short download links: get.pcx.sh/<id> sends the latest release jar. */
  get: 'https://get.pcx.sh',
  donate: 'https://donate.pcx.sh',
  branding: 'https://raw.githubusercontent.com/pcxgg/branding/main',
} as const;

export function pluginById(id: string): PluginInfo | undefined {
  return PLUGINS.find((p) => p.id === id);
}

export function bannerUrl(id: string): string {
  return `${SITE.branding}/${id}/branding/BANNER.png`;
}

export function repoUrl(plugin: PluginInfo): string {
  return `${SITE.github}/${plugin.repo}`;
}

/** The latest release download, for released plugins. */
export function downloadUrl(plugin: PluginInfo): string {
  return `${SITE.get}/${plugin.id}`;
}

export function issuesUrl(plugin: PluginInfo): string {
  return `${repoUrl(plugin)}/issues`;
}
