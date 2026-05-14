/* ================================================================
   script.js  —  VoyageZen · Agence de Voyages
   Appelé depuis index.html :  <script src="script.js"></script>

   CONCEPTS COUVERTS (tous clairement identifiés par des blocs)
   ─────────────────────────────────────────────────────────────
   ✅  1.  Tableau d'objets              → const voyages = [ {...}, ... ]
   ✅  2.  Objets navigateur             → window, document, localStorage, navigator
   ✅  3.  EventListener                 → addEventListener (input, change, submit, click…)
   ✅  4.  Accès direct aux balises      → getElementById, querySelector, querySelectorAll
   ✅  5.  Fonctions fléchées            → const fn = (param) => { … }
   ✅  6.  .map()                        → transformer tableau → HTML
   ✅  7.  .forEach()                    → itérer sans retour (remplir selects, attacher events)
   ✅  8.  .filter()                     → filtrage multicritère (texte, catégorie, prix max)
   ✅  9.  .reduce()                     → total panier, prix moyen, catégorie phare
   ✅  10. .find()                       → retrouver un objet par id
   ✅  11. Formulaire + validation JS    → e.preventDefault(), regex, affichage erreurs
   ✅  12. Appel PHP (fetch → PDO)       → fetch('/api/reservation.php', POST JSON)
   ================================================================ */

'use strict';

/* ================================================================
   §1 — TABLEAU D'OBJETS
       Chaque objet représente une future ligne de la table SQL `offre`.
       Propriétés = colonnes de la BD.
   ================================================================ */
const voyages = [
  {
    id: 1,
    titre:       "Omra Al-Birr",
    categorie:   "Omra",
    lieu:        "La Mecque & Médine",
    description: "Vivez une expérience spirituelle inoubliable avec notre circuit Omra complet, guides religieux expérimentés et hôtels 5★ à proximité des Harams.",
    prix:        4200,
    duree:       "15 jours",
    note:        4.9,
    image:       "https://images.unsplash.com/photo-1565552643952-b4b65e52367c?w=600&q=80",
    inclus:      ["Vol direct Tunis–Djeddah", "Hôtel 5★ à 50m du Haram", "Guide religieux", "Transferts VIP"]
  },
  {
    id: 2,
    titre:       "Magie d'Istanbul",
    categorie:   "Voyage Organisé",
    lieu:        "Istanbul, Turquie",
    description: "Découvrez la Mosquée Bleue, Sainte-Sophie et le Grand Bazar. Croisière sur le Bosphore incluse.",
    prix:        1850,
    duree:       "7 jours",
    note:        4.8,
    image:       "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=600&q=80",
    inclus:      ["Vol A/R depuis Tunis", "Hôtel 4★ petit-déjeuner", "Visites guidées", "Croisière Bosphore"]
  },
  {
    id: 3,
    titre:       "Djerba Palace Resort",
    categorie:   "Hôtel Tunisie",
    lieu:        "Djerba, Tunisie",
    description: "Resort 5★ All-Inclusive face à la mer. Plages privées, Spa, restaurants gastronomiques et animations.",
    prix:        1290,
    duree:       "7 jours",
    note:        4.7,
    image:       "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&q=80",
    inclus:      ["All-Inclusive", "Plage privée", "Spa & Thalasso", "Parc aquatique"]
  },
  {
    id: 4,
    titre:       "Bali & Singapour Prestige",
    categorie:   "Offre Spéciale",
    lieu:        "Indonésie & Singapour",
    description: "Le voyage ultime. Singapour futuriste + rizières et plages paradisiaques de Bali en 12 jours.",
    prix:        5900,
    duree:       "12 jours",
    note:        5.0,
    image:       "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80",
    inclus:      ["Vols internationaux", "Hôtels de luxe", "Transferts privés", "Guide francophone"]
  },
  {
    id: 5,
    titre:       "Hammamet Sultan",
    categorie:   "Hôtel Tunisie",
    lieu:        "Hammamet, Tunisie",
    description: "Séjour détente absolue en Demi-pension dans l'un des meilleurs hôtels d'Hammamet. Accès direct plage.",
    prix:        650,
    duree:       "4 jours",
    note:        4.6,
    image:       "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80",
    inclus:      ["Hôtel 4★", "Demi-pension", "Accès piscine", "Animation"]
  },
  {
    id: 6,
    titre:       "Circuit Le Caire & Charm",
    categorie:   "Voyage Organisé",
    lieu:        "Égypte",
    description: "Pyramides de Gizeh, musée égyptien et balnéaire à la Mer Rouge. Le meilleur de l'Égypte en 8 jours.",
    prix:        2400,
    duree:       "8 jours",
    note:        4.8,
    image:       "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=600&q=80",
    inclus:      ["Vol A/R", "Hôtel 4★", "Visites pyramides", "Plongée sous-marine"]
  }
];

