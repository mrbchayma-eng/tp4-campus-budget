import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
  FlatList,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const CATEGORIES: Categorie[] = ['Cours', 'Transport', 'Vie'];

export default function App() {
  const [liste, setListe] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
  ]);
  const [prochainId, setProchainId] = useState(5);

  const [libelle, setLibelle] = useState('');
  const [prix, setPrix] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');

  const [idEdition, setIdEdition] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<'toutes' | 'attente'>('toutes');

  const nbDepenses = liste.length;
  const total = liste.reduce((somme, d) => somme + d.montant, 0);
  const montantValide = liste
    .filter((d) => d.validee)
    .reduce((somme, d) => somme + d.montant, 0);
  const montantEnAttente = total - montantValide;
  const reste = 200 - total;

  const listeAffichee =
    filtre === 'attente' ? liste.filter((d) => !d.validee) : liste;

  function reinitialiser() {
    setLibelle('');
    setPrix('');
    setCategorie('Cours');
    setIdEdition(null);
    setErreur('');
  }

  function Ajouter() {
    const libellePropre = libelle.trim();
    if (libellePropre.length === 0) {
      setErreur('Ajouter un libellé avant de passer à l’autre étape.');
      return;
    }

    const montantValideTexte = prix.trim().replace(',', '.');
    if (montantValideTexte === '' || isNaN(Number(montantValideTexte))) {
      setErreur("Montant n'est pas valide.");
      return;
    }

    const parties = montantValideTexte.split('.');
    if (parties.length === 2 && parties[1].length > 2) {
      setErreur('Le nombre doit contenir maximum 2 chiffres après la virgule.');
      return;
    }

    const nombre = Number(montantValideTexte);
    if (isNaN(nombre) || nombre <= 0) {
      setErreur("Montant n'est pas valide.");
      return;
    }

    if (idEdition !== null) {
      setListe((ancien) =>
        ancien.map((d) =>
          d.id === idEdition
            ? { ...d, libelle: libellePropre, montant: nombre, categorie }
            : d
        )
      );
    } else {
      setListe((ancien) =>
        ancien.concat({
          id: prochainId,
          libelle: libellePropre,
          montant: nombre,
          categorie,
          validee: false,
        })
      );
      setProchainId((id) => id + 1);
    }

    reinitialiser();
  }

  function basculer(id: number) {
    setListe((avant) =>
      avant.map((d) => (d.id === id ? { ...d, validee: !d.validee } : d))
    );
  }

  function supprimer(id: number) {
    setListe((avant) => avant.filter((d) => d.id !== id));
    if (idEdition === id) {
      reinitialiser();
    }
  }

  function modifier(depense: Depense) {
    setIdEdition(depense.id);
    setLibelle(depense.libelle);
    setPrix(String(depense.montant));
    setCategorie(depense.categorie);
    setErreur('');
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={listeAffichee}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.contenu}
        ListHeaderComponent={
          <View>
            <Text style={styles.titre}>CampusBudget</Text>

            <View style={styles.carteStats}>
              <Text style={styles.statTexte}>
                Dépenses : {nbDepenses} | Total : {total} MAD
              </Text>
              <Text style={styles.statTexte}>
                Validé : {montantValide} MAD | En attente : {montantEnAttente} MAD
              </Text>
              <Text
                style={[
                  styles.budgetTexte,
                  total > 200 ? styles.budgetDepasse : styles.budgetOk,
                ]}
              >
                {total > 200
                  ? `Budget dépassé de ${total - 200} MAD`
                  : `Budget restant : ${reste} MAD`}
              </Text>
            </View>

            <View style={styles.formulaire}>
              <Text style={styles.sousTitre}>
                {idEdition !== null ? 'Modifier la dépense' : 'Nouvelle dépense'}
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Libellé"
                value={libelle}
                onChangeText={setLibelle}
              />

              <TextInput
                style={styles.input}
                placeholder="Montant en MAD"
                keyboardType="decimal-pad"
                value={prix}
                onChangeText={setPrix}
              />

              <View style={styles.ligneBoutons}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => setCategorie(cat)}
                    style={[
                      styles.btnCategorie,
                      categorie === cat && styles.btnCategorieActif,
                    ]}
                  >
                    <Text
                      style={[
                        styles.btnCategorieTexte,
                        categorie === cat && styles.btnCategorieTexteActif,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {erreur !== '' && <Text style={styles.erreur}>{erreur}</Text>}

              <View style={styles.ligneBoutons}>
                <Pressable style={styles.btnPrincipal} onPress={Ajouter}>
                  <Text style={styles.btnPrincipalTexte}>
                    {idEdition !== null ? 'Enregistrer' : 'Ajouter'}
                  </Text>
                </Pressable>

                {idEdition !== null && (
                  <Pressable style={styles.btnAnnuler} onPress={reinitialiser}>
                    <Text style={styles.btnAnnulerTexte}>Annuler</Text>
                  </Pressable>
                )}
              </View>
            </View>

            <View style={styles.ligneFiltres}>
              <Pressable
                onPress={() => setFiltre('toutes')}
                style={[
                  styles.btnFiltre,
                  filtre === 'toutes' && styles.btnFiltreActif,
                ]}
              >
                <Text
                  style={[
                    styles.btnFiltreTexte,
                    filtre === 'toutes' && styles.btnFiltreTexteActif,
                  ]}
                >
                  Toutes
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setFiltre('attente')}
                style={[
                  styles.btnFiltre,
                  filtre === 'attente' && styles.btnFiltreActif,
                ]}
              >
                <Text
                  style={[
                    styles.btnFiltreTexte,
                    filtre === 'attente' && styles.btnFiltreTexteActif,
                  ]}
                >
                  En attente
                </Text>
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.listeVide}>
            {liste.length === 0
              ? 'Aucune dépense enregistrée.'
              : 'Aucune dépense en attente.'}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <View style={styles.carteEntete}>
              <Text style={styles.carteLibelle}>
                {item.libelle} : {item.montant} MAD
              </Text>
              <Text
                style={[
                  styles.badgeStatut,
                  item.validee ? styles.statutValide : styles.statutAttente,
                ]}
              >
                {item.validee ? 'Validée' : 'En attente'}
              </Text>
            </View>

            <Text style={styles.carteCategorie}>Catégorie : {item.categorie}</Text>

            <View style={styles.ligneActions}>
              <Pressable
                style={styles.btnAction}
                onPress={() => basculer(item.id)}
              >
                <Text style={styles.btnActionTexte}>
                  {item.validee ? 'En attente' : 'Valider'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.btnAction}
                onPress={() => modifier(item)}
              >
                <Text style={styles.btnActionTexte}>Modifier</Text>
              </Pressable>

              <Pressable
                style={[styles.btnAction, styles.btnSupprimer]}
                onPress={() => supprimer(item.id)}
              >
                <Text style={styles.btnSupprimerTexte}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F8',
    paddingTop: 24,
  },
  contenu: {
    padding: 16,
    paddingBottom: 32,
  },
  titre: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },
  carteStats: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statTexte: {
    fontSize: 14,
    color: '#334155',
    marginBottom: 4,
  },
  budgetTexte: {
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 4,
  },
  budgetOk: {
    color: '#15803D',
  },
  budgetDepasse: {
    color: '#DC2626',
  },
  formulaire: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sousTitre: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#F8FAFC',
    marginBottom: 10,
  },
  ligneBoutons: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  btnCategorie: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  btnCategorieActif: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  btnCategorieTexte: {
    color: '#334155',
    fontWeight: '500',
  },
  btnCategorieTexteActif: {
    color: '#FFFFFF',
  },
  erreur: {
    color: '#DC2626',
    fontSize: 13,
    marginBottom: 8,
  },
  btnPrincipal: {
    flex: 1,
    backgroundColor: '#2563EB',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnPrincipalTexte: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  btnAnnuler: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  btnAnnulerTexte: {
    color: '#334155',
    fontWeight: '600',
  },
  ligneFiltres: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  btnFiltre: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  btnFiltreActif: {
    backgroundColor: '#1E293B',
  },
  btnFiltreTexte: {
    color: '#334155',
    fontWeight: '600',
  },
  btnFiltreTexteActif: {
    color: '#FFFFFF',
  },
  listeVide: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 15,
    marginTop: 20,
  },
  carte: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  carteEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  carteLibelle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  badgeStatut: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statutValide: {
    backgroundColor: '#DCFCE7',
    color: '#15803D',
  },
  statutAttente: {
    backgroundColor: '#FEF3C7',
    color: '#B45309',
  },
  carteCategorie: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 10,
  },
  ligneActions: {
    flexDirection: 'row',
    gap: 8,
  },
  btnAction: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  btnActionTexte: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  btnSupprimer: {
    backgroundColor: '#FEE2E2',
  },
  btnSupprimerTexte: {
    fontSize: 13,
    fontWeight: '600',
    color: '#DC2626',
  },
});

