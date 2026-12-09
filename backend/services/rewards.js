import RewardTransaction from '../models/RewardTransaction.js';
import User from '../models/User.js';

export async function awardCollectionRewards(collection, listing) {
  const points = Number((listing.quantityKg * 10).toFixed(2));
  const people = [collection.provider, collection.collector];
  const existing = await RewardTransaction.find({ collection: collection._id }).select('user');
  const awarded = new Set(existing.map((item) => item.user.toString()));
  const missing = people.filter((person) => !awarded.has(person.toString()));
  for (const userId of missing) {
    await RewardTransaction.create({
      user: userId, collection: collection._id, points,
      recycledKg: listing.quantityKg, description: `Verified collection: ${listing.title}`
    });
    await User.updateOne({ _id: userId }, { $inc: { points, recycledKg: listing.quantityKg } });
  }
}