/* Codes promotionnels (en production : vérifiés côté PHP/BD) */
const CODES_PROMO = {
  "ETE25":   { taux: 0.20, label: "−20% Été 2025" },
  "SAFARI50":{ taux: 0.15, label: "−15% Safari" },
  "OMRA10":  { taux: 0.10, label: "−10% Omra" }
};

/* ================================================================
   §2 — OBJETS NAVIGATEUR
       window     → scroll, addEventListener global
       document   → querySelector, getElementById
       localStorage → persistance des réservations côté client
       navigator  → informations navigateur (log pédagogique)
   ================================================================ */

/* Récupération depuis localStorage (objet navigateur) */
let reservations = JSON.parse(localStorage.getItem("vz_reservations")) || [];

/* État global de l'application */
let filtreActif   = "tous";
let rechercheActuelle = "";
let promoAppliquee = null;  // { taux, label }

/* ================================================================
   §3 — ACCÈS DIRECT AUX BALISES
       getElementById  → accès unique par identifiant
       querySelector   → accès CSS selector
       querySelectorAll → accès multiple (retourne NodeList)
   ================================================================ */
const $ = (id)  => document.getElementById(id);           // raccourci getElementById
const $$ = (sel)=> document.querySelectorAll(sel);         // raccourci querySelectorAll

/* ================================================================
   §4 — FONCTIONS FLÉCHÉES  +  MÉTHODES .map / .filter / .reduce / .forEach / .find
   ================================================================ */

/* ──────────────────────────────────────────────────
   4-A  AFFICHAGE STATS  →  utilise .reduce()
        .reduce() : aggrège prix total, trouve catégorie phare
   ────────────────────────────────────────────────── */
const mettreAJourStats = (liste) => {
  /* .reduce() 1 : somme des prix */
  const sommePrix = liste.reduce((acc, v) => acc + v.prix, 0);
  const prixMoyen = liste.length > 0 ? Math.round(sommePrix / liste.length) : 0;

  /* .reduce() 2 : comptage par catégorie → { "Omra": 1, "Hôtel Tunisie": 2, … } */
  const compteurs = liste.reduce((acc, v) => {
    acc[v.categorie] = (acc[v.categorie] || 0) + 1;
    return acc;
  }, {});

  /* Catégorie phare = clé avec le plus grand compteur */
  const catPhare = Object.keys(compteurs).length > 0
    ? Object.keys(compteurs).reduce((a, b) => compteurs[a] > compteurs[b] ? a : b)
    : "—";

  /* .reduce() 3 : total panier (réservations) */
  const totalPanier = reservations.reduce((acc, r) => acc + r.prixTotal, 0);

  /* Accès direct aux balises via getElementById */
  $("stat-total").textContent     = liste.length;
  $("stat-prix-moy").textContent  = prixMoyen + " DT";
  $("stat-cat-top").textContent   = catPhare;
  $("stat-reservations").textContent = reservations.length;
  $("badge-count").textContent    = reservations.length;
  $("nb-reservations").textContent= reservations.length;
};

