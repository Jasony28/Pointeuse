/*
 Fichier: modules/user-retrospective.js
 Description: page « Rétrospective » : l'année de travail en chiffres (story plein écran + tableau de bord).
 Vue perso pour tout le monde, vue Équipe en plus pour l'administrateur.
 Calculs : retrospective-stats.js · Affichage : retrospective-view.js (repris de la Pointeuse LPF)
 Comptes partagés : chaque profil (nom du pointage) compte comme une personne à part.
*/
import { collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-firestore.js";
import { db, currentUser, pageContent, isEffectiveAdmin, getActiveProfileName, isActiveProfile } from "../app.js";
import { computeRetrospective } from "./retrospective-stats.js";
import { renderRetrospective, openStory } from "./retrospective-view.js";

// « Régularisation rapide » : du temps ajouté au nom de l'admin, pas une vraie journée sur chantier
const isRegularisation = (p) => p.userName === 'Régularisation' || /^\(Saisie Rapide/.test(p.notes || '');
const pad = (n) => String(n).padStart(2, '0');
const localDateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Périodes proposées (la première est celle par défaut)
function periods() {
    const today = new Date();
    const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);
    const y = today.getFullYear();
    return [
        { id: 'since-dec-2025', label: 'Depuis déc. 2025', from: new Date(2025, 11, 1), to: endOfToday },
        { id: 'year', label: `Année ${y}`, from: new Date(y, 0, 1), to: endOfToday },
        { id: '12m', label: '12 derniers mois', from: new Date(y, today.getMonth() - 11, 1), to: endOfToday },
    ];
}

const state = { scope: 'me', periodId: 'since-dec-2025' };
const cache = new Map(); // `${profil}|${scope}|${periodId}` → stats

// Une « personne » = un compte + un nom de profil (plusieurs profils peuvent partager un compte)
const personKey = (uid, name) => `${uid}|${(name || '').trim().toLowerCase()}`;

function toPointage(id, p) {
    return {
        id, uid: personKey(p.uid, p.userName), userName: p.userName, chantier: p.chantier,
        start: p.timestamp ? new Date(p.timestamp) : null,
        end: p.endTime ? new Date(p.endTime) : null,
        pauseMs: p.pauseDurationMs || 0,
        colleagues: Array.isArray(p.colleagues) ? p.colleagues.filter(n => n && n !== 'Seul') : [],
    };
}

/** Trajet normalisé, rattaché au profil du pointage d'arrivée (aller) ou de départ (retour au dépôt) */
function toTrip(t, pointageById) {
    const date = t.date_creation?.toDate ? t.date_creation.toDate() : null;
    if (!date) return null;
    const linked = pointageById.get(t.id_pointage_arrivee || t.id_pointage_depart);
    if (!linked) return null; // trajet d'un autre profil, d'une régularisation ou hors période
    return { uid: linked.uid, km: Number(t.distance_km) || 0, minutes: Number(t.duree_min) || 0, day: localDateKey(date) };
}

async function load(scope, period) {
    const range = [where("timestamp", ">=", period.from.toISOString()), where("timestamp", "<=", period.to.toISOString())];
    const tripRange = [where("date_creation", ">=", period.from), where("date_creation", "<=", period.to)];
    const mine = scope === 'me';
    const [pSnap, tSnap] = await Promise.all([
        getDocs(query(collection(db, "pointages"), ...(mine ? [where("uid", "==", currentUser.uid)] : []), ...range)),
        getDocs(query(collection(db, "trajets"), ...(mine ? [where("id_utilisateur", "==", currentUser.uid)] : []), ...tripRange)).catch(e => { console.warn('Trajets indisponibles', e); return { docs: [] }; }),
    ]);
    const pointages = pSnap.docs.map(d => ({ id: d.id, raw: d.data() }))
        .filter(({ raw }) => !isRegularisation(raw))
        // Vue perso : seulement les heures du profil actif (compte partagé), comme dans « Mes statistiques »
        .filter(({ raw }) => !mine || isActiveProfile(raw.userName))
        .map(({ id, raw }) => toPointage(id, raw));
    const byId = new Map(pointages.map(p => [p.id, p]));
    const trips = tSnap.docs.map(d => toTrip(d.data(), byId)).filter(Boolean);
    return computeRetrospective(pointages, trips, { from: period.from, to: period.to, me: mine ? personKey(currentUser.uid, getActiveProfileName()) : null });
}

function controlsHTML() {
    const admin = isEffectiveAdmin();
    return `
        ${admin ? `<div class="retro-seg" role="group" aria-label="Vue">
            <button type="button" data-scope="me" class="${state.scope === 'me' ? 'is-on' : ''}">Moi</button>
            <button type="button" data-scope="team" class="${state.scope === 'team' ? 'is-on' : ''}">Équipe</button>
        </div>` : ''}
        <select class="retro-select" id="retro-period" aria-label="Période">
            ${periods().map(p => `<option value="${p.id}" ${p.id === state.periodId ? 'selected' : ''}>${p.label}</option>`).join('')}
        </select>`;
}

async function show() {
    if (state.scope === 'team' && !isEffectiveAdmin()) state.scope = 'me';
    const period = periods().find(p => p.id === state.periodId) || periods()[0];
    const profile = getActiveProfileName();
    const key = `${state.scope}|${period.id}`;
    const cacheKey = `${profile}|${key}`;
    if (!cache.has(cacheKey)) {
        pageContent.innerHTML = `<div class="page-loader"><div class="spinner" role="status" aria-label="Chargement"></div></div><p class="text-center text-sm" style="color: var(--color-text-muted);">On compte toutes vos heures…</p>`;
        try {
            cache.set(cacheKey, await load(state.scope, period));
        } catch (error) {
            console.error('Rétrospective :', error);
            pageContent.innerHTML = `<div class="max-w-xl mx-auto p-6 text-center"><p class="font-semibold">Impossible de charger la rétrospective.</p><p class="text-sm mt-2" style="color: var(--color-text-muted);">Vérifiez la connexion puis réessayez.</p></div>`;
            return;
        }
    }
    const stats = cache.get(cacheKey);
    const container = document.createElement('div');
    pageContent.replaceChildren(container);
    renderRetrospective(container, stats, { name: profile, controls: controlsHTML() });

    container.querySelectorAll('[data-scope]').forEach(btn => btn.onclick = () => { state.scope = btn.dataset.scope; show(); });
    container.querySelector('#retro-period').onchange = (e) => { state.periodId = e.target.value; show(); };

    // La story se lance d'office la première fois (par profil, vue et période), ensuite via le bouton
    const seenKey = `retroStorySeen:${currentUser.uid}:${profile}:${key}`;
    let seen = true;
    try { seen = localStorage.getItem(seenKey) === '1'; localStorage.setItem(seenKey, '1'); } catch { /* stockage indisponible : pas de lancement auto */ }
    if (!seen && stats.entries) setTimeout(() => { if (container.isConnected) openStory(stats, profile); }, 400);
}

export async function render(params = {}) {
    cache.clear(); // données fraîches à chaque ouverture de la page
    if (params.scope === 'team' || params.scope === 'me') state.scope = params.scope; // depuis la carte des tableaux de bord
    await show();
}
