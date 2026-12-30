import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ExternalLink, ArrowUpRight, Play, RotateCcw } from "lucide-react";

import "./Projects.css";

gsap.registerPlugin(ScrollTrigger);

const projects = [
  {
    number: "01",
    name: "JobTrack",
    category: "FULL STACK WEB APPLICATION",
    description:
      "A full-stack job application management system designed to help users organize their job search, track application progress and manage interviews.",
    technologies: ["Java", "Spring Boot", "React", "MySQL", "JWT", "Docker"],
    features: [
      "Secure authentication using JWT",
      "Job application and status tracking",
      "Interview and reminder management",
      "Dashboard analytics",
    ],
    github: "https://github.com/surjithsoft-developer/JobTrack",
    live: "https://jobtrack-frontend-one.vercel.app",
    accent: "blue",
    image: "/images/jobtrack-preview.png",
    video: "/videos/jobtrack-demo.mp4",
  },
  {
    number: "02",
    name: "BiteVerse",
    category: "FOOD ORDERING WEB APPLICATION",
    description:
      "A Java-based food ordering web application featuring user authentication, food listings and ordering workflows.",
    technologies: ["Java", "JSP", "Servlets", "JDBC", "MySQL", "CSS"],
    features: [
      "User registration and login",
      "Session management",
      "Food listing and browsing",
      "Food ordering functionality",
    ],
    github: "https://github.com/surjithsoft-developer/BiteVerse",
    live: "https://biteverse-rftb.onrender.com",
    accent: "orange",
    image: "/images/biteverse-preview.png",
    video: "/videos/biteverse-demo.mp4",
  },
];

function ProjectPreview({ project }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const videoRef = useRef(null);
  const flipTimer = useRef(null);

  const playPreview = () => {
    if (isPlaying || isFlipping) return;

    setIsFlipping(true);
    setIsPlaying(true);

    flipTimer.current = window.setTimeout(() => {
      const video = videoRef.current;

      if (video) {
        video.currentTime = 0;
        video.play().catch(() => {
          setIsPlaying(false);
          setIsFlipping(false);
        });
      }

      setIsFlipping(false);
    }, 650);
  };

  const showScreenshot = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }

    if (flipTimer.current) {
      window.clearTimeout(flipTimer.current);
    }

    setIsFlipping(true);

    flipTimer.current = window.setTimeout(() => {
      setIsPlaying(false);
      setIsFlipping(false);
    }, 650);
  };

  useEffect(() => {
    return () => {
      if (flipTimer.current) {
        window.clearTimeout(flipTimer.current);
      }

      if (videoRef.current) {
        videoRef.current.pause();
      }
    };
  }, []);

  return (
    <div className="project-preview-wrapper">
      <div
        className={`project-flip-scene ${
          isPlaying ? "show-video" : ""
        } ${isFlipping ? "is-flipping" : ""}`}
      >
        <div className="project-flip-inner">
          {/* FRONT: SCREENSHOT */}
          <div className="project-flip-face project-flip-front">
            <img
              src={project.image}
              alt={`${project.name} application screenshot`}
              className="project-preview-image"
            />

            <div className="project-image-overlay">
              <span>PROJECT SCREENSHOT</span>
            </div>
          </div>

          {/* BACK: VIDEO */}
          <div className="project-flip-face project-flip-back">
            <video
              ref={videoRef}
              src={project.video}
              className="project-preview-video"
              controls
              playsInline
              preload="none"
              onEnded={showScreenshot}
            />

            <button
              className="preview-back-button"
              onClick={showScreenshot}
              type="button"
            >
              <RotateCcw size={15} />
              Back to Screenshot
            </button>
          </div>
        </div>
      </div>

      {!isPlaying && (
        <button
          className="watch-preview-button"
          onClick={playPreview}
          type="button"
          disabled={isFlipping}
        >
          <Play size={17} fill="currentColor" />
          {isFlipping ? "Opening Preview..." : "Watch Project Preview"}
          <ArrowUpRight size={15} />
        </button>
      )}
    </div>
  );
}

function Projects() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".projects-heading",
        {
          opacity: 0,
          y: 60,
          scale: 0.85,
          filter: "blur(10px)",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        },
      );

      gsap.fromTo(
        ".project-card",
        {
          opacity: 0,
          y: 100,
          scale: 0.82,
          rotateX: 12,
          filter: "blur(8px)",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          filter: "blur(0px)",
          duration: 1,
          stagger: 0.25,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".projects-grid",
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        },
      );

      const cards = gsap.utils.toArray(".project-card");

      cards.forEach((card) => {
        const handleMove = (event) => {
          if (event.pointerType === "touch") return;

          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;

          gsap.to(card, {
            rotateY: x * 5,
            rotateX: -y * 5,
            duration: 0.35,
            ease: "power2.out",
            transformPerspective: 1000,
          });
        };

        const handleLeave = () => {
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.5,
            ease: "power2.out",
          });
        };

        card.addEventListener("pointermove", handleMove);
        card.addEventListener("pointerleave", handleLeave);

        card._projectCleanup = () => {
          card.removeEventListener("pointermove", handleMove);
          card.removeEventListener("pointerleave", handleLeave);
        };
      });
    }, sectionRef);

    return () => {
      sectionRef.current
        ?.querySelectorAll(".project-card")
        .forEach((card) => card._projectCleanup?.());

      ctx.revert();
    };
  }, []);

  return (
    <section className="projects-section" id="projects" ref={sectionRef}>
      <div className="projects-container">
        <div className="projects-heading">
          <p className="projects-label">WHAT I'VE BUILT</p>

          <h2>
            Featured <span>Projects.</span>
          </h2>

          <p className="projects-subtitle">
            Turning concepts into practical applications through code,
            creativity and continuous learning.
          </p>
        </div>

        <div className="projects-grid">
          {projects.map((project) => (
            <article
              className={`project-card ${project.accent}`}
              key={project.number}
            >
              <div className="project-top">
                <span className="project-number">{project.number}</span>
                <span className="project-category">{project.category}</span>
              </div>

              <ProjectPreview project={project} />

              <div className="project-information">
                <h3>{project.name}</h3>

                <p className="project-description">{project.description}</p>

                <div className="project-features">
                  {project.features.map((feature) => (
                    <span key={feature}>
                      <span className="feature-dot" />
                      {feature}
                    </span>
                  ))}
                </div>

                <div className="project-technologies">
                  {project.technologies.map((technology) => (
                    <span key={technology}>{technology}</span>
                  ))}
                </div>

                <div className="project-actions">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="project-link"
                  >
                    <span className="github-icon">GH</span>
                    Source Code
                    <ArrowUpRight size={15} />
                  </a>

                  <a
                    href={project.live}
                    target="_blank"
                    rel="noreferrer"
                    className="project-link live-link"
                  >
                    <ExternalLink size={17} />
                    Live Demo
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="projects-footer">
          <span>MORE IDEAS. MORE CODE. MORE TO COME.</span>
        </div>
      </div>
    </section>
  );
}

export default Projects;
