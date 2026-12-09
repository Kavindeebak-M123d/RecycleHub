import Collection from '../models/Collection.js';
import WasteListing from '../models/WasteListing.js';
import Report from '../models/Report.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notify } from '../services/notify.js';
import { awardCollectionRewards } from '../services/rewards.js';

export const listCollections = asyncHandler(async (req, res) => {
  const query = req.user.role === 'admin' ? {} : { $or: [{ provider: req.user._id }, { collector: req.user._id }] };
  const collections = await Collection.find(query).populate('listing').populate('provider', 'name email phone').populate('collector', 'name email phone').sort({ updatedAt: -1 });
  res.json({ success: true, collections });
});

export const requestCollection = asyncHandler(async (req, res) => {
  if (req.user.role !== 'collector') throw new AppError('Only collectors can request a pickup', 403);
  const listing = await WasteListing.findById(req.params.listingId);
  if (!listing || listing.status !== 'available') throw new AppError('This listing is no longer available', 409);
  if (listing.owner.equals(req.user._id)) throw new AppError('You cannot collect your own listing', 400);
  const activeRequest = await Collection.exists({
    listing: listing._id,
    status: { $in: ['requested', 'accepted', 'picked_up', 'pending_confirmation', 'disputed'] }
  });
  if (activeRequest) throw new AppError('A collection request is already in progress for this listing', 409);
  let collection = await Collection.findOne({ listing: listing._id, collector: req.user._id });
  if (collection && ['rejected', 'cancelled'].includes(collection.status)) {
    collection.status = 'requested';
    collection.message = req.body.message || '';
    await collection.save();
  } else if (!collection) {
    collection = await Collection.create({ listing: listing._id, provider: listing.owner, collector: req.user._id, message: req.body.message || '' });
  } else {
    throw new AppError('You already have a collection request for this listing', 409);
  }
  listing.status = 'requested';
  await listing.save();
  await notify(listing.owner, 'New collection request', `${req.user.name} would like to collect ${listing.title}.`);
  res.status(201).json({ success: true, collection });
});

export const updateCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.findById(req.params.id).populate('listing');
  if (!collection) throw new AppError('Collection not found', 404);
  const provider = collection.provider.equals(req.user._id);
  const collector = collection.collector.equals(req.user._id);
  if (!provider && !collector && req.user.role !== 'admin') throw new AppError('You are not part of this collection', 403);
  const action = req.body.action;
  const transitions = {
    accept: ['requested', provider, 'accepted', collection.collector, 'Request accepted'],
    reject: ['requested', provider, 'rejected', collection.collector, 'Request declined'],
    pickup: ['accepted', collector, 'picked_up', collection.provider, 'Waste picked up'],
    submit: ['picked_up', collector, 'pending_confirmation', collection.provider, 'Collection submitted for confirmation'],
    confirm: ['pending_confirmation', provider, 'completed', collection.collector, 'Collection confirmed'],
    cancel: [['requested', 'accepted'], provider || collector, 'cancelled', provider ? collection.collector : collection.provider, 'Collection cancelled'],
    dispute: [['accepted', 'picked_up', 'pending_confirmation'], provider || collector, 'disputed', provider ? collection.collector : collection.provider, 'Collection dispute raised']
  };
  const transition = transitions[action];
  const allowedStatuses = Array.isArray(transition?.[0]) ? transition[0] : [transition?.[0]];
  if (!transition || !transition[1] || !allowedStatuses.includes(collection.status)) throw new AppError('This action is not allowed for the current collection status', 409);
  const nextStatus = transition[2];
  const update = { status: nextStatus };
  if (action === 'dispute') {
    const reason = String(req.body.reason || '').trim();
    if (reason.length < 5) throw new AppError('Please provide a dispute reason (at least 5 characters)');
    update.disputeReason = reason;
  }
  if (action === 'confirm') update.completedAt = new Date();
  const updated = await Collection.findOneAndUpdate(
    { _id: collection._id, status: { $in: allowedStatuses } },
    { $set: update },
    { new: true, runValidators: true }
  );
  if (!updated) throw new AppError('This collection has already changed; refresh and try again', 409);
  collection.status = updated.status;
  collection.completedAt = updated.completedAt;
  collection.disputeReason = updated.disputeReason;
  if (action === 'dispute') {
    await Report.create({ reporter: req.user._id, collection: collection._id, listing: collection.listing._id, reason: collection.disputeReason });
  }
  if (action === 'confirm') await awardCollectionRewards(collection, collection.listing);
  if (action === 'accept' || action === 'reject') collection.listing.status = action === 'accept' ? 'accepted' : 'available';
  else if (['pickup', 'submit', 'confirm', 'cancel'].includes(action)) collection.listing.status = collection.status === 'cancelled' ? 'available' : collection.status;
  await collection.listing.save();
  await notify(transition[3], transition[4], `${collection.listing.title} — ${collection.status.replaceAll('_', ' ')}.`);
  res.json({ success: true, collection });
});
