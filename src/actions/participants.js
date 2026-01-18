'use server';

import { adminDb } from '@/lib/firebase/admin';
import { getSessionUser } from './auth';
import { createInvoice } from './invoices';
import { revalidatePath } from 'next/cache';

/**
 * Purchase a class/service for participant
 */
export async function purchaseClass(serviceId, serviceData) {
    try {
        const user = await getSessionUser();
        if (!user) {
            return { success: false, error: 'User not authenticated' };
        }

        // Check if participant exists, create if not
        const participantRef = adminDb.collection('participants').doc(user.uid);
        const participantDoc = await participantRef.get();

        if (!participantDoc.exists) {
            // Create participant document if doesn't exist
            await participantRef.set({
                name: user.displayName || user.email?.split('@')[0] || 'User',
                email: user.email,
                displayName: user.displayName || user.email?.split('@')[0] || 'User',
                photoURL: user.photoURL || null,
                enrolledClasses: [],
                completedClasses: [],
                certificates: [],
                attendanceHistory: [],
                extensionRequests: [],
                role: 'participant',
                createdAt: new Date(),
            });
        }

        const participantData = participantDoc.exists ? participantDoc.data() : {
            enrolledClasses: [],
            completedClasses: [],
        };

        // Check if already enrolled
        const enrolledClasses = participantData.enrolledClasses || [];
        const isAlreadyEnrolled = enrolledClasses.some(cls => cls.id === serviceId);

        if (isAlreadyEnrolled) {
            return { success: false, error: 'Anda sudah terdaftar di kelas ini' };
        }

        // Generate invoice number
        const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        // Create invoice (SIMULASI: langsung paid karena belum ada payment gateway)
        const invoiceData = {
            invoiceNumber: invoiceNumber,
            client: {
                name: user.displayName || user.email?.split('@')[0] || 'User',
                email: user.email || '',
                phone: participantData.phone || '',
                address: participantData.address || '',
            },
            sender: {
                name: 'LMS Training Center',
                email: 'admin@mail.com',
                phone: '',
                address: '',
            },
            items: [
                {
                    id: 1,
                    product: serviceData.name || 'Kelas',
                    qty: 1,
                    price: parseFloat(serviceData.price || 0),
                    total: parseFloat(serviceData.price || 0),
                }
            ],
            subTotal: parseFloat(serviceData.price || 0),
            tax: 0,
            grandTotal: parseFloat(serviceData.price || 0),
            status: 'paid', // SIMULASI: langsung paid
            issueDate: new Date(),
            dueDate: new Date(),
            paidDate: new Date(), // Tanggal pembayaran (simulasi)
            note: `Pembelian kelas: ${serviceData.name} (Simulasi - Langsung Terbayar)`,
        };

        const invoiceResult = await createInvoice(invoiceData);

        if (!invoiceResult.success) {
            return { success: false, error: 'Gagal membuat invoice: ' + invoiceResult.error };
        }

        // Update invoice status to 'paid' (karena createInvoice selalu set 'pending')
        if (invoiceResult.id) {
            await adminDb.collection('invoices').doc(invoiceResult.id).update({
                status: 'paid',
                paidDate: new Date(),
            });
        }

        // Add class to enrolledClasses (SIMULASI: langsung enrolled dan bisa diakses)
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

        // Build enrolled class object - only include fields that have values
        const classData = {
            id: serviceId,
            name: serviceData.name || 'Kelas',
            title: serviceData.name || 'Kelas',
            price: parseFloat(serviceData.price || 0),
            purchaseDate: new Date().toISOString(),
            invoiceId: invoiceResult.id || null,
            invoiceNumber: invoiceNumber,
            status: 'enrolled', // SIMULASI: langsung enrolled (bisa diakses)
        };

        // Only add optional fields if they exist and are not undefined
        if (serviceData.description !== undefined && serviceData.description !== null) {
            classData.description = serviceData.description;
        }
        if (serviceData.category !== undefined && serviceData.category !== null) {
            classData.category = serviceData.category;
        }
        if (serviceData.duration !== undefined && serviceData.duration !== null) {
            classData.duration = serviceData.duration;
        }
        if (serviceData.instructor !== undefined && serviceData.instructor !== null) {
            classData.instructor = serviceData.instructor;
        }
        if (serviceData.capacity !== undefined && serviceData.capacity !== null) {
            classData.capacity = serviceData.capacity;
        }
        if (serviceData.startDate !== undefined && serviceData.startDate !== null) {
            classData.startDate = serviceData.startDate;
        }
        if (serviceData.endDate !== undefined && serviceData.endDate !== null) {
            classData.endDate = serviceData.endDate;
        }
        if (serviceData.expiryDate !== undefined && serviceData.expiryDate !== null) {
            classData.expiryDate = serviceData.expiryDate;
        }

        const newEnrolledClass = removeUndefined(classData);

        const updatedEnrolledClasses = [...enrolledClasses, newEnrolledClass];

        // Update participant document
        await participantRef.update({
            enrolledClasses: updatedEnrolledClasses,
            updatedAt: new Date(),
        });

        revalidatePath('/');
        revalidatePath('/services');
        revalidatePath('/payments-history');

        return {
            success: true,
            invoiceId: invoiceResult.id,
            invoiceNumber: invoiceNumber,
            message: 'Kelas berhasil dibeli dan dapat diakses sekarang!', // SIMULASI: langsung bisa diakses
        };
    } catch (error) {
        console.error('Error purchasing class:', error);
        return { success: false, error: error.message || 'Gagal membeli kelas' };
    }
}

