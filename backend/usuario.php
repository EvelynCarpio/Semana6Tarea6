<?php

require_once 'conexion.php';

class Usuario{
    private $db;

    public function __construct(){
        $conexionObj = new Conexion();
        $this->db = $conexionObj->conectar();
    }

    public function verificarCredenciales($usuarioInput, $contrasenaInput){
        $sql = "SELECT id, usuario, contrasena FROM usuarios WHERE usuario = ? LIMIT 1";
        $stmt = $this->db->prepare($sql);
        $stmt->bind_param("s", $usuarioInput);
        $stmt->execute();

        $resultado = $stmt->get_result();
        $fila = $resultado->fetch_assoc();
        $stmt->close();

        if ($fila && password_verify($contrasenaInput, $fila['contrasena'])){
            return $fila;
        }
        return false;

    }

    public function registrar($usuarioInput, $contrasenaInput) {
        $hash = password_hash($contrasenaInput, PASSWORD_DEFAULT);
        $sql = "INSERT INTO usuarios (usuario, contrasena) VALUES (?, ?)";
        $stmt = $this->db->prepare($sql);
        $stmt->bind_param("ss", $usuarioInput, $hash);
        
        $ok = $stmt->execute();
        $stmt->close();
        return $ok;
    }

}