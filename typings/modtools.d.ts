export type FsRoot = 'mod' | 'install' | 'saves' | 'config' | 'data';

export interface ModToolsHost {
  invoke(call: 'games.list', args?: Record<string, never>): Promise<{ games: unknown[] }>;
  invoke(call: 'games.get', args: { game_id: number }): Promise<{ game: unknown }>;
  invoke(call: 'mods.list', args: { game_id: number }): Promise<{ mods: unknown[] }>;
  invoke(call: 'launch.status', args: { game_id: number }): Promise<{ running: boolean; launch?: unknown }>;
  invoke(call: 'profiles.list', args: { game_id: number }): Promise<{ bethesda: boolean; profiles: unknown[] }>;
  invoke(call: 'profiles.create', args: { game_id: number; name: string; mod_root?: string; saves_dir?: string }): Promise<{ profile: unknown }>;
  invoke(call: 'profiles.rename', args: { profile_id: number; name: string }): Promise<{ profile: unknown }>;
  invoke(call: 'profiles.activate', args: { profile_id: number }): Promise<{ profile: unknown }>;
  invoke(call: 'profiles.delete', args: { profile_id: number }): Promise<{ deleted: boolean }>;
  invoke(call: 'fs.roots', args: { game_id: number }): Promise<{ roots: Array<{ root: string; path: string; config_index?: number }> }>;
  invoke(call: 'fs.list', args: { root: FsRoot; path?: string; game_id?: number; profile_id?: number; config_index?: number }): Promise<{ entries: Array<{ name: string; kind: string; size: number }> }>;
  invoke(call: 'fs.read', args: { root: FsRoot; path: string; game_id?: number; profile_id?: number; config_index?: number }): Promise<{ encoding: string; text?: string; data?: string; size: number }>;
  invoke(call: 'fs.write', args: { root: FsRoot; path: string; text?: string; data?: string; game_id?: number; profile_id?: number; config_index?: number }): Promise<{ written: boolean }>;
  invoke(call: 'fs.mkdir', args: { root: FsRoot; path: string; game_id?: number }): Promise<{ created: boolean }>;
  invoke(call: 'fs.remove', args: { root: FsRoot; path: string; game_id?: number }): Promise<{ removed: boolean }>;
  invoke(call: 'ai.tools.list', args?: Record<string, never>): Promise<{ skills: unknown[]; tools: Array<{ name: string; summary: string; agent_only: boolean }> }>;
  invoke(call: 'ai.tools.call', args: { tool: string; arguments?: Record<string, unknown>; game_id?: number; skill_id?: string }): Promise<{ tool: string; data: unknown }>;
  invoke(call: 'loc.extract', args: { game_id: number; mod_id?: number; folder_name?: string; path?: string }): Promise<unknown>;
  invoke(call: 'loc.write', args: { game_id: number; mod_id?: number; confirm?: boolean; pack_format?: number; entries: Array<{ key: string; text: string; file: string; source?: string; kind?: string }> }): Promise<unknown>;
  invoke(call: 'esp.extract', args: { game_id: number; mod_id?: number; folder_name?: string; path?: string; offset?: number; limit?: number }): Promise<unknown>;
  invoke(call: 'esp.write', args: { game_id: number; mod_id?: number; confirm?: boolean; entries: Array<{ key: string; text: string; file: string; source?: string; kind?: string }> }): Promise<unknown>;
  invoke(call: 'bsa.list', args: { game_id: number; path: string }): Promise<unknown>;
  invoke(call: 'bsa.unpack', args: { game_id: number; path: string; dest?: string }): Promise<unknown>;
  invoke(call: string, args?: Record<string, unknown>): Promise<unknown>;
}

declare global {
  interface Window {
    /** Current host bridge name. */
    ModPilot: ModToolsHost;
    /** Alias kept for SDK / older extension packs. */
    modtools: ModToolsHost;
  }
  const ModPilot: ModToolsHost;
  const modtools: ModToolsHost;
}

export {};
