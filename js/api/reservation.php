<?php
/* ================================================================
   api/reservation.php  —  VoyageZen · Backend PHP
   Appelé depuis script.js via :
       fetch("api/reservation.php", { method:"POST", body: JSON })

   CONCEPTS COUVERTS
   ─────────────────────────────────────────────────────────────
   ✅  1. Classe PHP avec propriétés et méthodes         → class Voyage
   ✅  2. Héritage                                        → class Reservation extends Voyage
   ✅  3. Connexion BDD via PDO                           → new PDO(...)
   ✅  4. Requêtes préparées (injection SQL impossible)   → prepare() + execute()
   ✅  5. CRUD complet                                    → INSERT, SELECT, UPDATE, DELETE
   ✅  6. API REST JSON                                   → header() + json_encode()
   ✅  7. Gestion des erreurs                             → try / catch (PDOException)
   ================================================================ */

/* ================================================================
   §1 — CONFIGURATION BASE DE DONNÉES
   ================================================================ */
define('DB_HOST', 'localhost');
define('DB_NAME', 'voyagezen_db');
define('DB_USER', 'root');
define('DB_PASS', '');          /* Adapter selon votre config XAMPP/WAMP */
define('DB_CHARSET', 'utf8mb4');

/* ================================================================
   §2 — CLASSE Database  (Singleton — une seule connexion PDO)
        Encapsule la connexion PDO avec les bonnes options de sécurité.
   ================================================================ */
class Database
{
    /* Propriétés */
    private static ?PDO $instance = null;

    /* Méthode statique : retourne l'instance PDO unique */
    public static function getConnexion(): PDO
    {
        if (self::$instance === null) {
            $dsn = "mysql:host=" . DB_HOST
                 . ";dbname=" . DB_NAME
                 . ";charset=" . DB_CHARSET;

            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,  /* Lance des exceptions en cas d'erreur */
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,         /* Retourne des tableaux associatifs */
                PDO::ATTR_EMULATE_PREPARES   => false,                    /* Vraies requêtes préparées */
            ];

            /* new PDO() → Connexion à la base de données */
            self::$instance = new PDO($dsn, DB_USER, DB_PASS, $options);
        }
        return self::$instance;
    }

    /* Empêcher l'instanciation directe (pattern Singleton) */
    private function __construct() {}
}

/* ================================================================
   §3 — CLASSE Voyage  (Classe de base = entité métier)
        Représente un voyage du catalogue.
        Correspond à la table SQL `offre`.
   ================================================================ */
class Voyage
{
    /* ── Propriétés (correspondent aux colonnes de la table `offre`) ── */
    protected int    $id;
    protected string $titre;
    protected string $categorie;
    protected string $lieu;
    protected string $description;
    protected float  $prixUnitaire;
    protected string $duree;
    protected float  $note;
    protected string $image;

    /* ── Constructeur ── */
    public function __construct(
        int    $id,
        string $titre,
        string $categorie,
        string $lieu,
        string $description,
        float  $prixUnitaire,
        string $duree,
        float  $note,
        string $image
    ) {
        $this->id           = $id;
        $this->titre        = $titre;
        $this->categorie    = $categorie;
        $this->lieu         = $lieu;
        $this->description  = $description;
        $this->prixUnitaire = $prixUnitaire;
        $this->duree        = $duree;
        $this->note         = $note;
        $this->image        = $image;
    }

    /* ── Getters ── */
    public function getId():           int    { return $this->id; }
    public function getTitre():        string { return $this->titre; }
    public function getCategorie():    string { return $this->categorie; }
    public function getLieu():         string { return $this->lieu; }
    public function getPrixUnitaire(): float  { return $this->prixUnitaire; }

    /* ── Méthode : retourne les données sous forme de tableau ── */
    public function toArray(): array
    {
        return [
            'id'           => $this->id,
            'titre'        => $this->titre,
            'categorie'    => $this->categorie,
            'lieu'         => $this->lieu,
            'description'  => $this->description,
            'prixUnitaire' => $this->prixUnitaire,
            'duree'        => $this->duree,
            'note'         => $this->note,
            'image'        => $this->image,
        ];
    }

