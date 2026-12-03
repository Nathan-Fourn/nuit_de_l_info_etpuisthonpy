-- Et puis thonpy : schéma de la base (MariaDB)
SET NAMES utf8mb4;

DROP TABLE IF EXISTS quiz_questions;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS doors;
DROP TABLE IF EXISTS rooms;

-- Salles du musée
CREATE TABLE rooms (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    slug           VARCHAR(50)  NOT NULL UNIQUE,
    name_fr        VARCHAR(100) NOT NULL,
    name_en        VARCHAR(100) NOT NULL,
    description_fr TEXT,
    description_en TEXT,
    svg            VARCHAR(255) NOT NULL,
    sort_order     INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Portes entre les salles (coordonnées dans le repère SVG 1200x700)
CREATE TABLE doors (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    room_slug VARCHAR(50)  NOT NULL,
    target    VARCHAR(50)  NOT NULL,
    label_fr  VARCHAR(100) NOT NULL,
    label_en  VARCHAR(100) NOT NULL,
    x         INT NOT NULL,
    y         INT NOT NULL,
    FOREIGN KEY (room_slug) REFERENCES rooms(slug) ON DELETE CASCADE,
    FOREIGN KEY (target)    REFERENCES rooms(slug) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Objets exposés
CREATE TABLE items (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    room_slug   VARCHAR(50)  NOT NULL,
    year        SMALLINT     NOT NULL CHECK (year BETWEEN 2006 AND 2046),
    title_fr    VARCHAR(150) NOT NULL,
    title_en    VARCHAR(150) NOT NULL,
    category_fr VARCHAR(100),
    category_en VARCHAR(100),
    inventor    VARCHAR(150),
    summary_fr  TEXT,
    summary_en  TEXT,
    humor_fr    TEXT,
    humor_en    TEXT,
    x           INT NOT NULL,
    y           INT NOT NULL,
    FOREIGN KEY (room_slug) REFERENCES rooms(slug) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Produits Decathlon (data = détails spécifiques au type, en JSON)
CREATE TABLE products (
    id      INT AUTO_INCREMENT PRIMARY KEY,
    slug    VARCHAR(100) NOT NULL UNIQUE,
    type    VARCHAR(50)  NOT NULL,
    name_fr VARCHAR(150) NOT NULL,
    name_en VARCHAR(150) NOT NULL,
    data    JSON NOT NULL CHECK (JSON_VALID(data))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Quiz bilingue
CREATE TABLE quiz_questions (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    question_fr  TEXT NOT NULL,
    question_en  TEXT NOT NULL,
    choices_fr   JSON NOT NULL CHECK (JSON_VALID(choices_fr)),
    choices_en   JSON NOT NULL CHECK (JSON_VALID(choices_en)),
    answer_index TINYINT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;