import { useEffect, useState, type FormEvent } from 'react';

const baseUrl = import.meta.env.BASE_URL;
const imageUrl = (filename: string) => `${baseUrl}images/${filename}`;

function SiteHeader({ aboutPage = false }: { aboutPage?: boolean }) {
  return (
    <header className="site-header">
      <a className="site-brand" href={baseUrl}>
        The Unity Nexus
      </a>
      <nav aria-label="Primary navigation">
        <ul>
          {aboutPage ? (
            <>
              <li><a href={`${baseUrl}#welcome`}>Home</a></li>
              <li><a href="#unity-nexus">Unite</a></li>
              <li><a href="#dominion-collective">Dominate</a></li>
              <li><a href="#dissenters">Dissent</a></li>
            </>
          ) : (
            <>
              <li><a href="#welcome">Welcome</a></li>
              <li><a href="#why">Why join</a></li>
              <li><a href="#join">Join</a></li>
            </>
          )}
          <li>
            <a href={`${baseUrl}about.html`} aria-current={aboutPage ? 'page' : undefined}>
              About
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>Made by Charity Perkins, 2026.</p>
    </footer>
  );
}

function HomePage() {
  const [previewSubmitted, setPreviewSubmitted] = useState(false);

  function handlePreviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPreviewSubmitted(true);
  }

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero" id="welcome" aria-labelledby="welcome-title">
          <h1 id="welcome-title">The Unity Nexus — …</h1>
          <p className="hero-copy">
            <strong>
              …Join our universe a be a part of the future&apos;s Salvation!…
              Be a part of the growth and innovation. This community has many
              creative developments.
              <br />
              From a futuristic Post Apocalyptic universe,The Synth Verse, to
              including vertical dramas,an AI all female heavy metal group with
              original music,
              <br />
              and a Quiz app that not only introduces you to the Synth verse, it
              will eventually become a virtual
              <br />
              quests simulation where you can personally save the future and
              feel as if you are really there.
            </strong>
          </p>
          <a className="button-link" href="#join">Join us</a>
        </section>

        <section className="content-section" id="why" aria-labelledby="why-title">
          <h2 id="why-title">Why join</h2>
          <div className="benefit-grid">
            <article className="benefit-card">
              <h3>Connect with your community …</h3>
              <p>
                …Meet like minded peace protectors,
                <br />
                build meaningful connections,
                <br />
                and become a part of a communiity where everyone has a place…
              </p>
            </article>
            <article className="benefit-card">
              <h3>Your Space, Your Voice…</h3>
              <p>
                …Create your profile,
                <br />
                share you ideas,
                <br />
                and make your prescence known.
                <br />
                The Unity Nexus gives you a place to be heard…
              </p>
            </article>
            <article className="benefit-card">
              <h3>Stay Connected…</h3>
              <p>
                ...Keep up with whats happening,
                <br />
                discover what&apos;s new,
                <br />
                and never miss an opportuniy to get involved…
              </p>
            </article>
            <article className="benefit-card">
              <h3>Be a part of Something Bigger!…</h3>
              <p>
                …Join the <strong>UNITY NEXUS</strong> today and start connecting,
                <br />
                discovering,and growing with a community
                <br />
                built around unity.…
              </p>
            </article>
          </div>
        </section>

        <section
          className="content-section field-notes"
          id="field-notes"
          aria-labelledby="field-notes-title"
        >
          <h2 id="field-notes-title">Ready to join The Unity Nexus?</h2>
          <p>
            Sign up today, <strong>create your profile,</strong>{' '}
            <a href="#welcome">links</a>, and{' '}
            <span>become a part of community built around community</span>{' '}
            creativity &amp; Collaboration.
          </p>
          <p>Choose what role you want to play.</p>
          <p>Secure your place, as irreplaceable.</p>
        </section>

        <section className="content-section signup-callout" aria-label="Sign up">
          <p>
            <strong>
              Signups open this week!
              <br />
              Become a part of something greater!
              <br />
              This community will take you into a world of imagination.
            </strong>
          </p>
          <img
            className="artwork"
            src={imageUrl('unityNexus.jpeg')}
            alt="A gathering of characters from the Synth Nova universe"
            loading="lazy"
            decoding="async"
          />
        </section>

        <section className="content-section join-section" id="join" aria-labelledby="join-title">
          <h2 id="join-title">Join The Unity Nexus</h2>
          <h3>Let&apos;s grow an unstoppable FAMILY</h3>
          <p className="form-notice">
            This is a preview only. Do not enter real personal information;
            submitting will not send or save your answers.
          </p>
          <form autoComplete="off" onSubmit={handlePreviewSubmit}>
            <label htmlFor="member-why">Why do you want to join?</label>
            <textarea id="member-why" name="member-why" rows={4} />

            <label htmlFor="member-source">How did you hear about us?</label>
            <select id="member-source" name="member-source" defaultValue="friend">
              <option value="friend">A friend</option>
              <option value="poster">A poster</option>
              <option value="browsing">Just browsing</option>
            </select>

            <label htmlFor="member-name">Your name (optional)</label>
            <input
              id="member-name"
              name="member-name"
              type="text"
              placeholder="Member Name"
            />

            <label htmlFor="member-email">Email (if you want news)</label>
            <input
              id="member-email"
              name="member-email"
              type="email"
            />

            <button type="submit">Unity Nexus — Preview only</button>
            <p className="form-status" role="status" aria-live="polite">
              {previewSubmitted
                ? 'Nothing was sent or saved. Secure registration is not available yet.'
                : ''}
            </p>
          </form>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function AboutPage() {
  return (
    <>
      <SiteHeader aboutPage />
      <main>
        <section className="hero faction-hero" aria-labelledby="faction-title">
          <h1 id="faction-title">Which Faction do you belong to! — …</h1>
          <div className="faction-copy">
            <p id="unity-nexus">
              <strong>
                …Join our universe a and be a part of the faction that fits your
                personality.. Just because you are here, it does not mean that
                you want to be a part of the Rebllion,
              </strong>
            </p>
            <p id="dominion-collective">
              <strong>
                You may empathize with the Dominion collective, or the
                Dissenters. Everyone is not born to rebel. You can choose to
                defend the heirarchy of Elite society, you may choose to object
                to humanity and join The Dominion Collective under the
                leadership of Kryos.
              </strong>
            </p>
            <p id="dissenters">
              <strong>
                Or maaybe you just don&apos;t care about the philosphy of either
                side and you support your own progress. In that case Join Aridyn
                and the Dissenters and collaborate with whatever faction
                promotes your personal goals for the moment.
              </strong>
            </p>
          </div>
          <img
            className="artwork faction-artwork"
            src={imageUrl('synthNova.png')}
            alt="A Synth Nova character in golden armor, posed against a dark background"
            loading="lazy"
            decoding="async"
          />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

export default function App() {
  const aboutPage = window.location.pathname.endsWith('/about.html');

  useEffect(() => {
    document.title = aboutPage
      ? 'Choose Your Faction — The Unity Nexus'
      : 'The Unity Nexus — Synth Nova Universe Gateway';
  }, [aboutPage]);

  return aboutPage ? <AboutPage /> : <HomePage />;
}
