import Notification from '../models/Notification.js';

export async function notify(user, title, message) {
  await Notification.create({ user, title, message });
}
