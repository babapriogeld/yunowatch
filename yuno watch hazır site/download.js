export const INSTALLER = '/download.php';
export const INSTALLER_PROBE = '/uploads/YunoWatch%20Installer.exe';
export const GOFILE_FALLBACK = 'https://gofile.io/d/6jiSyX6F';

export function roomCode(value) {
  const code = value.trim();
  return /^[a-zA-Z0-9]{5}$/.test(code) ? code.toUpperCase() : null;
}

export const desktopLinks = Object.freeze({
  create: () => 'animezone://create',
  join: (code) => 'animezone://join/' + code,
  watch: (id) => 'animezone://watch/' + id,
});

export async function findInstaller(signal) {
  if (!['http:', 'https:'].includes(location.protocol)) return false;
  try {
    const response = await fetch(INSTALLER_PROBE, {
      headers: { Range: 'bytes=0-1' },
      redirect: 'error',
      cache: 'no-store',
      signal,
    });
    if (!response.ok || !response.body) return false;
    const reader = response.body.getReader();
    const signature = [];
    try {
      while (signature.length < 2) {
        const { value, done } = await reader.read();
        if (done) break;
        signature.push(...value.subarray(0, 2 - signature.length));
      }
    } finally {
      reader.cancel().catch(() => {});
    }
    return signature[0] === 0x4d && signature[1] === 0x5a;
  } catch {
    return false;
  }
}
