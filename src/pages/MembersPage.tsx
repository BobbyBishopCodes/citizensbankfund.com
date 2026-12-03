import { Link } from 'react-router-dom';
import { MemberDistribution } from '../components/MemberDistribution';
import { memberTeams } from '../data/membership';

export function MembersPage() {
  return <div className="members-page">
    <div className="content-width members-content">
      <div className="members-introduction">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Members</span></nav>
        <h1>Core 16 Members</h1>
        <p>Meet the students who research markets and help make investment decisions for the fund.</p>
      </div>
      <section className="members-teams" aria-label="Research teams">
      <div className="member-team-grid">{memberTeams.map(team => <article className="member-team" key={team.id}>
        <h2 style={{ borderColor: team.color }}>{team.name}</h2>
        <ul>{team.members.map(member => <li key={member.id}>
          <span>{member.name}</span>
          {member.role && <small>{member.role}</small>}
        </li>)}</ul>
      </article>)}</div>
      </section>
      <MemberDistribution />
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
