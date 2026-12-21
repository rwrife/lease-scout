export type NotifyState = 'granted' | 'denied' | 'default' | 'unsupported';

export function notifyState(): NotifyState {
  return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
}

/** Ask for permission; never throws. */
export async function requestNotify(): Promise<NotifyState> {
  if (typeof Notification === 'undefined') return 'unsupported';
  try { return await Notification.requestPermission(); } catch { return notifyState(); }
}

export function showNotice(title: string, body: string): void {
  if (notifyState() !== 'granted') return;
  try { new Notification(title, { body }); } catch { /* ignore */ }
}
