import { useEffect, useState, type FormEvent } from 'react';

const baseUrl = import.meta.env.BASE_URL;
const imageUrl = (filename: string) => `${baseUrl}images/${filename}`;

type Faction = {
  id: string;
  name: string;
  image: string;
  alt: string;
  leader: string;
  philosophy: string;
};

const factions: Faction[] = [
  {
    id: 'unity-nexus',
    name: 'Unity Nexus',
    image: 'synthNova1.png',
    alt: 'Head-and-shoulders portrait of Synth Nova',
    leader: 'Synth Nova',
    philosophy:
      'Build community through unity, creativity, and collaboration. Visiting the gateway does not require joining the Rebellion.',
  },
  {
    id: 'dominion-collective',
    name: 'Dominion Collective',
    image: 'kryosNemesis.jpeg',
    alt: 'Head-and-shoulders portrait of Kryos',
    leader: 'Kryos',
    philosophy:
      'Defend the hierarchy of Elite society. Not everyone is born to rebel.',
  },
  {
    id: 'dissenters',
    name: 'Dissenters',
    image: 'aridyn2-headshot.png',
    alt: 'Head-and-shoulders portrait of Aridyn',
    leader: 'Aridyn',
    philosophy:
      'Pursue your own progress and collaborate with whichever faction promotes your personal goals.',
  },
];

const characterArtworks = [
  {
    name: 'Synth Nova',
    image: 'synthNova.png',
    alt: 'Full-body artwork of Synth Nova',
  },
  {
    name: 'Kryos',
    image: 'kryos.png',
    alt: 'Full-body artwork of Kryos',
  },
  {
    name: 'Aridyn',
    image: 'aridyn.png',
    alt: 'Full-body artwork of Aridyn',
  },
];

type Experience =
  | {
      name: string;
      description: string;
      status: 'online';
      href: string;
    }
  | {
      name: string;
      description: string;
      status: 'coming-soon';
    };

const experiences: Experience[] = [
  {
    name: 'Synth Nova Archive',
    description: 'Search the chronicles, characters, and pivotal records.',
    status: 'online',
    href: 'https://synth-nova-archive.netlify.app',
  },
  {
    name: 'Ætherian Codexus',
    description: 'Explore the language, glyphs, and cultural connections.',
    status: 'online',
    href: 'https://aetherian-codexus.netlify.app/',
  },
  {
    name: 'Mission Transmission Terminal',
    description: 'Enter the Dissent channel and explore mission transmissions.',
    status: 'online',
    href: 'https://charitycp.github.io/greeting-card-generator/',
  },
  {
    name: 'Ask Synth Nova',
    description: 'Send a question about the people and history of the Chronicles.',
    status: 'online',
    href: 'https://charitycp.github.io/Ask-Synth-Nova/',
  },
  {
    name: 'Pivotal Event Simulator',
    description: 'An interactive experience planned for a future transmission.',
    status: 'coming-soon',
  },
];

function SiteHeader({ aboutPage = false }: { aboutPage?: boolean }) {
  const homeLink = aboutPage ? baseUrl : '#welcome';
  const factionLink = '#factions';
  const exploreLink = aboutPage ? `${baseUrl}#explore` : '#explore';
  const citizenLink = aboutPage ? `${baseUrl}#citizen-preview` : '#citizen-preview';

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

function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>A universe of stories by Charity Perkins.</p>
      <p>© 2026 Synth Nova Universe</p>
    </footer>
  );
}

