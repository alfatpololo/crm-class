'use server';

import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/lib/firebase/admin';

export async function createSession(idToken) {
    try {
        if (!adminAuth) throw new Error('Firebase Admin not initialized');

        // 5 days
        const expiresIn = 60 * 60 * 24 * 5 * 1000;

        const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

        cookies().set('session', sessionCookie, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: expiresIn / 1000,
            path: '/',
            sameSite: 'lax',
        });

        return { success: true };
    } catch (error) {
        console.error('Create Session Error:', error);
        return { success: false, error: error.message };
    }
}

export async function removeSession() {
    cookies().delete('session');
}

export async function getSessionUser() {
    const sessionCookie = cookies().get('session')?.value;
    if (!sessionCookie || !adminAuth) return null;
    try {
        const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, true);
        return decodedClaims;
    } catch (error) {
        return null;
    }
}

/**
 * Create user document in Firestore after registration
 * This is called after user successfully registers
 */
export async function createUserDocument(uid, email, displayName, role = 'participant') {
    try {
        if (!adminDb) throw new Error('Database not initialized');

        // Determine role based on email
        const userRole = email === 'admin@mail.com' ? 'admin' : role;

        // If admin, create in users collection
        if (userRole === 'admin') {
            const userDoc = {
                email: email,
                displayName: displayName || email.split('@')[0],
                role: 'admin',
                createdAt: new Date(),
                status: 'active',
            };
            await adminDb.collection('users').doc(uid).set(userDoc);
        } else {
            // If participant, create in participants collection
            const participantDoc = {
                name: displayName || email.split('@')[0],
                email: email,
                role: 'participant',
                status: 'active',
                enrolledClasses: [],
                completedClasses: [],
                certificates: [],
                createdAt: new Date(),
            };
            await adminDb.collection('participants').doc(uid).set(participantDoc);
        }

        return { success: true };
    } catch (error) {
        console.error('Error creating user document:', error);
        return { success: false, error: error.message };
    }
}
