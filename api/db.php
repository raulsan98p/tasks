
<?php
// Evitar acceso directo desde navegador
defined('DB_ACCESS') or die('Acceso directo no permitido.');


// Configuración de conexión a la base de datos
$host = 'localhost';          // Servidor local
$dbname = 'tasks_db';         // Nombre de la base de datos
$username = 'root';           // Usuario por defecto en XAMPP
$password = '';               // Contraseña vacía por defecto en XAMPP

try {
    // Crear conexión PDO con configuraciones seguras
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,      // Lanza excepciones en errores
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, // Devuelve arrays asociativos
        PDO::ATTR_EMULATE_PREPARES => false,              // Usa prepared statements reales
    ]);
} catch (PDOException $e) {
    // Si hay error, devuelve JSON con mensaje y código 500
    http_response_code(500);
    echo json_encode(['error' => 'Error de conexión a la base de datos: ' . $e->getMessage()]);
    exit();
}
?>