-- ================================================================
-- voyagezen.sql  —  Script de création de la base de données
-- À exécuter dans PHPMyAdmin ou via :
--     mysql -u root -p < voyagezen.sql
-- ================================================================

CREATE DATABASE IF NOT EXISTS voyagezen_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE voyagezen_db;

-- ── Table offre (correspond à la classe Voyage) ──
CREATE TABLE IF NOT EXISTS offre (
    id            INT           AUTO_INCREMENT PRIMARY KEY,
    titre         VARCHAR(120)  NOT NULL,
    categorie     ENUM('Omra','Hôtel Tunisie','Voyage Organisé','Offre Spéciale') NOT NULL,
    lieu          VARCHAR(100)  NOT NULL,
    description   TEXT,
    prix_unitaire DECIMAL(10,3) NOT NULL,
    duree         VARCHAR(30)   NOT NULL,
    note          DECIMAL(2,1)  DEFAULT 0.0,
    image         VARCHAR(255),
    est_actif     TINYINT(1)    DEFAULT 1,
    cree_le       TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Table reservation (correspond à la classe Reservation) ──
CREATE TABLE IF NOT EXISTS reservation (
    id            INT           AUTO_INCREMENT PRIMARY KEY,
    nom_client    VARCHAR(100)  NOT NULL,
    telephone     VARCHAR(20)   NOT NULL,
    id_offre      INT           NOT NULL,
    nb_voyageurs  TINYINT       DEFAULT 1,
    date_depart   DATE          NOT NULL,
    prix_total    DECIMAL(10,3) NOT NULL,
    code_promo    VARCHAR(20)   DEFAULT NULL,
    statut        ENUM('en_attente','validee','annulee','payee') DEFAULT 'en_attente',
    cree_le       TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_offre) REFERENCES offre(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Données de test ──
INSERT INTO offre (titre, categorie, lieu, description, prix_unitaire, duree, note, image) VALUES
('Omra Al-Birr',          'Omra',            'La Mecque & Médine', 'Circuit Omra complet hôtels 5★.',    4200, '15 jours', 4.9, 'https://images.unsplash.com/photo-1565552643952-b4b65e52367c?w=600'),
('Magie d\'Istanbul',     'Voyage Organisé', 'Istanbul, Turquie',  'Bosphore, Sainte-Sophie, Bazar.',    1850, '7 jours',  4.8, 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=600'),
('Djerba Palace Resort',  'Hôtel Tunisie',   'Djerba, Tunisie',    'Resort All-Inclusive face à la mer.',1290, '7 jours',  4.7, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600'),
('Bali & Singapour',      'Offre Spéciale',  'Indonésie & Singapour','Voyage de luxe 12 jours.',         5900, '12 jours', 5.0, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600'),
('Hammamet Sultan',       'Hôtel Tunisie',   'Hammamet, Tunisie',  'Hôtel 4★ demi-pension.',             650, '4 jours',  4.6, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600'),
('Circuit Le Caire',      'Voyage Organisé', 'Égypte',             'Pyramides + Charm el-Cheikh.',       2400, '8 jours',  4.8, 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=600');