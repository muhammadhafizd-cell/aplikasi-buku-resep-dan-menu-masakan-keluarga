-- Basis data Buku Resep dan Menu Masakan Keluarga (PRO-10)
-- Cara pakai: impor file ini lewat phpMyAdmin atau jalankan: mysql -u root < database.sql
CREATE DATABASE IF NOT EXISTS buku_resep CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE buku_resep;

DROP TABLE IF EXISTS langkah_resep;
DROP TABLE IF EXISTS bahan_resep;
DROP TABLE IF EXISTS resep;
DROP TABLE IF EXISTS kategori_resep;

CREATE TABLE kategori_resep (
  id_kategori   INT AUTO_INCREMENT PRIMARY KEY,
  nama_kategori VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE resep (
  id_resep    INT AUTO_INCREMENT PRIMARY KEY,
  id_kategori INT NOT NULL,
  nama_resep  VARCHAR(150) NOT NULL,
  porsi       INT NOT NULL CHECK (porsi > 0),
  waktu_menit INT NOT NULL CHECK (waktu_menit > 0),
  deskripsi   TEXT,
  favorit     BOOLEAN NOT NULL DEFAULT 0,
  CONSTRAINT fk_resep_kategori FOREIGN KEY (id_kategori) REFERENCES kategori_resep (id_kategori)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE bahan_resep (
  id_bahan   INT AUTO_INCREMENT PRIMARY KEY,
  id_resep   INT NOT NULL,
  nama_bahan VARCHAR(100) NOT NULL,
  jumlah     DECIMAL(8,2) NOT NULL CHECK (jumlah > 0),
  satuan     VARCHAR(20) NOT NULL,
  CONSTRAINT fk_bahan_resep FOREIGN KEY (id_resep) REFERENCES resep (id_resep) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE langkah_resep (
  id_langkah INT AUTO_INCREMENT PRIMARY KEY,
  id_resep   INT NOT NULL,
  nomor_urut INT NOT NULL,
  instruksi  TEXT NOT NULL,
  UNIQUE KEY uq_langkah_urut (id_resep, nomor_urut),
  CONSTRAINT fk_langkah_resep FOREIGN KEY (id_resep) REFERENCES resep (id_resep) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Data uji
INSERT INTO kategori_resep (nama_kategori) VALUES ('Sarapan'),('Makan siang'),('Makan malam'),('Camilan'),('Minuman');

INSERT INTO resep (id_kategori, nama_resep, porsi, waktu_menit, deskripsi, favorit) VALUES
(1,'Nasi Goreng Sederhana',2,20,'Nasi goreng dengan bumbu sederhana untuk sarapan.',1),
(1,'Telur Dadar',1,10,'Telur dadar tipis dengan irisan bawang.',0),
(2,'Sayur Sop',4,35,'Sop sayur hangat untuk makan siang keluarga.',1),
(3,'Ayam Goreng',4,45,'Ayam goreng bumbu kunyit.',0),
(4,'Pisang Goreng',3,25,'Camilan sore yang renyah.',1),
(5,'Es Teh Lemon',2,5,'Teh dingin segar.',0);

INSERT INTO bahan_resep (id_resep, nama_bahan, jumlah, satuan) VALUES
(1,'Nasi putih',2,'piring'),(1,'Telur',1,'butir'),(1,'Bawang putih',2,'siung'),(1,'Kecap manis',1,'sdm'),
(2,'Telur',2,'butir'),(2,'Daun bawang',1,'batang'),(2,'Garam',0.5,'sdt'),
(3,'Wortel',2,'buah'),(3,'Kentang',2,'buah'),(3,'Kol',200,'gram'),(3,'Air',1,'liter'),
(4,'Ayam',500,'gram'),(4,'Kunyit bubuk',1,'sdt'),(4,'Bawang putih',3,'siung'),(4,'Minyak goreng',300,'ml'),
(5,'Pisang',4,'buah'),(5,'Tepung terigu',100,'gram'),(5,'Gula pasir',2,'sdm'),
(6,'Teh celup',2,'kantong'),(6,'Lemon',1,'buah'),(6,'Gula pasir',2,'sdm'),(6,'Es batu',8,'buah');

INSERT INTO langkah_resep (id_resep, nomor_urut, instruksi) VALUES
(1,1,'Tumis bawang putih hingga harum.'),(1,2,'Masukkan telur dan orak-arik.'),(1,3,'Masukkan nasi dan kecap, aduk rata lalu sajikan.'),
(2,1,'Kocok telur bersama daun bawang dan garam.'),(2,2,'Goreng di wajan panas hingga matang.'),
(3,1,'Rebus air hingga mendidih.'),(3,2,'Masukkan wortel dan kentang, masak 15 menit.'),(3,3,'Tambahkan kol dan bumbu, masak 5 menit lagi.'),
(4,1,'Lumuri ayam dengan bumbu halus, diamkan 15 menit.'),(4,2,'Goreng hingga kuning kecokelatan dan matang.'),
(5,1,'Campur tepung, gula, dan air menjadi adonan.'),(5,2,'Celup pisang ke adonan lalu goreng hingga keemasan.'),
(6,1,'Seduh teh dengan air panas, tambahkan gula.'),(6,2,'Tuang ke gelas berisi es, peras lemon.');
