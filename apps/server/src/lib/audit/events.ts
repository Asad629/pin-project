interface AuditEntry {
  resourceName?: string | null;
  data?: Record<string, unknown> | null;
}

interface AuditEvent {
  render: (entry: AuditEntry) => string;
}

function msg(tmpl: string): AuditEvent {
  return {
    render: (entry) =>
      tmpl.replace(/\{(\w+)\}/g, (_, key) =>
        String((entry as Record<string, unknown>)[key] ?? ""),
      ),
  };
}

export const AUDIT_EVENTS: Record<string, AuditEvent> = {
  "user.create": msg('Created user "{resourceName}"'),
  "user.update": msg('Updated user "{resourceName}"'),
  "user.delete": msg('Deleted user "{resourceName}"'),
  "role.create": msg('Created role "{resourceName}"'),
  "role.update": msg('Updated role "{resourceName}"'),
  "role.delete": msg('Deleted role "{resourceName}"'),
  "department.create": msg('Created department "{resourceName}"'),
  "department.update": msg('Updated department "{resourceName}"'),
  "department.delete": msg('Deleted department "{resourceName}"'),
  "settings.update": {
    render: (entry) => {
      const fields = Object.keys(entry.data ?? {});
      if (fields.length === 0) return "Updated tenant settings";
      return `Updated ${fields.join(", ").toLowerCase()}`;
    },
  },
  "location.create": msg('Created location "{resourceName}"'),
  "location.update": msg('Updated location "{resourceName}"'),
  "emergency_contact.create": msg('Added emergency contact "{resourceName}"'),
  "emergency_contact.update": msg('Updated emergency contact "{resourceName}"'),
  "emergency_contact.delete": msg('Removed emergency contact "{resourceName}"'),
  "tenant.create": msg('Created tenant "{resourceName}"'),
  "tenant.update": msg('Updated tenant "{resourceName}"'),
  "tenant.sync_levels": msg('Synced levels for tenant "{resourceName}"'),
};

export function renderAuditMessage(action: string, entry: AuditEntry): string {
  const event = AUDIT_EVENTS[action];
  if (!event) return action;
  return event.render(entry);
}
