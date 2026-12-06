import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, Timestamp, collectionGroup, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const signup = async (email, password, fullName, companyName, phone) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    const companyRef = doc(db, 'companies', user.uid);
    await setDoc(companyRef, {
      name: companyName,
      ownerEmail: email,
      ownerName: fullName,
      ownerId: user.uid,
      phone: phone || '',
      createdAt: serverTimestamp(),
      isActive: true,
      subscriptionStatus: 'trialing',
      trialEndsAt: Timestamp.fromDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)),
      stripeCustomerId: null,
      subscriptionId: null
    });

    const userRef = doc(db, 'users', user.uid);
    await setDoc(userRef, {
      uid: user.uid,
      email,
      fullName,
      role: 'owner',
      companyId: user.uid,
      createdAt: serverTimestamp(),
      subscription: {
        plan: 'starter',
        techLimit: 5,
        jobLimit: null,
        status: 'trialing',
        trialEndsAt: Timestamp.fromDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)),
        stripeCustomerId: '',
        stripeSubscriptionId: ''
      }
    });

    return userCredential;
  };

  const login = async (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    setUserProfile(null);
    return signOut(auth);
  };

  const loadUserProfile = async (user) => {
    try {
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();

        if (!userData.subscription) {
          const defaultSub = {
            plan: 'starter',
            techLimit: 5,
            jobLimit: null,
            status: 'active',
            stripeCustomerId: '',
            stripeSubscriptionId: ''
          };
          // Legacy accounts from before subscriptions existed. Kept in memory
          // only: billing fields are server-written (see firestore.rules).
          userData.subscription = defaultSub;
        }

        let companyData = null;
        if (userData.companyId) {
          const companyRef = doc(db, 'companies', userData.companyId);
          const companySnap = await getDoc(companyRef);
          if (companySnap.exists()) {
            companyData = companySnap.data();
          }
        }

        setUserProfile({
          ...userData,
          company: companyData
        });
      } else {
      // No users doc - check techInvites for this email
      const inviteRef = doc(db, 'techInvites', user.email);
      const inviteSnap = await getDoc(inviteRef);

      if (inviteSnap.exists()) {
        const inviteData = inviteSnap.data();
        const companyId = inviteData.companyId;

        console.log('Found techInvite for', user.email, 'companyId:', companyId);
        
        // Write to Firestore with server timestamps
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          fullName: inviteData.name || user.email,
          role: 'tech',
          companyId: companyId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });

        // Read back the newly created doc to get resolved timestamps
        const newUserSnap = await getDoc(userRef);
        const newUserData = newUserSnap.data();

        let companyData = null;
        const companyRef = doc(db, 'companies', companyId);
        const companySnap = await getDoc(companyRef);
        if (companySnap.exists()) {
          companyData = companySnap.data();
        }

        console.log('Auto-provisioned tech user:', newUserData);
        setUserProfile({
          ...newUserData,
          company: companyData
        });
      }
    }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        await loadUserProfile(user);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    loading,
    signup,
    login,
    logout,
    loadUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
