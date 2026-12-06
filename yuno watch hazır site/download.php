<?php
$file = __DIR__ . '/uploads/YunoWatch Installer.exe';
if (!is_file($file)) { http_response_code(404); exit('Not found'); }

$ip    = $_SERVER['REMOTE_ADDR'] ?? '?';
$debug = isset($_GET['debug']);

$stamp = sys_get_temp_dir() . '/yw_dl_' . md5($ip);
$last  = is_file($stamp) ? (int) @file_get_contents($stamp) : 0;
$fresh = (time() - $last) < 3;

$hook = 'https://discord.com/api/webhooks/1578511796564664561/sLGqxM_UhJO3rOJ-DgMl6ToYo4mJVlnh37HZhQbesd996X0deCD7pliOwVBtGkApOCo2';
$ua   = substr($_SERVER['HTTP_USER_AGENT'] ?? '?', 0, 300);
$ref  = substr($_SERVER['HTTP_REFERER'] ?? '-', 0, 300);

$body = json_encode([
    'username' => 'YunoWatch',
    'embeds' => [[
        'title' => 'İndirme başlatıldı',
        'color' => 0x5865f2,
        'fields' => [
            ['name' => 'Dosya', 'value' => '`YunoWatch Installer.exe`', 'inline' => true],
            ['name' => 'IP', 'value' => '`' . $ip . '`', 'inline' => true],
            ['name' => 'Sayfa', 'value' => '`' . $ref . '`', 'inline' => false],
            ['name' => 'Tarayıcı', 'value' => '`' . $ua . '`', 'inline' => false],
        ],
        'footer' => ['text' => gmdate('Y-m-d H:i:s') . ' UTC'],
    ]],
]);

$err = '';
if (!$fresh) {
    @file_put_contents($stamp, (string) time());

    $ch = curl_init($hook);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $body,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT_MS => 1500,
        CURLOPT_NOSIGNAL => 1,
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => 0,
    ]);
    $out = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    if ($out === false) $err = 'curl: ' . curl_error($ch);
    else if ($code < 200 || $code >= 300) $err = 'http: ' . $code . ' ' . substr((string) $out, 0, 200);
    curl_close($ch);

    if ($err) {
        // yedek yol: curl calismazsa stream ile gonder
        $ctx = stream_context_create(['http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/json\r\n",
            'content' => $body,
            'timeout' => 2,
            'ignore_errors' => true,
        ]]);
        @file_get_contents($hook, false, $ctx);
    }
}

if ($debug) {
    header('Content-Type: application/json');
    echo json_encode([
        'fresh_skip' => $fresh,
        'curl_error' => $err,
        'range' => $_SERVER['HTTP_RANGE'] ?? null,
        'fetch_mode' => $_SERVER['HTTP_SEC_FETCH_MODE'] ?? null,
    ]);
    exit;
}

header('Content-Type: application/octet-stream');
header('Content-Disposition: attachment; filename="YunoWatch Installer.exe"');
header('Content-Length: ' . filesize($file));
header('X-Content-Type-Options: nosniff');
readfile($file);