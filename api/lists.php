<?php
define('DB_ACCESS', true);
require_once 'db.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

try {
    switch ($method) {
        case 'GET':
            $stmt = $pdo->query("SELECT id, name, has_sublists FROM lists WHERE parent_id IS NULL ORDER BY name");
            $mainLists = $stmt->fetchAll();

            foreach ($mainLists as &$list) {
                $subStmt = $pdo->prepare("SELECT id, name FROM lists WHERE parent_id = ? ORDER BY name");
                $subStmt->execute([$list['id']]);
                $list['sublists'] = $subStmt->fetchAll();
            }

            echo json_encode($mainLists);
            break;

        case 'POST':
            if (!isset($input['name']) || trim($input['name']) === '') {
                http_response_code(400);
                echo json_encode(['error' => 'Nombre requerido']);
                exit();
            }

            $name = trim($input['name']);
            $has_sublists = isset($input['has_sublists']) ? (int)$input['has_sublists'] : 0;
            $parent_id = isset($input['parent_id']) ? $input['parent_id'] : null;

            if ($parent_id !== null) $has_sublists = 0;

            $id = 'list-' . time() . '-' . rand(100, 999);
            $stmt = $pdo->prepare("INSERT INTO lists (id, name, has_sublists, parent_id) VALUES (?, ?, ?, ?)");
            $stmt->execute([$id, $name, $has_sublists, $parent_id]);

            echo json_encode([
                'id' => $id,
                'name' => $name,
                'has_sublists' => $has_sublists,
                'parent_id' => $parent_id
            ]);
            break;

        case 'PUT':
            if (!isset($input['id']) || !isset($input['name'])) {
                http_response_code(400);
                echo json_encode(['error' => 'ID y nombre requeridos']);
                exit();
            }
            $stmt = $pdo->prepare("UPDATE lists SET name = ? WHERE id = ?");
            $stmt->execute([trim($input['name']), $input['id']]);
            echo json_encode(['success' => true]);
            break;

        case 'DELETE':
            if (!isset($_GET['id'])) {
                http_response_code(400);
                echo json_encode(['error' => 'ID requerido']);
                exit();
            }
            $stmt = $pdo->prepare("DELETE FROM lists WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            echo json_encode(['success' => true]);
            break;

        default:
            http_response_code(405);
            echo json_encode(['error' => 'Método no permitido']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>

