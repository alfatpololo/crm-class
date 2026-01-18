'use server';

import { adminDb } from '@/lib/firebase/admin';
import { revalidatePath } from 'next/cache';

// --- Services ---

export async function getServices() {
    try {
        if (!adminDb) return [];
        const snapshot = await adminDb.collection('services').orderBy('createdAt', 'desc').get();
        return snapshot.docs.map(doc => {
            const data = doc.data();
            // Convert Firestore Timestamps and Date objects to ISO strings for serialization
            const serialized = {
                id: doc.id,
                ...data,
            };
            
            // Convert Date/Timestamp fields to ISO strings
            if (data.startDate) {
                serialized.startDate = data.startDate?.toDate ? data.startDate.toDate().toISOString() : 
                                      (data.startDate instanceof Date ? data.startDate.toISOString() : data.startDate);
            }
            if (data.endDate) {
                serialized.endDate = data.endDate?.toDate ? data.endDate.toDate().toISOString() : 
                                      (data.endDate instanceof Date ? data.endDate.toISOString() : data.endDate);
            }
            if (data.createdAt) {
                serialized.createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : 
                                       (data.createdAt instanceof Date ? data.createdAt.toISOString() : data.createdAt);
            }
            if (data.updatedAt) {
                serialized.updatedAt = data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : 
                                       (data.updatedAt instanceof Date ? data.updatedAt.toISOString() : data.updatedAt);
            }
            
            return serialized;
        });
    } catch (error) {
        console.error('Error fetching services:', error);
        return [];
    }
}

export async function createService(data) {
    try {
        if (!adminDb) {
            console.error('Database not initialized');
            throw new Error("Database not initialized");
        }
        
        // Validate required fields
        if (!data.name) {
            return { success: false, error: 'Nama kelas/event harus diisi' };
        }
        
        if (!data.price || data.price <= 0) {
            return { success: false, error: 'Harga harus diisi dan lebih dari 0' };
        }
        
        // Convert date strings to Date objects for Firestore
        const newDoc = {
            ...data,
            startDate: data.startDate ? new Date(data.startDate) : null,
            endDate: data.endDate ? new Date(data.endDate) : null,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        
        // Remove null values for cleaner data
        Object.keys(newDoc).forEach(key => {
            if (newDoc[key] === null || newDoc[key] === '') {
                delete newDoc[key];
            }
        });
        
        console.log('Creating service with data:', newDoc);
        
        const docRef = await adminDb.collection('services').add(newDoc);
        console.log('Service created with ID:', docRef.id);
        
        revalidatePath('/master-data/services');
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating service:', error);
        return { success: false, error: error.message || 'Gagal menyimpan data' };
    }
}

// --- Products ---

export async function getProducts() {
    try {
        if (!adminDb) return [];
        const snapshot = await adminDb.collection('products').orderBy('createdAt', 'desc').get();
        return snapshot.docs.map(doc => {
            const data = doc.data();
            // Convert Firestore Timestamps and Date objects to ISO strings for serialization
            const serialized = {
                id: doc.id,
                ...data,
            };
            
            // Convert Date/Timestamp fields to ISO strings
            if (data.createdAt) {
                serialized.createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : 
                                       (data.createdAt instanceof Date ? data.createdAt.toISOString() : data.createdAt);
            }
            if (data.updatedAt) {
                serialized.updatedAt = data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : 
                                       (data.updatedAt instanceof Date ? data.updatedAt.toISOString() : data.updatedAt);
            }
            
            return serialized;
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
}

export async function createProduct(data) {
    try {
        if (!adminDb) throw new Error("Database not initialized");
        const newDoc = { ...data, createdAt: new Date() };
        await adminDb.collection('products').add(newDoc);
        revalidatePath('/master-data/products');
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
