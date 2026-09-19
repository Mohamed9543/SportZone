// Équivalents de toLocaleString() / toLocaleDateString('fr-FR') utilisés dans l'Admin web (formats inchangés).
// Hermes (Android) gère mal certains locales : on garde les mêmes séparateurs que le navigateur (en-US pour les nombres).
export const num = (n) => Number(n || 0).toLocaleString('en-US');

const pad = (n) => String(n).padStart(2, '0');

// toLocaleDateString('fr-FR') → jj/mm/aaaa
export const fdate = (d) => {
  const x = new Date(d);
  return `${pad(x.getDate())}/${pad(x.getMonth() + 1)}/${x.getFullYear()}`;
};

// toLocaleDateString('fr-FR', {day, month, year, hour, minute}) → jj/mm/aaaa hh:mm
export const fdatetime = (d) => {
  const x = new Date(d);
  return `${fdate(d)} ${pad(x.getHours())}:${pad(x.getMinutes())}`;
};

// toLocaleString('fr-FR') → jj/mm/aaaa hh:mm:ss
export const fdatetimeFull = (d) => {
  const x = new Date(d);
  return `${fdate(d)} ${pad(x.getHours())}:${pad(x.getMinutes())}:${pad(x.getSeconds())}`;
};
