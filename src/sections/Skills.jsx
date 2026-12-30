import { Server, PanelsTopLeft, Database, Wrench } from "lucide-react";

import "./Skills.css";

const skillGroups = [
  {
    number: "01",
    title: "Backend Development",
    description: "Building application logic and REST APIs.",
    icon: Server,
    iconClass: "backend",
    skills: ["Java", "Spring Boot", "Hibernate"],
    additionalSkills: [
      "JDBC",
      "Servlets",
      "JSP",
      "Spring MVC",
      "Spring Security",
      "JWT",
      "OOP",
      "Collections",
      "MVC",
      "DAO",
    ],
  },
  {
    number: "02",
    title: "Frontend Development",
    description: "Creating responsive and interactive interfaces.",
    icon: PanelsTopLeft,
    iconClass: "frontend",
    skills: ["React", "JavaScript", "HTML5", "CSS3"],
    additionalSkills: [],
  },
  {
    number: "03",
    title: "Database",
    description: "Managing and working with relational data.",
    icon: Database,
    iconClass: "database",
    skills: ["MySQL"],
    additionalSkills: ["SQL"],
  },
  {
    number: "04",
    title: "Tools & Technologies",
    description: "Development, testing and deployment tools.",
    icon: Wrench,
    iconClass: "tools",
    skills: ["Docker", "Git", "GitHub", "Postman"],
    additionalSkills: ["GitHub Actions", "JUnit", "Mockito"],
  },
];

function Skills() {
  return (
    <section className="skills-section" id="skills">
      <div className="skills-container">
        <div className="skills-heading">
          <span className="skills-eyebrow">MY TECH STACK</span>

          <h2>
            Skills & <span>Technologies.</span>
          </h2>

          <p>
            Technologies I use to build practical applications, develop backend
            systems and create user experiences.
          </p>
        </div>

        <div className="skills-grid">
          {skillGroups.map((group) => {
            const GroupIcon = group.icon;

            return (
              <article className="skill-card" key={group.number}>
                <div className="skill-card-top">
                  <span className="skill-number">{group.number}</span>
                  <span className="skill-indicator" />
                </div>

                <div className="skill-title-row">
                  <div
                    className={`skill-category-icon ${group.iconClass}`}
                    aria-hidden="true"
                  >
                    <GroupIcon size={23} strokeWidth={1.8} />
                  </div>

                  <h3>{group.title}</h3>
                </div>

                <p className="skill-description">{group.description}</p>

                {/* Existing 3D logo landing targets */}
                <div className="skill-logo-grid">
                  {group.skills.map((skill) => (
                    <div
                      className="skill-logo-slot"
                      key={skill}
                      data-skill-target={skill}
                      aria-label={skill}
                      title={skill}
                    />
                  ))}
                </div>

                {/* Additional resume skills */}
                {group.additionalSkills.length > 0 && (
                  <div className="skill-additional">
                    <span className="skill-additional-heading">
                      ADDITIONAL SKILLS
                    </span>

                    <div className="skill-additional-list">
                      {group.additionalSkills.map((skill, index) => (
                        <span
                          className="skill-additional-tag"
                          key={skill}
                          style={{
                            "--skill-index": index,
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="skills-footer">
          <span className="skills-footer-line" />
          <p>ALWAYS LEARNING. ALWAYS BUILDING.</p>
          <span className="skills-footer-line" />
        </div>
      </div>
    </section>
  );
}

export default Skills;
