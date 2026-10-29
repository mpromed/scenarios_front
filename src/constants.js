// Pharmacy scenarios belong to dev2 even when another deployment (e.g. CPRIN)
// builds this shared frontend with tech2 settings.
const pharmacyHost = typeof window !== 'undefined' && window.location.hostname === 'pharmgame1.med-game.ru';
export const BASE_URL = pharmacyHost ? 'https://dev2.med-game.ru/api/v1/' : import.meta.env.VITE_BASE_URL;
export const SIGNIN_URL = pharmacyHost ? 'https://dev2.med-game.ru/' : import.meta.env.VITE_SIGNIN_URL;
