<?php
// Pengaturan koneksi basis data. Sesuaikan dengan MySQL di komputermu (XAMPP/Laragon: user root, password kosong).
const DB_HOST = '127.0.0.1';
const DB_NAME = 'buku_resep';
const DB_USER = 'root';
const DB_PASS = '';

function koneksi(): PDO {
    return new PDO('mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}