    /* ── CRUD — SELECT ALL (accès PDO) ── */
    public static function tousLesVoyages(): array
    {
        $pdo  = Database::getConnexion();

        /* Requête préparée PDO — SELECT */
        $stmt = $pdo->prepare("
            SELECT id, titre, categorie, lieu, description,
                   prix_unitaire AS prixUnitaire, duree, note, image
            FROM offre
            WHERE est_actif = 1
            ORDER BY note DESC
        ");
        $stmt->execute();
        return $stmt->fetchAll();   /* Retourne tableau associatif */
    }

    /* ── CRUD — SELECT ONE (par id) ── */
    public static function trouverParId(int $id): ?array
    {
        $pdo  = Database::getConnexion();

        /* :id → paramètre lié (protection injection SQL) */
        $stmt = $pdo->prepare("
            SELECT id, titre, categorie, lieu, description,
                   prix_unitaire AS prixUnitaire, duree, note, image
            FROM offre
            WHERE id = :id AND est_actif = 1
        ");
        $stmt->execute([':id' => $id]);
        $result = $stmt->fetch();
        return $result ?: null;
    }
}

/* ================================================================
   §4 — CLASSE Reservation  (Hérite de Voyage)
        Représente une réservation d'un client.
        Correspond à la table SQL `reservation`.
   ================================================================ */
class Reservation extends Voyage
{
    /* ── Propriétés spécifiques à la réservation ── */
    private string $nomClient;
    private string $telephone;
    private int    $nbVoyageurs;
    private string $dateDepart;
    private float  $prixTotal;
    private ?string $codePromo;
    private string $statut;

    /* ── Constructeur (appelle le parent via parent::__construct) ── */
    public function __construct(
        Voyage $voyage,           /* Injection de la dépendance Voyage */
        string $nomClient,
        string $telephone,
        int    $nbVoyageurs,
        string $dateDepart,
        ?string $codePromo = null
    ) {
        /* Appel du constructeur parent */
        parent::__construct(
            $voyage->getId(),
            $voyage->getTitre(),
            $voyage->getCategorie(),
            $voyage->getLieu(),
            '',
            $voyage->getPrixUnitaire(),
            '',
            0,
            ''
        );

        $this->nomClient   = htmlspecialchars(trim($nomClient));
        $this->telephone   = htmlspecialchars(trim($telephone));
        $this->nbVoyageurs = max(1, $nbVoyageurs);
        $this->dateDepart  = $dateDepart;
        $this->codePromo   = $codePromo ? strtoupper(trim($codePromo)) : null;
        $this->statut      = 'en_attente';

        /* Calcul du prix total */
        $this->prixTotal   = $this->prixUnitaire * $this->nbVoyageurs;
    }

    /* ── Méthode : valider les données ── */
    public function valider(): array
    {
        $erreurs = [];

        if (strlen($this->nomClient) < 4) {
            $erreurs[] = "Nom trop court (minimum 4 caractères).";
        }

        /* Regex téléphone tunisien (8 chiffres, commence par 2,3,4,5,7,9) */
        if (!preg_match('/^[2345789]\d{7}$/', $this->telephone)) {
            $erreurs[] = "Numéro de téléphone tunisien invalide.";
        }

        if (empty($this->dateDepart) || strtotime($this->dateDepart) < strtotime('today')) {
            $erreurs[] = "Date de départ invalide ou passée.";
        }

        return $erreurs;
    }

    /* ── Appliquer un code promo ── */
    public function appliquerPromo(float $taux): void
    {
        if ($taux > 0 && $taux < 1) {
            $this->prixTotal = round($this->prixTotal * (1 - $taux), 3);
        }
    }

    /* ── CRUD — INSERT (enregistrement en BD via PDO) ── */
    public function enregistrer(): int
    {
        $pdo = Database::getConnexion();

        /* Requête préparée PDO — INSERT avec paramètres nommés */
        $stmt = $pdo->prepare("
            INSERT INTO reservation
                (nom_client, telephone, id_offre, nb_voyageurs,
                 date_depart, prix_total, code_promo, statut, cree_le)
            VALUES
                (:nom, :tel, :idOffre, :nbVoyageurs,
                 :date, :prix, :promo, :statut, NOW())
        ");

        $stmt->execute([
            ':nom'        => $this->nomClient,
            ':tel'        => $this->telephone,
            ':idOffre'    => $this->id,
            ':nbVoyageurs'=> $this->nbVoyageurs,
            ':date'       => $this->dateDepart,
            ':prix'       => $this->prixTotal,
            ':promo'      => $this->codePromo,
            ':statut'     => $this->statut,
        ]);

        /* Retourne l'id auto-incrémenté de la ligne insérée */
        return (int) $pdo->lastInsertId();
    }

    /* ── CRUD — SELECT toutes les réservations ── */
    public static function toutesLesReservations(): array
    {
        $pdo  = Database::getConnexion();

        $stmt = $pdo->prepare("
            SELECT r.id, r.nom_client, r.telephone, o.titre AS destination,
                   r.nb_voyageurs, r.date_depart, r.prix_total,
                   r.code_promo, r.statut, r.cree_le
            FROM reservation r
            INNER JOIN offre o ON r.id_offre = o.id
            ORDER BY r.cree_le DESC
        ");
        $stmt->execute();
        return $stmt->fetchAll();
    }

    /* ── CRUD — UPDATE : changer le statut d'une réservation ── */
    public static function changerStatut(int $id, string $statut): bool
    {
        $statutsValides = ['en_attente', 'validee', 'annulee', 'payee'];
        if (!in_array($statut, $statutsValides)) return false;

        $pdo  = Database::getConnexion();

        $stmt = $pdo->prepare("
            UPDATE reservation
            SET statut = :statut
            WHERE id   = :id
        ");
        $stmt->execute([':statut' => $statut, ':id' => $id]);
        return $stmt->rowCount() > 0;
    }

    /* ── CRUD — DELETE ── */
    public static function supprimer(int $id): bool
    {
        $pdo  = Database::getConnexion();

        $stmt = $pdo->prepare("DELETE FROM reservation WHERE id = :id");
        $stmt->execute([':id' => $id]);
        return $stmt->rowCount() > 0;
    }
}

/* ================================================================
   §5 — API REST  (Point d'entrée HTTP)
        Reçoit les requêtes JSON depuis script.js (fetch)
        Retourne du JSON → lu par JavaScript
   ================================================================ */

/* En-têtes HTTP : on déclare que la réponse est du JSON */
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

/* Méthode HTTP de la requête */
$methode = $_SERVER['REQUEST_METHOD'] ?? 'GET';

/* Récupération du corps JSON (envoyé par fetch) */
$corps   = file_get_contents("php://input");
$donnees = json_decode($corps, true) ?? [];

/* ── Routage simple selon la méthode HTTP ── */
try {

    /* ════ GET → liste de toutes les offres ════ */
    if ($methode === 'GET') {
        $voyagesListe = Voyage::tousLesVoyages();
        echo json_encode([
            'success' => true,
            'data'    => $voyagesListe,
            'total'   => count($voyagesListe)
        ]);
        exit;
    }

    /* ════ POST → créer une nouvelle réservation ════ */
    if ($methode === 'POST') {

        /* Récupération des données envoyées par script.js */
        $idOffre    = (int)   ($donnees['idOffre']    ?? 0);
        $nom        = (string)($donnees['nom']         ?? '');
        $telephone  = (string)($donnees['telephone']   ?? '');
        $voyageurs  = (int)   ($donnees['voyageurs']   ?? 1);
        $date       = (string)($donnees['date']        ?? '');
        $codePromo  = (string)($donnees['codePromo']   ?? '');

        /* 1. Retrouver l'offre en BD */
        $offreData = Voyage::trouverParId($idOffre);
        if (!$offreData) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Offre introuvable.']);
            exit;
        }

        /* 2. Créer l'objet Voyage à partir des données BD */
        $voyage = new Voyage(
            $offreData['id'],
            $offreData['titre'],
            $offreData['categorie'],
            $offreData['lieu'],
            $offreData['description'],
            (float) $offreData['prixUnitaire'],
            $offreData['duree'],
            (float) $offreData['note'],
            $offreData['image']
        );

        /* 3. Créer l'objet Reservation (hérite de Voyage) */
        $reservation = new Reservation($voyage, $nom, $telephone, $voyageurs, $date, $codePromo);

        /* 4. Valider les données */
        $erreurs = $reservation->valider();
        if (!empty($erreurs)) {
            http_response_code(422);
            echo json_encode(['success' => false, 'errors' => $erreurs]);
            exit;
        }

        /* 5. Appliquer le code promo (vérification côté serveur) */
        $taux = match (strtoupper($codePromo)) {
            'ETE25'    => 0.20,
            'SAFARI50' => 0.15,
            'OMRA10'   => 0.10,
            default    => 0.0
        };
        if ($taux > 0) $reservation->appliquerPromo($taux);

        /* 6. INSERT en base de données (PDO) */
        $idInsere = $reservation->enregistrer();

        /* 7. Répondre en JSON à script.js */
        http_response_code(201);
        echo json_encode([
            'success' => true,
            'id'      => $idInsere,
            'message' => 'Réservation enregistrée avec succès.'
        ]);
        exit;
    }

    /* ════ PUT → changer le statut d'une réservation ════ */
    if ($methode === 'PUT') {
        $id     = (int)   ($donnees['id']     ?? 0);
        $statut = (string)($donnees['statut'] ?? '');

        $ok = Reservation::changerStatut($id, $statut);
        echo json_encode([
            'success' => $ok,
            'message' => $ok ? 'Statut mis à jour.' : 'Mise à jour échouée.'
        ]);
        exit;
    }

    /* ════ DELETE → supprimer une réservation ════ */
    if ($methode === 'DELETE') {
        $id = (int)($donnees['id'] ?? $_GET['id'] ?? 0);
        $ok = Reservation::supprimer($id);
        echo json_encode([
            'success' => $ok,
            'message' => $ok ? 'Réservation supprimée.' : 'Suppression échouée.'
        ]);
        exit;
    }

    /* Méthode non supportée */
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode HTTP non supportée.']);

} catch (PDOException $e) {
    /* Erreur base de données → ne jamais exposer le détail en production */
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erreur base de données.',
        'debug'   => $e->getMessage()  /* Supprimer en production ! */
    ]);
}