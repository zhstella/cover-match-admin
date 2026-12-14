import { getProfiles } from "@/lib/admin-data";
import { requireSuperadmin } from "@/lib/auth";
import { RoleControl } from "./role-control";

function formatDate(value: string | null) {
  if (!value) return "Never";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

export default async function ProfilesPage() {
  const { user } = await requireSuperadmin();
  const profiles = await getProfiles();

  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">Identity directory · {profiles.length} profiles</p>
          <h1>Profiles</h1>
          <p>Select a role to change someone’s access. Your own role is locked.</p>
        </div>
        <a className="button button-secondary reader-link"
          href="https://design-for-genai-q68akeub0-yz5133-6674.vercel.app/"
          target="_blank" rel="noopener noreferrer">Open reader view ↗</a>
      </section>
      <section className="panel table-panel">
        <div className="table-wrap">
          <table className="profiles-table">
            <thead>
              <tr><th>Account</th><th>Role</th><th>Joined</th><th>Last sign-in</th><th>Profile ID</th></tr>
            </thead>
            <tbody>
              {profiles.map((profile) => {
                const name = [profile.first_name, profile.last_name].filter(Boolean).join(" ") || "Profile incomplete";
                const self = profile.id === user.id;
                return (
                  <tr key={profile.id}>
                    <td>
                      <div className="reader-cell">
                        <span className="avatar">{name.charAt(0).toUpperCase()}</span>
                        <span>
                          <strong>{name}{self && " (you)"}</strong>
                          <small>{profile.email ?? "Email unavailable"}</small>
                        </span>
                      </div>
                    </td>
                    <td>
                      {self || !profile.email ? (
                        <span className={profile.is_superadmin ? "role-badge admin" : "role-badge"}>
                          {profile.is_superadmin ? "Superadmin" : "Reader"}
                        </span>
                      ) : (
                        <RoleControl id={profile.id} email={profile.email} admin={profile.is_superadmin} />
                      )}
                    </td>
                    <td data-label="Joined">{formatDate(profile.created_at)}</td>
                    <td data-label="Last sign-in">{formatDate(profile.lastSignInAt)}</td>
                    <td data-label="Profile ID"><code className="id-code">{profile.id.slice(0, 8)}…</code></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
