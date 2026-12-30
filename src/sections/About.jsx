import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "./About.css";

gsap.registerPlugin(ScrollTrigger);

function About() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          end: "top 20%",
          scrub: 1,
        },
      });

      // Section heading
      intro.fromTo(
        ".about-label, .about-content h2",
        {
          opacity: 0,
          y: 45,
          scale: 0.85,
          filter: "blur(8px)",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          stagger: 0.15,
          ease: "power2.out",
        },
      );

      // Profile image
      intro.fromTo(
        ".about-image-wrapper",
        {
          opacity: 0,
          x: -100,
          scale: 0.75,
          rotateY: -18,
          filter: "blur(10px)",
        },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          rotateY: 0,
          filter: "blur(0px)",
          ease: "power2.out",
        },
        "-=0.4",
      );

      // About paragraphs
      intro.fromTo(
        ".about-intro, .about-description",
        {
          opacity: 0,
          x: 70,
          y: 25,
          filter: "blur(6px)",
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          filter: "blur(0px)",
          stagger: 0.12,
          ease: "power2.out",
        },
        "-=0.3",
      );

      // Education and specialization cards
      intro.fromTo(
        ".about-detail-card",
        {
          opacity: 0,
          y: 65,
          scale: 0.82,
          rotateX: 12,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          stagger: 0.2,
          ease: "power2.out",
        },
        "-=0.25",
      );

      // Image floating effect
      gsap.to(".about-image-wrapper", {
        y: -10,
        duration: 2.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="about-section" id="about" ref={sectionRef}>
      <div className="about-container">
        <div className="about-image-wrapper">
          <div className="about-image-glow" />

          <img
            src="/images/Professional%20Maroon%20Shirt%20Portrait.png"
            alt="Surjith K - Java Full Stack Developer"
            className="about-image"
          />

          <div className="about-image-caption">
            <span className="about-caption-dot" />
            JAVA FULL STACK DEVELOPER
          </div>
        </div>

        <div className="about-content">
          <p className="about-label">GET TO KNOW ME</p>

          <h2>
            About <span>Me.</span>
          </h2>

          <p className="about-intro">
            Hello! I'm <strong>Surjith K</strong>, a Java Full Stack Developer
            passionate about building practical and reliable web applications.
          </p>

          <p className="about-description">
            I enjoy turning ideas into real features, whether it's developing
            REST APIs, implementing authentication, or building full-stack
            applications using Java, Spring Boot, React and MySQL. Through my
            projects, I've gained hands-on experience in backend development,
            frontend integration and database management.
          </p>

          <p className="about-description">
            I'm always eager to learn new technologies, solve problems and
            improve my development skills. My goal is to contribute to a
            development team and grow as a Java Full Stack Developer.
          </p>

          <div className="about-details">
            <div className="about-detail-card">
              <span className="about-detail-label">EDUCATION</span>

              <h3>B.E. Computer Science</h3>

              <p>NPR College of Engineering and Technology</p>

              <span className="about-detail-meta">2026 · CGPA 7.44</span>
            </div>

            <div className="about-detail-card">
              <span className="about-detail-label">SPECIALIZATION</span>

              <h3>Java Full Stack</h3>

              <p>Backend Development · Web Applications</p>

              <span className="about-detail-meta">
                Java · Spring Boot · React
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
