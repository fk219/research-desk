import { Link } from "react-router-dom";
import Brand from "../../../components/Brand";
import LegalLinks from "../../../components/LegalLinks";

const Specimen = () => (
  <aside className="auth-specimen" aria-hidden="true">
    <div className="specimen-meta">
      <span>Reading room / specimen 004</span>
      <span>Answer + trail</span>
    </div>

    <article className="specimen-note">
      <span className="specimen-pin" />
      <p className="specimen-kicker">A note you can reopen</p>
      <p className="specimen-query">How do cities cool their streets?</p>
      <p className="specimen-answer">
        Cities are testing reflective surfaces, shade, and planted corridors together. The useful
        answers keep the numbers, the place, and the source attached.
        <sup>1</sup> <sup>2</sup>
      </p>

      <ol className="specimen-sources">
        <li>
          <span>01</span>
          <div>
            <b>Municipal field note</b>
            <em>Surface temperature / pilot</em>
          </div>
        </li>
        <li>
          <span>02</span>
          <div>
            <b>Urban climate brief</b>
            <em>Shade and planting / review</em>
          </div>
        </li>
        <li>
          <span>03</span>
          <div>
            <b>City planning memo</b>
            <em>Cost and maintenance / appendix</em>
          </div>
        </li>
      </ol>

      <div className="specimen-foot">
        <span>3 sources kept</span>
        <span>Specimen / illustrative</span>
      </div>
    </article>

    <p className="specimen-caption">
      Search gives you an answer. The desk keeps the trail.
    </p>
  </aside>
);

const AuthShell = ({ kicker, title, description, children, footer, aside }) => (
  <div className="auth-page">
    <div className="auth-layout">
      <Specimen />

      <main className="auth-frame">
        <div className="auth-brand-row">
          <Link
            to="/"
            className="auth-brand-link"
            aria-label="ResearchDesk"
          >
            <Brand compact />
          </Link>
          <span className="auth-edition">Reading room</span>
        </div>

        <section className="auth-card" aria-labelledby="auth-title">
          <p className="auth-kicker">{kicker}</p>
          <h1 className="auth-title" id="auth-title">
            {title}
          </h1>
          <p className="auth-desc">{description}</p>
          {children}
        </section>

        {footer && <p className="auth-foot">{footer}</p>}

        {aside}

        <p className="auth-note">
          Your threads and reading history stay with your account.
        </p>

        <LegalLinks className="auth-legal" />
      </main>
    </div>
  </div>
);

export const AuthBoot = ({ label = "Checking your session" }) => (
  <div className="boot" role="status" aria-live="polite">
    <Brand />
    <div className="boot-rule" aria-hidden="true" />
    <p className="boot-meta">{label}</p>
  </div>
);

export default AuthShell;
