'use server';

import { adminDb } from '@/lib/firebase/admin';
import { revalidatePath } from 'next/cache';

/**
 * Fetch all invoices.
 */
export async function getInvoices() {
    try {
        if (!adminDb) return [];

        const snapshot = await adminDb.collection('invoices').orderBy('createdAt', 'desc').get();

        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate().toISOString(),
            dueDate: doc.data().dueDate?.toDate().toISOString(),
        }));
    } catch (error) {
        console.error('Error fetching invoices:', error);
        return [];
    }
}

/**
 * Create a new invoice.
 */
export async function createInvoice(data) {
    try {
        if (!adminDb) throw new Error("Database not initialized");

        // Helper function to remove undefined values (Firestore doesn't accept undefined)
        const removeUndefined = (obj) => {
            const cleaned = {};
            Object.keys(obj).forEach(key => {
                if (obj[key] !== undefined) {
                    cleaned[key] = obj[key];
                }
            });
            return cleaned;
        };

        const newDoc = removeUndefined({
            ...data,
            status: data.status || 'pending',
            createdAt: new Date(),
        });

        const res = await adminDb.collection('invoices').add(newDoc);
        revalidatePath('/payment/list');
        return { success: true, id: res.id };
    } catch (error) {
        console.error('Error creating invoice:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get a single invoice by ID.
 */
export async function getInvoice(id) {
    try {
        if (!adminDb) return null;
        const doc = await adminDb.collection('invoices').doc(id).get();
        if (!doc.exists) return null;
        return {
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate().toISOString(),
            dueDate: doc.data().dueDate?.toDate().toISOString(),
            issueDate: doc.data().issueDate?.toDate().toISOString(),
        };
    } catch (error) {
        console.error('Error fetching invoice:', error);
        return null;
    }
}
