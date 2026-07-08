/** Apakah Google OAuth tersedia (dipakai server component tanpa import auth). */
export const googleEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
);