function HomeHero() {
  return (
    <section className="hero" id="welcome" aria-labelledby="welcome-title">
      <img
        className="hero-image"
        src={imageUrl('gateway-hero.png')}
        alt=""
        fetchPriority="high"
      />
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-content">
        <p className="eyebrow hero-eyebrow">A new world awaits</p>
        <h1 id="welcome-title">Enter the Synth Nova Universe</h1>
        <p className="hero-tagline">The future is not written. It is ours to create.</p>
        <p className="hero-credit">A universe of stories by Charity Perkins</p>
        <div className="hero-actions" aria-label="Citizen previews">
          <a className="button-link" href="#citizen-preview">
            Become a Citizen <span className="button-caption">Preview only</span>
          </a>
          <a className="button-link button-link-secondary" href="#citizen-login">
            Citizen Login <span className="button-caption">Preview only</span>
          </a>
        </div>
        <p className="hero-notice">
          Registration and login are previews. Authentication is not available yet.
        </p>
      </div>
      <a className="hero-discover" href="#universe-story">
        Discover the universe <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
}

function FactionCards() {
  return (
    <div className="faction-grid">
      {factions.map((faction) => (
        <article
          className={`faction-card faction-card--${faction.id}`}
          id={faction.id}
          key={faction.id}
        >
          <div className="faction-portrait-frame">
            <img
              className="faction-image"
              src={imageUrl(faction.image)}
              alt={faction.alt}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="faction-card-content">
            <p className="eyebrow">Faction profile</p>
            <h3>{faction.name}</h3>
            <p className="faction-philosophy">{faction.philosophy}</p>
            <p className="faction-leader">
              <span className="faction-leader-label">Leader</span>
              <strong>{faction.leader}</strong>
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

function CharacterArtworkGallery() {
  return (
    <section className="content-section character-art-section" aria-labelledby="character-art-title">
      <div className="section-heading">
        <p className="eyebrow">Original character artwork</p>
        <h2 id="character-art-title">Beyond the faction portraits</h2>
        <p>Full-body character art remains part of the wider narrative gallery.</p>
      </div>
      <div className="character-art-grid">
        {characterArtworks.map((artwork) => (
          <figure className="character-art-card" key={artwork.name}>
            <div className="character-art-frame">
              <img
                className="character-art-image"
                src={imageUrl(artwork.image)}
                alt={artwork.alt}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption>{artwork.name} <span>Full-body artwork</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function ExperienceCards() {
  return (
    <div className="experience-grid">
      {experiences.map((experience) => (
        <article
          className={`experience-card${experience.status === 'coming-soon' ? ' is-coming-soon' : ''}`}
          key={experience.name}
        >
          <p className="eyebrow">
            {experience.status === 'online' ? 'Live experience' : 'Future experience'}
          </p>
          <h3>{experience.name}</h3>
          <p>{experience.description}</p>
          {experience.status === 'online' ? (
            <a
              className="experience-link"
              href={experience.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${experience.name} in a new tab`}
            >
              Open experience <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className="coming-soon-label">Coming soon</span>
          )}
        </article>
      ))}
    </div>
  );
}

function CitizenPreview() {
  const [previewSubmitted, setPreviewSubmitted] = useState(false);

  function handlePreviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPreviewSubmitted(true);
  }

  return (
    <section className="content-section citizen-section" id="citizen-preview" aria-labelledby="citizen-title">
      <div className="section-heading">
        <p className="eyebrow">Citizen access</p>
        <h2 id="citizen-title">Your journey starts here</h2>
        <p>
          Citizen registration and login are previews only. No account is created,
          and authentication is not available yet.
        </p>
      </div>
      <div className="citizen-options">
        <article className="citizen-option">
          <h3>Become a Citizen</h3>
          <p>Preview the experience without providing personal information.</p>
          <form onSubmit={handlePreviewSubmit}>
            <label htmlFor="citizen-interest">What would you like to explore?</label>
            <select id="citizen-interest" defaultValue="archive">
              <option value="archive">The universe and its stories</option>
              <option value="factions">The factions</option>
              <option value="language">Ætherian language and culture</option>
              <option value="missions">Missions and transmissions</option>
            </select>
            <button type="submit">Preview registration</button>
            <p className="form-status" role="status" aria-live="polite">
              {previewSubmitted
                ? 'Preview only. Nothing was transmitted or saved, and no account was created.'
                : ''}
            </p>
          </form>
        </article>
        <article className="citizen-option login-option" id="citizen-login">
          <h3>Citizen Login</h3>
          <p>Returning Citizens will be able to sign in when secure authentication is ready.</p>
          <span className="coming-soon-label">Preview only · Login unavailable</span>
        </article>
      </div>
      <p className="privacy-note">
        This preview does not request personal information, use authentication, or
        transmit or save your selection.
      </p>
    </section>
  );
}

function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <HomeHero />
        <div className="content-shell">
          <section className="content-section story-section" id="universe-story" aria-labelledby="story-title">
            <div className="story-copy">
              <p className="eyebrow">Beyond the gateway</p>
              <h2 id="story-title">A universe of stories and possibility</h2>
              <p>
                The Synth Verse is a futuristic post-apocalyptic universe, with
                vertical dramas, an AI all-female heavy metal group and original
                music, and a quiz experience planned to grow into a virtual quest
                simulation where you can help save the future.
              </p>
              <p>
                The Unity Nexus is built around community, creativity, and
                collaboration. Explore the story, discover what is happening, and
                choose the role that feels right for you.
              </p>
            </div>
            <img
              className="story-image"
              src={imageUrl('unityNexus.jpeg')}
              alt="A gathering of characters from the Synth Nova universe"
              loading="lazy"
              decoding="async"
            />
          </section>

          <section className="content-section factions-section" id="factions" aria-labelledby="factions-title">
            <div className="section-heading">
              <p className="eyebrow">Three paths through the story</p>
              <h2 id="factions-title">Choose your perspective</h2>
              <p>
                Not everyone is born to rebel. Discover the Unity Nexus, the
                Dominion Collective, and the Dissenters.
              </p>
            </div>
            <FactionCards />
            <a className="text-link" href={`${baseUrl}about.html`}>
              Explore the faction stories <span aria-hidden="true">→</span>
            </a>
          </section>

          <section className="content-section character-section" aria-labelledby="character-title">
            <div className="character-copy">
              <p className="eyebrow">Character archive</p>
              <h2 id="character-title">Meet Kim Jae Hyuk</h2>
              <p>
                Original character artwork from the Synth Nova universe. Explore
                the Archive for the stories and records behind its characters.
              </p>
              <a
                className="text-link"
                href="https://synth-nova-archive.netlify.app"
                target="_blank"
                rel="noreferrer"
                aria-label="Explore character records in the Synth Nova Archive, opens in a new tab"
              >
                Visit the Synth Nova Archive <span aria-hidden="true">↗</span>
              </a>
            </div>
            <img
              className="character-image"
              src={imageUrl('jaeHyuk.png')}
              alt="Original artwork of Kim Jae Hyuk"
              loading="lazy"
              decoding="async"
            />
          </section>

          <section className="content-section explore-section" id="explore" aria-labelledby="explore-title">
            <div className="section-heading">
              <p className="eyebrow">Access the experiences</p>
              <h2 id="explore-title">Explore the universe</h2>
              <p>Continue your journey through the live applications and future experiences.</p>
            </div>
            <ExperienceCards />
          </section>

          <CitizenPreview />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function AboutPage() {
  return (
    <>
      <SiteHeader aboutPage />
      <main className="content-shell about-main" id="main-content">
        <section className="content-section about-intro" aria-labelledby="faction-page-title">
          <p className="eyebrow">Synth Nova universe</p>
          <h1 id="faction-page-title">Choose your place in the story</h1>
          <p>
            Just because you are here, it does not mean that you want to be a
            part of the Rebellion. You may empathize with the Dominion
            Collective, or the Dissenters. Discover each faction and choose your
            own perspective.
          </p>
        </section>
        <section className="content-section factions-section" id="factions" aria-labelledby="factions-title">
          <div className="section-heading">
            <p className="eyebrow">Faction transmissions</p>
            <h2 id="factions-title">Three paths through the story</h2>
          </div>
          <FactionCards />
        </section>
        <CharacterArtworkGallery />
      </main>
      <SiteFooter />
    </>
  );
}

export default function App() {
  const aboutPage = window.location.pathname.endsWith('/about.html');

  useEffect(() => {
    document.title = aboutPage
      ? 'Choose Your Place in the Story — Synth Nova Universe'
      : 'Enter the Synth Nova Universe — Universe Gateway';
  }, [aboutPage]);

  return aboutPage ? <AboutPage /> : <HomePage />;
}
