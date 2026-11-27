// Keep the short introduction in one place. Personal details are supplied by
// the presenter; do not infer academic titles or employment from an email.
export const presenterProfile = {
  name: 'Dušan Šijačić',
  role: 'Saradnik u nastavi',
  affiliation: 'Računarski fakultet',
  bio: 'Na RAF-u već devet godina radim kao saradnik u nastavi, a programiranje predajem skoro dve decenije. Bavim se razvojem aplikacija, praćenjem ranjivosti i AI integracijama.',
  focusAreas: ['Razvoj aplikacija', 'Bezbednosne ranjivosti', 'AI integracije'],
  email: 'dsijacic@raf.rs',
  welcome: 'Danas zajedno istražujemo kako nastaju bezbednosni propusti — i kako ih kao programeri sprečavamo.',
  invitation: 'Pitajte usput. Najbolje se uči kada zajedno proveravamo ideje.'
};

export const presenterName = presenterProfile.name || 'Vaš predavač';
export const presenterIntroductionReady = Boolean(presenterProfile.name.trim() && presenterProfile.bio.trim());
export const presenterInitials = presenterProfile.name
  ? presenterProfile.name.split(/\s+/).map(part => part[0]).slice(0, 2).join('')
  : 'RAF';
export const presenterSpeech = [
  presenterProfile.name ? `Zdravo svima, ja sam ${presenterProfile.name}.` : 'Zdravo svima i dobro došli u RAF Cyber Lab.',
  presenterProfile.bio,
  presenterProfile.welcome,
  'Ne treba vam prethodno znanje programiranja. Prvo ćemo razumeti ideju svakog napada, pa kroz primer videti šta se dešava i kako se propust popravlja.',
  presenterProfile.invitation
].filter(Boolean).join(' ');
