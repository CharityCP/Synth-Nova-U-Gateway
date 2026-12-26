const baseUrl = import.meta.env.BASE_URL;

export function SiteHeader({
  aboutPage = false,
  accountPage = false,
}: {
  aboutPage?: boolean;
  accountPage?: boolean;
}) {
  const homeLink = aboutPage || accountPage ? baseUrl : '#welcome';
  const factionLink = accountPage ? `${baseUrl}#factions` : '#factions';
  const exploreLink = aboutPage || accountPage ? `${baseUrl}#explore` : '#explore';
  const citizenLink = aboutPage || accountPage
    ? `${baseUrl}#citizen-preview`
    : '#citizen-preview';

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <a className="site-brand" href={baseUrl} aria-label="Synth Nova Universe Gateway home">
          <span className="brand-mark" aria-hidden="true">SN</span>
          <span>
            <span className="brand-title">Synth Nova</span>
            <span className="brand-subtitle">Universe Gateway</span>
          </span>
        </a>
        <nav aria-label="Primary navigation">
          <ul>
            <li><a href={homeLink}>{aboutPage ? 'Gateway' : 'Welcome'}</a></li>
            <li><a href={factionLink}>Factions</a></li>
            <li><a href={exploreLink}>Explore</a></li>
            <li><a href={citizenLink}>Citizens</a></li>
            <li>
              <a href={`${baseUrl}about.html`} aria-current={aboutPage ? 'page' : undefined}>
                About
              </a>
            </li>
          </ul>
        </nav>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>A universe of stories by Charity Perkins.</p>
      <p>© 2026 Synth Nova Universe</p>
    </footer>
  );
}
