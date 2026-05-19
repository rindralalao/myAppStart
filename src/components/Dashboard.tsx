import { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import type { Person } from '../types';
import { signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';

const peopleCollection = collection(db, 'people');

export default function Dashboard({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const [people, setPeople] = useState<Person[]>([]);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    rank: '',
    club: '',
    task: '',
    contribution: 0,
    parentId: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(peopleCollection, where('ownerId', '==', user.uid), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const items: Person[] = snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Person) }));
      setPeople(items);
    });
  }, [user.uid]);

  const childrenMap = useMemo(() => {
    return people.reduce<Record<string, number>>((acc, person) => {
      if (person.parentId) acc[person.parentId] = (acc[person.parentId] || 0) + 1;
      return acc;
    }, {});
  }, [people]);

  const totalContribution = useMemo(() => people.reduce((sum, person) => sum + (person.contribution || 0), 0), [people]);

  const handleAddPerson = async () => {
    if (!form.fullName.trim()) {
      setError('Le nom complet est requis.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      await addDoc(peopleCollection, {
        ownerId: user.uid,
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        rank: form.rank,
        club: form.club,
        task: form.task,
        contribution: Number(form.contribution) || 0,
        parentId: form.parentId || null,
        createdAt: new Date().toISOString(),
      });
      setForm({
        fullName: '',
        email: '',
        phone: '',
        rank: '',
        club: '',
        task: '',
        contribution: 0,
        parentId: '',
      });
    } catch (err) {
      setError('Impossible d’ajouter la personne.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (person: Person) => {
    if (!person.id) return;
    await deleteDoc(doc(peopleCollection, person.id));
  };

  const handleContributionChange = async (person: Person, amount: number) => {
    if (!person.id) return;
    const personDoc = doc(peopleCollection, person.id);
    await updateDoc(personDoc, { contribution: amount });
  };

  return (
    <div className="page">
      <header>
        <div>
          <h1>Tableau de bord</h1>
          <p>Bienvenue, {user.email}. Gérez les personnes, leurs rangs, clubs, tâches et cotisations.</p>
        </div>
        <button className="secondary" onClick={onSignOut}>Déconnexion</button>
      </header>

      {error ? <div className="alert">{error}</div> : null}

      <section className="card">
        <h2>Ajouter une personne</h2>
        <div className="grid-2">
          <div className="field">
            <label>Nom complet</label>
            <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Prénom Nom" />
          </div>
          <div className="field">
            <label>Email</label>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label>Téléphone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+33..." />
          </div>
          <div className="field">
            <label>Rang / statut</label>
            <input value={form.rank} onChange={(e) => setForm({ ...form, rank: e.target.value })} placeholder="Président, Membre, etc." />
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label>Club / équipe</label>
            <input value={form.club} onChange={(e) => setForm({ ...form, club: e.target.value })} placeholder="Nom du club" />
          </div>
          <div className="field">
            <label>Tâche / rôle</label>
            <input value={form.task} onChange={(e) => setForm({ ...form, task: e.target.value })} placeholder="Responsabilité" />
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label>Cotisation / participation</label>
            <input type="number" value={form.contribution} onChange={(e) => setForm({ ...form, contribution: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label>Parent / référence</label>
            <select value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })}>
              <option value="">Aucun</option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>{person.fullName}</option>
              ))}
            </select>
          </div>
        </div>
        <button onClick={handleAddPerson} disabled={loading}>Ajouter</button>
      </section>

      <section className="card">
        <h2>Liste des personnes</h2>
        <p className="message">Total cotisations : {totalContribution}€ • {people.length} personnes enregistrées</p>
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Rang</th>
              <th>Club</th>
              <th>Tâche</th>
              <th>Cotisation</th>
              <th>Lien familial</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.id}>
                <td>{person.fullName}<br /><small>{person.email || person.phone}</small></td>
                <td>{person.rank || '—'}</td>
                <td>{person.club || '—'}</td>
                <td>{person.task || '—'}</td>
                <td>
                  <input
                    type="number"
                    value={person.contribution || 0}
                    onChange={(e) => handleContributionChange(person, Number(e.target.value))}
                    style={{ width: '100px' }}
                  />
                </td>
                <td>{person.parentId ? `${people.find((item) => item.id === person.parentId)?.fullName || 'Référencé'}` : 'Aucun'}</td>
                <td>
                  <button className="danger" onClick={() => handleDelete(person)}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
