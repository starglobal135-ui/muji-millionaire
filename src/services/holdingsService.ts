import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { HoldingItem } from '../types';
import { INITIAL_HOLDINGS } from '../data/initialHoldings';

export interface FirestoreHoldingDoc extends Omit<HoldingItem, 'id'> {
  id: string;
  ownerId: string;
  createdAt?: string;
  updatedAt?: string;
}

export function subscribeToUserHoldings(
  userId: string,
  onUpdate: (holdings: HoldingItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const collectionPath = `users/${userId}/holdings`;
  const holdingsRef = collection(db, 'users', userId, 'holdings');

  return onSnapshot(
    holdingsRef,
    (snapshot) => {
      if (snapshot.empty) {
        // Seed initial holdings if the collection is brand new
        seedInitialHoldings(userId).catch((err) => {
          console.error('Error seeding initial holdings:', err);
        });
        return;
      }
      const items: HoldingItem[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as FirestoreHoldingDoc;
        items.push({
          id: docSnap.id,
          name: data.name,
          tickerOrSpec: data.tickerOrSpec,
          category: data.category,
          custody: data.custody,
          quantity: data.quantity,
          quantityUnit: data.quantityUnit,
          unitPrice: data.unitPrice,
          gainLoss: data.gainLoss,
          complianceStatus: data.complianceStatus,
          purifyDivsPercentage: data.purifyDivsPercentage,
          debtToEquity: data.debtToEquity,
          isZakatable: data.isZakatable,
          notes: data.notes,
          lastUpdated: data.lastUpdated,
        });
      });
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, collectionPath);
      } catch (e) {
        if (onError && e instanceof Error) {
          onError(e);
        }
      }
    }
  );
}

export async function seedInitialHoldings(userId: string): Promise<void> {
  const collectionPath = `users/${userId}/holdings`;
  try {
    const existingSnap = await getDocs(collection(db, 'users', userId, 'holdings'));
    if (!existingSnap.empty) return;

    for (const item of INITIAL_HOLDINGS) {
      const docPath = `${collectionPath}/${item.id}`;
      const docRef = doc(db, 'users', userId, 'holdings', item.id);
      const payload: FirestoreHoldingDoc = {
        ...item,
        ownerId: userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await setDoc(docRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, collectionPath);
  }
}

export async function saveUserHolding(
  userId: string,
  holding: HoldingItem
): Promise<void> {
  const docPath = `users/${userId}/holdings/${holding.id}`;
  try {
    const docRef = doc(db, 'users', userId, 'holdings', holding.id);
    const payload: FirestoreHoldingDoc = {
      ...holding,
      ownerId: userId,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(docRef, payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function removeUserHolding(
  userId: string,
  holdingId: string
): Promise<void> {
  const docPath = `users/${userId}/holdings/${holdingId}`;
  try {
    const docRef = doc(db, 'users', userId, 'holdings', holdingId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function syncUserProfile(
  userId: string,
  email: string,
  displayName?: string
): Promise<void> {
  const docPath = `users/${userId}`;
  try {
    const userDocRef = doc(db, 'users', userId);
    await setDoc(
      userDocRef,
      {
        id: userId,
        email,
        displayName: displayName || email.split('@')[0],
        createdAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}
