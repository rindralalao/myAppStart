import { useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { collection, doc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { auth, db } from '../firebase';
import type { Profile } from '../types';

const profilesCollection = collection(db, 'profiles');

export default function Auth({ onSuccess }: { onSuccess: (user: User) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) onSuccess(user);
    });
    return unsubscribe;
  }, [onSuccess]);

  const checkPhoneUnique = async (phoneValue: string) => {
    const q = query(profilesCollection, where('phone', '==', phoneValue));
    const snapshot = await getDocs(q);
    return snapshot.empty;
  };

  const handleRegister = async () => {
    setLoading(true);
    setError(null);

    if (!displayName.trim()) {
      setError('Veuillez saisir un nom complet.');
      setLoading(false);
      return;
    }

    if (!phone.trim()) {
      setError('Le numéro de téléphone est requis.');
      setLoading(false);
      return;
    }

    const phoneUnique = await checkPhoneUnique(phone);
    if (!phoneUnique) {
      setError('Ce numéro de téléphone est déjà utilisé.');
      setLoading(false);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const profile: Profile = {
        uid: user.uid,
        displayName,
        email,
        phone,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(profilesCollection, user.uid), profile);
      onSuccess(user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      onSuccess(userCredential.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSkipAccount = async () => {
    setLoading(true);
    setError(null);
    try {
      const userCredential = await signInAnonymously(auth);
      onSuccess(userCredential.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setEmail('');
    setPassword('');
    setDisplayName('');
    setPhone('');
    setMode('login');
  };

  return (
    <div className="page">
      <header>
        <div>
          <h1>Gestion communautaire</h1>
          <p>Connectez-vous ou créez un compte pour gérer les personnes, les clubs, les tâches et les contributions.</p>
        </div>
      </header>

      {error ? <div className="alert">{error}</div> : null}

      <section className="card">
        <div className="field">
          <label htmlFor="mode">Mode</label>
          <select id="mode" value={mode} onChange={(e) => setMode(e.target.value as 'login' | 'register')}>
            <option value="login">Connexion</option>
            <option value="register">Inscription</option>
          </select>
        </div>

        {mode === 'register' ? (
          <>
            <div className="field">
              <label htmlFor="displayName">Nom complet</label>
              <input id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Prénom Nom" />
            </div>
            <div className="field">
              <label htmlFor="phone">Téléphone</label>
              <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+33XXXXXXXXX" />
            </div>
          </>
        ) : null}

        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" />
        </div>

        <div className="field">
          <label htmlFor="password">Mot de passe</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        </div>

        <div className="grid-2">
          <button onClick={mode === 'login' ? handleLogin : handleRegister} disabled={loading}>
            {mode === 'login' ? 'Se connecter' : 'S’inscrire'}
          </button>
          <button className="secondary" onClick={handleSignOut} disabled={loading}>
            Déconnexion
          </button>
        </div>

        <div className="field">
          <button className="secondary" onClick={handleSkipAccount} disabled={loading}>
            Continuer sans compte
          </button>
        </div>
      </section>
    </div>
  );
}
