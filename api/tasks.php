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
            if (!isset($_GET['list_id'])) {
                http_response_code(400);
                echo json_encode(['error' => 'list_id requerido']);
                exit();
            }
            // 👇 AHORA INCLUYE 'type'
            $stmt = $pdo->prepare("SELECT id, text, completed, priority, start_date, due_date, type FROM tasks WHERE list_id = ? ORDER BY created_at DESC");
            $stmt->execute([$_GET['list_id']]);
            echo json_encode($stmt->fetchAll());
            break;

        case 'POST':
            if (!isset($input['list_id']) || !isset($input['text'])) {
                http_response_code(400);
                echo json_encode(['error' => 'list_id y texto requeridos']);
                exit();
            }

            $completed = isset($input['completed']) && $input['completed'] ? 1 : 0;
            $priority = isset($input['priority']) && in_array((int)$input['priority'], [1,2,3]) ? (int)$input['priority'] : 1;
            $start_date = isset($input['start_date']) ? $input['start_date'] : null;
            $due_date = isset($input['due_date']) ? $input['due_date'] : null;

            // 👇 DETERMINAR TIPO AUTOMÁTICAMENTE SI NO SE ENVÍA
            $type = 'item'; // por defecto
            if (isset($input['type']) && in_array($input['type'], ['task', 'item'])) {
                $type = $input['type'];
            } elseif ($start_date || $due_date) {
                $type = 'task'; // si hay fechas, es tarea
            }

            $stmt = $pdo->prepare("INSERT INTO tasks (list_id, text, completed, priority, start_date, due_date, type) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $input['list_id'],
                trim($input['text']),
                $completed,
                $priority,
                $start_date,
                $due_date,
                $type
            ]);

            echo json_encode([
                'id' => $pdo->lastInsertId(),
                'text' => $input['text'],
                'completed' => $completed,
                'priority' => $priority,
                'start_date' => $start_date,
                'due_date' => $due_date,
                'type' => $type
            ]);
            break;

        case 'PUT':
            if (!isset($input['id'])) {
                http_response_code(400);
                echo json_encode(['error' => 'ID requerido']);
                exit();
            }

            $updates = [];
            $params = [];

            if (isset($input['completed'])) {
                $updates[] = "completed = ?";
                $params[] = (int)$input['completed'];
            }
            if (isset($input['text'])) {
                $updates[] = "text = ?";
                $params[] = trim($input['text']);
            }
            if (isset($input['priority']) && in_array((int)$input['priority'], [1,2,3])) {
                $updates[] = "priority = ?";
                $params[] = (int)$input['priority'];
            }
            if (isset($input['start_date'])) {
                $updates[] = "start_date = ?";
                $params[] = $input['start_date'] ?: null;
            }
            if (isset($input['due_date'])) {
                $updates[] = "due_date = ?";
                $params[] = $input['due_date'] ?: null;
            }
            // 👇 NUEVO: soporte para type
            if (isset($input['type']) && in_array($input['type'], ['task', 'item'])) {
                $updates[] = "type = ?";
                $params[] = $input['type'];
            }

            if (empty($updates)) {
                http_response_code(400);
                echo json_encode(['error' => 'No se proporcionaron datos para actualizar']);
                exit();
            }

            $sql = "UPDATE tasks SET " . implode(', ', $updates) . " WHERE id = ?";
            $params[] = $input['id'];
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);

            echo json_encode(['success' => true]);
            break;

        case 'DELETE':
            if (!isset($_GET['id'])) {
                http_response_code(400);
                echo json_encode(['error' => 'ID requerido']);
                exit();
            }
            $stmt = $pdo->prepare("DELETE FROM tasks WHERE id = ?");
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