/**
 * Get participant's enrolled classes
 */
export async function getParticipantEnrolledClasses() {
    try {
        const user = await getSessionUser();
        if (!user) {
            return { success: false, error: 'User not authenticated' };
        }

        const participantDoc = await adminDb.collection('participants').doc(user.uid).get();
        
        if (!participantDoc.exists) {
            return { success: true, classes: [] };
        }

        const data = participantDoc.data();
        return {
            success: true,
            classes: data.enrolledClasses || [],
        };
    } catch (error) {
        console.error('Error fetching enrolled classes:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get all participants (for admin)
 */
export async function getParticipants() {
    try {
        const user = await getSessionUser();
        if (!user || user.email !== 'admin@mail.com') {
            return [];
        }

        const participantsSnapshot = await adminDb.collection('participants').get();
        
        return participantsSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                name: data.name || data.displayName || 'Unknown',
                email: data.email || '',
                phone: data.phone || '',
                address: data.address || '',
                status: data.status || 'active',
                createdAt: data.createdAt?.toDate?.()?.toISOString() || null,
                photoURL: data.photoURL || null,
            };
        });
    } catch (error) {
        console.error('Error fetching participants:', error);
        return [];
    }
}

/**
 * Create a new participant (for admin)
 */
export async function createParticipant(data) {
    try {
        const user = await getSessionUser();
        if (!user || user.email !== 'admin@mail.com') {
            return { success: false, error: 'Unauthorized' };
        }

        // Helper function to remove undefined values
        const removeUndefined = (obj) => {
            const cleaned = {};
            Object.keys(obj).forEach(key => {
                if (obj[key] !== undefined) {
                    cleaned[key] = obj[key];
                }
            });
            return cleaned;
        };

        const participantData = removeUndefined({
            name: data.name || '',
            email: data.email || '',
            phone: data.phone || null,
            address: data.address || null,
            company: data.company || null,
            designation: data.designation || null,
            website: data.website || null,
            vat: data.vat || null,
            description: data.description || null,
            country: data.country || null,
            state: data.state || null,
            city: data.city || null,
            status: data.status || 'active',
            role: 'participant',
            enrolledClasses: [],
            completedClasses: [],
            certificates: [],
            attendanceHistory: [],
            extensionRequests: [],
            createdAt: new Date(),
        });

        await adminDb.collection('participants').add(participantData);

        revalidatePath('/customers/list');
        return { success: true };
    } catch (error) {
        console.error('Error creating participant:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Import multiple participants (for admin)
 */
export async function importParticipants(participantsData) {
    try {
        const user = await getSessionUser();
        if (!user || user.email !== 'admin@mail.com') {
            return { success: false, error: 'Unauthorized' };
        }

        const batch = adminDb.batch();
        let count = 0;

        participantsData.forEach((data) => {
            const participantRef = adminDb.collection('participants').doc();
            const participantData = {
                name: data.name || '',
                email: data.email || '',
                phone: data.phone || null,
                role: 'participant',
                status: 'active',
                enrolledClasses: [],
                completedClasses: [],
                certificates: [],
                attendanceHistory: [],
                extensionRequests: [],
                createdAt: new Date(),
            };
            batch.set(participantRef, participantData);
            count++;
        });

        await batch.commit();
        revalidatePath('/customers/list');
        return { success: true, count };
    } catch (error) {
        console.error('Error importing participants:', error);
        return { success: false, error: error.message };
    }
}
