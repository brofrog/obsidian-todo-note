import type { App } from 'obsidian';

const PREFIX = 'create-note-in-folder:';
type CommandHost = App & {
	plugins?: { getPlugin?: (id: string) => unknown };
	commands?: {
		commands?: Record<string, { name?: string }>;
		executeCommandById?: (id: string) => boolean;
	};
};

/** Non-public command registry is guarded; never invoke a guessed command. */
export function availableCreateCommands(app: App): Record<string, string> {
	try {
		const host = app as CommandHost;
		if (!host.plugins?.getPlugin?.('create-note-in-folder')) return {};
		return Object.fromEntries(Object.entries(host.commands?.commands ?? {})
			.filter(([id]) => id.startsWith(PREFIX))
			.map(([id, command]) => [id, command.name ?? id]));
	} catch { return {}; }
}

export function executeCreateCommand(app: App, id: string): boolean {
	if (!Object.prototype.hasOwnProperty.call(availableCreateCommands(app), id)) return false;
	const host = app as CommandHost;
	if (typeof host.commands?.executeCommandById !== 'function') return false;
	// Do not silently fall back after dispatch: a plugin might have created a
	// note before throwing. The caller reports failure without creating another.
	return host.commands.executeCommandById(id);
}
