// Libellé affichable d'une valeur venant de la base (catégorie, sous-catégorie, couleur) :
// traduit si la valeur est connue, sinon affichée telle quelle.
export const dataLabel = (t, value) => (value ? t(`lbl.${value}`, { defaultValue: value }) : value);
