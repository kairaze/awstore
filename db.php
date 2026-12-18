<?php
$server = "127.0.0.1";
$username = "root";
$password = "";
$db = "db_topup";

mysqli_report(MYSQLI_REPORT_OFF);
$conn = @new mysqli($server, $username, $password, $db);

if ($conn && !$conn->connect_error) {
    @$conn->query("SET time_zone = '+07:00'");
}
?>