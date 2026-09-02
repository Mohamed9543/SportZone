// Cache HTTP court pour les endpoints de lecture publics dont le contenu ne change pas
// à chaque requête (catalogue). `stale-while-revalidate` laisse le navigateur servir une
// version légèrement périmée pendant qu'il revalide en arrière-plan.
const publicCache = (seconds) => (req, res, next) => {
  res.set('Cache-Control', `public, max-age=${seconds}, stale-while-revalidate=${seconds * 2}`);
  next();
};

module.exports = { publicCache };
