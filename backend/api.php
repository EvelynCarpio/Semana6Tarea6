<?php
header("Access-Control-Allow-Origin: http://localhost:4200");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, X-XSRF-TOKEN");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit();

session_name('SESION_SEGURA');
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'path' => '/']);
session_start();

$_SESSION['csrf_token'] ??= bin2hex(random_bytes(32));

function enviarCSRF() {
    setcookie('XSRF-TOKEN', $_SESSION['csrf_token'], [
        'expires' => time() + 1200,
        'path' => '/',
        'httponly' => false,
        'samesite' => 'Lax'
    ]);
}

function responder($codigo, $datos) {
    http_response_code($codigo);
    echo json_encode($datos);
    exit();
}

require_once 'usuario.php';
$usuarioModel = new Usuario();
$op = $_GET['op'] ?? '';
$datos = json_decode(file_get_contents("php://input"), true);

switch ($op) {
    case 'csrf':
        enviarCSRF();
        responder(200, ["mensaje" => "CSRF listo"]);

    case 'login':
        $username = trim($datos['username'] ?? '');
        $password = $datos['password'] ?? '';

        if (!$username || !$password) {
            responder(400, ["mensaje" => "Usuario y contraseña obligatorios"]);
        }

        $user = $usuarioModel->verificarCredenciales($username, $password);
        if (!$user) {
            responder(401, ["mensaje" => "Usuario o contraseña incorrectos"]);
        }

        session_regenerate_id(true);
        $_SESSION['autenticado'] = true;
        $_SESSION['username'] = $user['usuario'];
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        enviarCSRF();
        responder(200, ["mensaje" => "Bienvenido", "username" => $user['usuario']]);

    case 'validar':
        if (!empty($_SESSION['autenticado'])) {
            responder(200, ["autenticado" => true, "username" => $_SESSION['username']]);
        }
        responder(401, ["autenticado" => false, "mensaje" => "Sesión no válida"]);

    case 'registrar':
        $username = trim($datos['username'] ?? '');
        $password = $datos['password'] ?? '';

        if ($username === '' || strlen($password) < 4) {
            responder(400, ["mensaje" => "Usuario obligatorio, contraseña de 4 digitos"]);
        }

        if ($usuarioModel->registrar($username, $password)) {
            responder(201, ["mensaje" => "Usuario registrado"]);
        } else {
            responder(409, ["mensaje" => "El usuario ya existe"]);
        }
        break;

    case 'logout':
        $token = $_SERVER['HTTP_X_XSRF_TOKEN'] ?? '';
        if (!hash_equals($_SESSION['csrf_token'], $token)) {
            responder(403, ["mensaje" => "Token CSRF inválido"]);
        }

        session_destroy();
        setcookie(session_name(), '', time() - 3600, '/');
        setcookie('XSRF-TOKEN', '', time() - 3600, '/');
        responder(200, ["mensaje" => "Sesión cerrada"]);

    default:
        responder(400, ["mensaje" => "Operación no válida"]);
}
