import roster from '../../content/members.json';

const teams = [
  { id: 'macroeconomics', name: 'Macroeconomics', color: '#078466' },
  { id: 'equities', name: 'Equities', color: '#17558e' },
  { id: 'commodities', name: 'FX & Commodities', color: '#bb8917' },
  { id: 'fixed-income', name: 'Fixed Income', color: '#594080' },
];

const isExecutive = (member: (typeof roster)[number]) => member.role === 'Executive Oversight';

export const executiveMembers = roster.filter(isExecutive);

export const memberTeams = teams.map(team => ({
  ...team,
  members: roster.filter(member => member.team === team.id && !isExecutive(member)),
}));
