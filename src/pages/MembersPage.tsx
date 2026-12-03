import { Link } from 'react-router-dom';
import { executiveMembers, memberTeams } from '../data/membership';

export function MembersPage() {
  return <div className="members-page">
    <div className="content-width members-content">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Members</span></nav>
      <header className="members-introduction">
        <h1>Core 16 Members</h1>
        <p>Meet the students who research markets and help make investment decisions for the fund.</p>
      </header>
      <section className="member-executives" aria-labelledby="executive-team-title">
        <h2 id="executive-team-title" className="leadership-section-title">Executive Team</h2>
        <ul>
          {executiveMembers.map(member => (
            <li key={member.id}>
              <strong>{member.name}</strong>
              <span>{member.officerTitle}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="member-team-grid" aria-label="Research teams">
        {memberTeams.map(team => (
          <article className="member-team" key={team.id} style={{ borderTopColor: team.color }}>
            <header>
              <h2>{team.name}</h2>
              <span>{team.members.length} members</span>
            </header>
            <ul>
              {team.members.map(member => (
                <li key={member.id}>
                  <span>{member.name}</span>
                  {member.role && <small>{member.role}</small>}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </div>
    <section className="member-verification" aria-labelledby="member-verification-title">
      <div className="content-width member-verification-inner">
        <div>
          <h2 id="member-verification-title">Need to verify a member’s involvement?</h2>
          <p>Look for the fund on their LinkedIn, or contact us and we’ll confirm their time with CBF.</p>
        </div>
        <Link className="member-verification-link" to="/contact">Contact us</Link>
      </div>
    </section>
  </div>;
}
