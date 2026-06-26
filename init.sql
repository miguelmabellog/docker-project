CREATE DATABASE IF NOT EXISTS tienda_db;
USE tienda_db;

CREATE TABLE IF NOT EXISTS clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    codigo_postal CHAR(5),
    credito_disponible DECIMAL(10,2),
    fecha_registro DATE NOT NULL,
    esta_activo BOOLEAN DEFAULT TRUE,
    perfil_biografia TEXT
);