/* ──────────────────────────────────────────────────
   4-B  RENDU GRILLE DES OFFRES  →  utilise .map()
        .map() : transforme chaque objet voyage → chaîne HTML
   ────────────────────────────────────────────────── */
const afficherOffres = (liste) => {
  const grid = $("offres-grid");
  const aucun = $("no-results");

  if (liste.length === 0) {
    grid.innerHTML = "";
    aucun.style.display = "block";
    return;
  }
  aucun.style.display = "none";

  /* .map() : chaque voyage → une carte HTML (template literal) */
  grid.innerHTML = liste.map(v => `
    <div class="col">
      <div class="card card-voyage h-100">
        <div class="position-relative overflow-hidden" style="height:200px">
          <img src="${v.image}" alt="${v.titre}" class="w-100 h-100" style="object-fit:cover">
          <span class="badge-cat">${v.categorie}</span>
          <span class="badge-note">⭐ ${v.note}</span>
        </div>
        <div class="card-body d-flex flex-column">
          <div class="text-muted small mb-1"><i class="bi bi-geo-alt"></i> ${v.lieu}</div>
          <h5 class="card-title mb-1">${v.titre}</h5>
          <p class="card-text text-muted small flex-grow-1">${v.description.slice(0, 90)}…</p>
          <div class="d-flex align-items-center justify-content-between mt-3">
            <div>
              <div class="prix-tag">${v.prix.toLocaleString("fr-TN")} DT</div>
              <div class="text-muted" style="font-size:.72rem">⏱ ${v.duree}</div>
            </div>
            <div class="d-flex gap-2">
              <button class="btn btn-outline-secondary btn-sm rounded-pill btn-detail"
                      data-id="${v.id}" title="Voir détails">
                <i class="bi bi-eye"></i>
              </button>
              <button class="btn btn-sm rounded-pill fw-semibold btn-reserver"
                      data-id="${v.id}"
                      style="background:var(--or);color:#fff;border:none">
                Réserver
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `).join("");

  /* .forEach() : attacher EventListener sur chaque bouton Détail */
  $$(".btn-detail").forEach(btn => {
    btn.addEventListener("click", () => ouvrirModal(parseInt(btn.dataset.id)));
  });

  /* .forEach() : attacher EventListener sur chaque bouton Réserver */
  $$(".btn-reserver").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id);
      $("f-destination").value = id;          // accès direct à la balise <select>
      calculerPrix();
      document.getElementById("reservation").scrollIntoView({ behavior: "smooth" });
      afficherToast("Offre chargée dans le formulaire !");
    });
  });

  mettreAJourStats(liste);
};

/* ──────────────────────────────────────────────────
   4-C  FILTRAGE MULTICRITÈRE  →  utilise .filter()
        .filter() : retourne sous-tableau selon critères
   ────────────────────────────────────────────────── */
const filtrer = () => {
  const terme = rechercheActuelle.toLowerCase();

  const resultats = voyages.filter(v => {
    const matchCat    = filtreActif === "tous" || v.categorie === filtreActif;
    const matchRecherche = v.titre.toLowerCase().includes(terme)
                        || v.lieu.toLowerCase().includes(terme)
                        || v.description.toLowerCase().includes(terme);
    return matchCat && matchRecherche;
  });

  afficherOffres(resultats);
};

/* ──────────────────────────────────────────────────
   4-D  REMPLIR LE SELECT DESTINATION  →  utilise .forEach()
        .forEach() : itère sur voyages pour créer des <option>
   ────────────────────────────────────────────────── */
const remplirSelectDestination = () => {
  const select = $("f-destination");
  select.innerHTML = '<option value="" disabled selected>Sélectionner une offre…</option>';

  voyages.forEach(v => {
    const opt = document.createElement("option");   // accès DOM direct
    opt.value       = v.id;
    opt.textContent = `[${v.categorie}] ${v.titre} — ${v.prix.toLocaleString("fr-TN")} DT`;
    select.appendChild(opt);
  });
};

