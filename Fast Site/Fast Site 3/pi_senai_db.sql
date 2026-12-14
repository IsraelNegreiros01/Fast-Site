CREATE DATABASE IF NOT EXISTS pi_senai_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pi_senai_db;

CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    username VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS cadastros (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    endereco VARCHAR(255) NOT NULL,
    cep VARCHAR(15) NOT NULL,
    numero VARCHAR(20) NOT NULL,
    telefone VARCHAR(25) NOT NULL,
    observacao TEXT NOT NULL,
    data_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ativo TINYINT(1) NOT NULL DEFAULT 1
);

INSERT IGNORE INTO usuarios (nome, username, senha)
VALUES ('Administrador Sistema', 'admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy');