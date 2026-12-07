<?php
 
class Conexion {
 
    private $servidor = "localhost";
    private $puerto   = "3307";

    private $usuario = "root";


    private $password = "";

    private $baseDatos = "usuarios";
 
    public function conectar() {
 
        $conexion = new mysqli(

            $this->servidor,

            $this->usuario,

            $this->password,

            $this->baseDatos,
            
            $this->puerto


        );
 
        if ($conexion->connect_error) {

            die("Error de conexión");

        }
 
        $conexion->set_charset("utf8mb4");
 
        return $conexion;

    }

}