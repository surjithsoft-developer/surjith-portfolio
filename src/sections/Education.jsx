import { GraduationCap, Award, ExternalLink } from "lucide-react";
import "./Education.css";

function Education() {
  return (
    <section className="education-section" id="education">
      <div className="education-container">
        <div className="education-heading">
          <span className="education-eyebrow">MY BACKGROUND</span>

          <h2>
            Education & <span>Certification.</span>
          </h2>

          <p>
            My academic journey and professional training that helped me build a
            foundation in software development.
          </p>
        </div>

        <div className="education-timeline">
          {/* Degree */}
          <article className="education-item">
            <div className="education-timeline-icon degree-icon">
              <GraduationCap size={23} />
            </div>

            <div className="education-card">
              <span className="education-type">UNDERGRADUATE DEGREE</span>

              <h3>B.E. Computer Science and Engineering</h3>

              <p className="education-institution">
                NPR College of Engineering and Technology
              </p>

              <div className="education-meta">
                <span>2022 – 2026</span>
                <span>CGPA: 7.44</span>
              </div>
            </div>
          </article>

          {/* Certification */}
          <article className="education-item">
            <div className="education-timeline-icon certification-icon">
              <Award size={23} />
            </div>

            <div className="education-card certification-card">
              <span className="education-type">PROFESSIONAL CERTIFICATION</span>

              <h3>Java Full Stack Web Development</h3>

              <p className="education-institution">TAP Academy</p>

              <div className="education-meta">
                <span>November 2026</span>
              </div>

              <div className="education-certificate">
                <img
                  src="/images/java-full-stack-certificate.png"
                  alt="TAP Academy Java Full Stack Web Development Certificate"
                  loading="lazy"
                />

                <a
                  href="/images/java-full-stack-certificate.png"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="education-certificate-link"
                  aria-label="View certificate in a new tab"
                >
                  <ExternalLink size={16} />
                  View Certificate
                </a>
              </div>
            </div>
          </article>
        </div>

        <div className="education-footer">
          <span />
          <p>LEARNING IS A CONTINUOUS JOURNEY.</p>
          <span />
        </div>
      </div>
    </section>
  );
}

export default Education;
