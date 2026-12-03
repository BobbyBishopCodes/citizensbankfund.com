import roster from '../../content/members.json';
export const memberTeams = [
  { id: 'macroeconomics', name: 'Macroeconomics', color: '#078466' },
  { id: 'equities', name: 'Equities', color: '#17558e' },
  { id: 'commodities', name: 'FX & Commodities', color: '#bb8917' },
  { id: 'fixed-income', name: 'Fixed Income', color: '#594080' },
].map(team => ({ ...team, members: roster.filter(member => member.team === team.id) }));