/* ──────────────────────────────────────────────────
   4-E  CALCUL EN TEMPS RÉEL DU PRIX  →  utilise .find()
        .find() : retrouve l'objet voyage correspondant à l'id
   ────────────────────────────────────────────────── */
const calculerPrix = () => {
  const idChoisi   = parseInt($("f-destination").value);
  const nbVoyageurs= parseInt($("f-voyageurs").value) || 1;

  /* .find() : récupère le voyage par son id */
  const voyage = voyages.find(v => v.id === idChoisi);

  if (!voyage) {
    $("calc-unit").textContent  = "— DT";
    $("calc-pers").textContent  = nbVoyageurs;
    $("calc-total").textContent = "0 DT";
    $("calc-detail").textContent= "Sélectionnez une offre pour calculer le montant.";
    return;
  }

  let prixFinal = voyage.prix * nbVoyageurs;

  /* Appliquer la promotion si active */
  if (promoAppliquee) {
    prixFinal = Math.round(prixFinal * (1 - promoAppliquee.taux));
  }

  $("calc-unit").textContent  = voyage.prix.toLocaleString("fr-TN") + " DT";
  $("calc-pers").textContent  = nbVoyageurs;
  $("calc-total").textContent = prixFinal.toLocaleString("fr-TN") + " DT";
  $("calc-detail").textContent= `${voyage.titre} × ${nbVoyageurs} voyageur(s)${promoAppliquee ? " · " + promoAppliquee.label : ""}`;
};

/* ──────────────────────────────────────────────────
   4-F  MODAL DÉTAIL  →  .find() + accès aux balises
   ────────────────────────────────────────────────── */
const ouvrirModal = (id) => {
  /* .find() : retrouve le voyage */
  const v = voyages.find(v => v.id === id);
  if (!v) return;

  /* Accès directs aux balises de la modal */
  $("modal-titre").textContent = v.titre;
  $("modal-img").src           = v.image;
  $("modal-img").alt           = v.titre;
  $("modal-cat").textContent   = v.categorie;
  $("modal-loc").textContent   = "📍 " + v.lieu;
  $("modal-note").textContent  = "⭐ " + v.note;
  $("modal-duree").textContent = "⏱ " + v.duree;
  $("modal-desc").textContent  = v.description;
  $("modal-prix").textContent  = v.prix.toLocaleString("fr-TN") + " DT";

  /* .map() : transformer le tableau inclus → liste HTML <li> */
  $("modal-features").innerHTML = v.inclus
    .map(f => `<li class="text-muted"><i class="bi bi-check-circle-fill me-2" style="color:var(--vert)"></i>${f}</li>`)
    .join("");

  /* Bouton Réserver dans la modal */
  $("modal-btn-reserver").onclick = () => {
    $("f-destination").value = v.id;
    calculerPrix();
    bootstrap.Modal.getInstance($("modal-detail")).hide();
    $("reservation").scrollIntoView({ behavior: "smooth" });
  };

  /* Ouvrir la modal Bootstrap (objet navigateur → Bootstrap API) */
  new bootstrap.Modal($("modal-detail")).show();
};

/* ──────────────────────────────────────────────────
   4-G  AFFICHAGE RÉSERVATIONS  →  .map() + .reduce()
   ────────────────────────────────────────────────── */
const afficherReservations = () => {
  const conteneur = $("liste-reservations");
  const totalDiv  = $("total-global");
  const totalVal  = $("total-val");
  const btnVider  = $("btn-vider");

  if (reservations.length === 0) {
    conteneur.innerHTML = `
      <div class="text-center py-5 text-muted">
        <i class="bi bi-ticket-perforated fs-1 d-block mb-3"></i>
        Aucune réservation pour le moment.
      </div>`;
    totalDiv.style.display = "none";
    btnVider.style.display = "none";
    mettreAJourStats(voyages);
    return;
  }

  btnVider.style.display = "";
  totalDiv.style.display = "";

  /* .reduce() : total cumulé de toutes les réservations */
  const totalCumule = reservations.reduce((acc, r) => acc + r.prixTotal, 0);
  totalVal.textContent = totalCumule.toLocaleString("fr-TN") + " DT";

  /* .map() : chaque réservation → HTML */
  conteneur.innerHTML = reservations.map((r, index) => `
    <div class="booking-item d-flex align-items-center gap-3 flex-wrap">
      <div class="flex-grow-1">
        <div class="dest-name">${r.destination}</div>
        <div class="dest-meta">
          <i class="bi bi-person me-1"></i>${r.nom} &nbsp;
          <i class="bi bi-people me-1"></i>${r.voyageurs} voyageur(s) &nbsp;
          <i class="bi bi-calendar3 me-1"></i>${r.date}
          ${r.codePromo ? `&nbsp;<span class="badge bg-success">${r.codePromo}</span>` : ""}
        </div>
      </div>
      <div class="dest-prix">${r.prixTotal.toLocaleString("fr-TN")} DT</div>
      <button class="btn btn-outline-danger btn-sm rounded-pill btn-supprimer" data-index="${index}">
        <i class="bi bi-trash"></i>
      </button>
    </div>
  `).join("");

  /* .forEach() : attacher EventListener sur chaque bouton supprimer */
  $$(".btn-supprimer").forEach(btn => {
    btn.addEventListener("click", () => supprimerReservation(parseInt(btn.dataset.index)));
  });

  mettreAJourStats(voyages);
};

/* ──────────────────────────────────────────────────
   4-H  SUPPRIMER UNE RÉSERVATION
   ────────────────────────────────────────────────── */
const supprimerReservation = (index) => {
  reservations.splice(index, 1);
  /* Objet navigateur localStorage : mise à jour */
  localStorage.setItem("vz_reservations", JSON.stringify(reservations));
  afficherReservations();
  afficherToast("Réservation supprimée.", "danger");
};

/* ──────────────────────────────────────────────────
   4-I  TOAST NOTIFICATION  →  accès direct + setTimeout
   ────────────────────────────────────────────────── */
const afficherToast = (msg, type = "success") => {
  const toast    = $("toast");
  const icone    = $("toast-icon");
  const texte    = $("toast-msg");

  texte.textContent = msg;
  toast.style.background = type === "danger" ? "#dc3545"
                         : type === "warning" ? "#e85d04"
                         : "#0F6E56";
  icone.className = type === "danger" ? "bi bi-x-circle fs-5"
                  : type === "warning" ? "bi bi-exclamation-circle fs-5"
                  : "bi bi-check-circle fs-5";

  toast.classList.add("show");
  /* window.setTimeout → objet navigateur */
  window.setTimeout(() => toast.classList.remove("show"), 3200);
};

/* ================================================================
   §5 — VALIDATION FORMULAIRE
       e.preventDefault()  → stopper l'envoi natif du formulaire
       Regex              → validation téléphone tunisien
       Accès direct       → afficher/masquer les messages d'erreur
   ================================================================ */
const validerFormulaire = () => {
  let ok = true;

  const affErr = (id, visible) => {
    $(id).style.display = visible ? "block" : "none";
  };

  /* Validation nom (min 4 car.) */
  const nom = $("f-nom").value.trim();
  affErr("err-nom", nom.length < 4);
  if (nom.length < 4) ok = false;

  /* Validation téléphone tunisien (8 chiffres, commence par 2,3,4,5,7,9) */
  const tel = $("f-tel").value.trim();
  const regexTel = /^[2345789]\d{7}$/;
  affErr("err-tel", !regexTel.test(tel));
  if (!regexTel.test(tel)) ok = false;

  /* Validation destination sélectionnée */
  const destId = $("f-destination").value;
  affErr("err-dest", !destId);
  if (!destId) ok = false;

  /* Validation date (doit être dans le futur) */
  const date      = $("f-date").value;
  const aujDate   = new Date();
  aujDate.setHours(0, 0, 0, 0);
  const dateInvalidee = !date || new Date(date) < aujDate;
  affErr("err-date", dateInvalidee);
  if (dateInvalidee) ok = false;

  return ok;
};

