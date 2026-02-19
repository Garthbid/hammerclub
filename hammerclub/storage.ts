import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import { AuctionItem } from './types';
import { MOCK_AUCTIONS } from './constants';

function auctionsRef(userId: string) {
  return collection(db, 'users', userId, 'auctions');
}

export async function loadAuctions(userId: string): Promise<AuctionItem[]> {
  const q = query(auctionsRef(userId), orderBy('endTime'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => d.data() as AuctionItem);
}

export async function saveAuction(userId: string, item: AuctionItem): Promise<void> {
  await setDoc(doc(db, 'users', userId, 'auctions', item.id), item);
}

export async function updateAuctionPrice(
  userId: string,
  itemId: string,
  newBid: number,
  newBidsCount: number,
  priceHistory: AuctionItem['priceHistory'],
  sparkline: number[],
): Promise<void> {
  await updateDoc(doc(db, 'users', userId, 'auctions', itemId), {
    currentBid: newBid,
    bidsCount: newBidsCount,
    priceHistory,
    sparkline,
  });
}

export async function updateAuctionField(
  userId: string,
  itemId: string,
  fields: Partial<AuctionItem>,
): Promise<void> {
  await updateDoc(doc(db, 'users', userId, 'auctions', itemId), fields);
}

export async function deleteAuction(userId: string, itemId: string): Promise<void> {
  await deleteDoc(doc(db, 'users', userId, 'auctions', itemId));
}

export function subscribeToAuctions(
  userId: string,
  callback: (items: AuctionItem[]) => void,
): Unsubscribe {
  const q = query(auctionsRef(userId), orderBy('endTime'));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((d) => d.data() as AuctionItem);
    callback(items);
  });
}

export async function seedAuctions(userId: string): Promise<void> {
  const existing = await loadAuctions(userId);
  if (existing.length > 0) return;
  await Promise.all(MOCK_AUCTIONS.map((item) => saveAuction(userId, item)));
}
