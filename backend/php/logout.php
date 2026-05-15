<?php
require_once 'config.php';

session_destroy();
header('Location: ../../frontend/index.html');
exit();
?>