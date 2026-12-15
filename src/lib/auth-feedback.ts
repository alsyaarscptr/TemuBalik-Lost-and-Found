export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

const authMessages: Record<string, string> = {
  invalid_credentials: 'Email atau kata sandi belum cocok. Pulihkan akses akun melalui “Lupa kata sandi?”.',
  email_not_confirmed: 'Email belum dikonfirmasi. Buka tautan konfirmasi di email sebelum masuk.',
  user_already_exists: 'Email ini sudah terdaftar. Masuk atau gunakan pemulihan kata sandi.',
  email_address_invalid: 'Masukkan alamat email yang valid.',
  signup_disabled: 'Pendaftaran akun sedang tidak tersedia. Silakan coba lagi nanti.',
  weak_password: 'Kata sandi belum memenuhi persyaratan. Gunakan kata sandi yang lebih kuat.',
  over_email_send_rate_limit: 'Terlalu banyak email diminta. Tunggu beberapa saat sebelum mencoba lagi.',
  over_request_rate_limit: 'Terlalu banyak percobaan. Tunggu beberapa saat sebelum mencoba lagi.',
};

export function getAuthErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string') {
    const message = authMessages[error.code];
    if (message) return message;
  }

  if (error instanceof Error) {
    if (error.message === 'Invalid login credentials') return authMessages.invalid_credentials;
    if (/fetch|network|connection|timeout/i.test(error.message)) {
      return 'Koneksi terputus. Periksa internetmu, lalu coba lagi.';
    }
  }

  return fallback;
}