/* ================================================================
   §6 — FETCH → APPEL PHP/PDO
       Simule l'envoi des données vers reservation.php
       En production : fetch envoie JSON → PHP le reçoit →
       classe Voyage.php exécute un INSERT via PDO.
   ================================================================ */
const envoyerVersPHP = async (donnees) => {
  try {
    /* fetch : objet navigateur (API Web native) */
    const reponse = await fetch("api/reservation.php", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(donnees)
    });

    //if (!reponse.ok) throw new Error("Erreur HTTP " + reponse.status);

    const json = await reponse.json();
    console.log("Réponse du serveur :", json); // AJOUTEZ CECI
    return json; /* { success: true, id: 42 } */

  } catch (err) {
    /*
      En développement sans PHP, fetch échoue →
      on enregistre uniquement dans localStorage.
      En production avec PHP actif, ce catch ne se déclenche pas.
    */
    console.warn("PHP non disponible (mode dev) :", err.message);
    return { success: false, devMode: true };
  }
};

/* ================================================================
   §7 — EVENT LISTENERS
       addEventListener sur : form submit, click, input, change
   ================================================================ */

/* ── 7-A : Filtre catégories (délégation d'événement) ── */
$("filtres-container").addEventListener("click", (e) => {
  const btn = e.target.closest(".filtre-btn");
  if (!btn) return;

  /* querySelectorAll + forEach → retirer la classe actif de tous */
  $$(".filtre-btn").forEach(b => b.classList.remove("actif"));
  btn.classList.add("actif");

  filtreActif = btn.dataset.cat;
  filtrer();
});

/* ── 7-B : Recherche en temps réel ── */
$("search-input").addEventListener("input", (e) => {
  rechercheActuelle = e.target.value;
  filtrer();
});

$("btn-search").addEventListener("click", () => {
  rechercheActuelle = $("search-input").value;
  filtrer();
  document.getElementById("offres").scrollIntoView({ behavior: "smooth" });
});

/* Touche Entrée dans le champ recherche */
$("search-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("btn-search").click();
});

/* ── 7-C : Calcul dynamique (destination & voyageurs) ── */
$("f-destination").addEventListener("change", calculerPrix);
$("f-voyageurs").addEventListener("input",   calculerPrix);

/* ── 7-D : Application du code promo ── */
$("btn-promo").addEventListener("click", () => {
  const code  = $("f-promo").value.trim().toUpperCase();
  const msgEl = $("promo-msg");

  if (CODES_PROMO[code]) {
    promoAppliquee = CODES_PROMO[code];
    msgEl.style.color = "green";
    msgEl.textContent = "✅ Code appliqué : " + promoAppliquee.label;
    calculerPrix();
    afficherToast("Code promo " + code + " appliqué !");
  } else {
    promoAppliquee = null;
    msgEl.style.color = "red";
    msgEl.textContent = "❌ Code promo invalide.";
    calculerPrix();
  }
});

