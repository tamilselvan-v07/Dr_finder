<?php
$host = "localhost";
$username = "root";
$password = "";
$database = "medpulse_tn";

$db_connected = false;
$conn = null;

try {
    @mysqli_report(MYSQLI_REPORT_OFF);
    $conn = @new mysqli($host, $username, $password, $database);
    if ($conn && !$conn->connect_error) {
        $conn->set_charset("utf8mb4");
        $db_connected = true;
    } else {
        $db_connected = false;
    }
} catch (Throwable $e) {
    $db_connected = false;
}
?>