/* ── 7-E : SOUMISSION FORMULAIRE ── */
$("form-reservation").addEventListener("submit", async (e) => {
  e.preventDefault();  /* Stoppe le rechargement natif de la page */

  if (!validerFormulaire()) {
    afficherToast("Corrigez les erreurs dans le formulaire.", "danger");
    return;
  }

  const idDest    = parseInt($("f-destination").value);
  const voyage    = voyages.find(v => v.id === idDest);  /* .find() */
  const voyageurs = parseInt($("f-voyageurs").value);
  let   prixTotal = voyage.prix * voyageurs;
  if (promoAppliquee) prixTotal = Math.round(prixTotal * (1 - promoAppliquee.taux));

  /* Objet réservation — correspond à une ligne de la table SQL `reservation` */
  const nouvelleReservation = {
    id:          Date.now(),                              /* clé temporaire (en prod : auto_increment SQL) */
    nom:         $("f-nom").value.trim(),
    telephone:   $("f-tel").value.trim(),
    destination: voyage.titre,
    idOffre:     voyage.id,
    voyageurs,
    date:        $("f-date").value,
    prixTotal,
    codePromo:   promoAppliquee ? $("f-promo").value.toUpperCase() : null,
    creeAt:      new Date().toISOString()
  };

  /* ── §6 : envoi vers PHP/PDO ── */
  const resultatPHP = await envoyerVersPHP(nouvelleReservation);

  if (resultatPHP.devMode) {
    /* Mode développement : stockage localStorage (objet navigateur) */
    console.info("Mode dev : stockage localStorage uniquement.");
  }

  /* Stockage local (toujours, même en production pour l'affichage immédiat) */
  reservations.push(nouvelleReservation);
  localStorage.setItem("vz_reservations", JSON.stringify(reservations));  /* objet navigateur localStorage */

  /* Reset formulaire */
  $("form-reservation").reset();
  promoAppliquee = null;
  $("promo-msg").textContent = "";
  calculerPrix();

  afficherReservations();
  afficherToast("Réservation enregistrée avec succès !");
  document.getElementById("mes-reservations").scrollIntoView({ behavior: "smooth" });
});

/* ── 7-F : Bouton Vider toutes les réservations ── */
$("btn-vider").addEventListener("click", () => {
  if (!window.confirm("Supprimer toutes les réservations ?")) return;
  reservations = [];
  localStorage.removeItem("vz_reservations");  /* objet navigateur localStorage */
  afficherReservations();
  afficherToast("Toutes les réservations supprimées.", "danger");
});

/* ── 7-G : Bouton Réinitialiser filtres ── */
$("btn-reset").addEventListener("click", () => {
  rechercheActuelle = "";
  filtreActif       = "tous";
  $("search-input").value = "";
  $$(".filtre-btn").forEach(b => b.classList.remove("actif"));
  document.querySelector('[data-cat="tous"]').classList.add("actif");
  filtrer();
});

/* ================================================================
   §8 — OBJETS NAVIGATEUR  (window + navigator + scroll)
   ================================================================ */

/* window.addEventListener scroll → comportement navbar */
window.addEventListener("scroll", () => {
  const nav = document.querySelector(".navbar");
  nav.style.boxShadow = window.scrollY > 60
    ? "0 4px 20px rgba(0,0,0,0.25)"
    : "0 2px 8px rgba(0,0,0,0.1)";
});

/* ================================================================
   §9 — INITIALISATION  (DOMContentLoaded)
       S'assure que le DOM est entièrement chargé avant
       toute manipulation de balises.
   ================================================================ */
document.addEventListener("DOMContentLoaded", () => {
  /* Log pédagogique : objet navigateur navigator */
  console.log("═══════════════════════════════════════");
  console.log("🌐 Navigateur :", navigator.userAgent);
  console.log("🗂 Voyages chargés :", voyages.length);
  console.log("📦 Réservations (localStorage) :", reservations.length);

  /* Initialisation des vues */
  remplirSelectDestination();   /* .forEach() */
  afficherOffres(voyages);      /* .map() */
  afficherReservations();       /* .map() + .reduce() */
  mettreAJourStats(voyages);    /* .reduce() */

  /* Date par défaut = aujourd'hui + 7 jours (objet Date JS) */
  const dans7jours = new Date();
  dans7jours.setDate(dans7jours.getDate() + 7);
  $("f-date").value = dans7jours.toISOString().split("T")[0];

  console.log("✅ VoyageZen initialisé avec succès.");
  console.log("═══════════════════════════════════════");
});
