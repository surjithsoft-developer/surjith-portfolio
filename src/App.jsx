import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import SpaceScene from "./three/scenes/SpaceScene";
import About from "./sections/About";
import Projects from "./sections/Projects";
import Skills from "./sections/Skills";
import Education from "./sections/Education";
import Contact from "./sections/Contact";

import "./styles/portfolio.css";

gsap.registerPlugin(ScrollTrigger);

function App() {
  const portfolioRef = useRef(null);

  useEffect(() => {
    const hoverCleanups = [];

    const ctx = gsap.context(() => {
      // HERO INTRO ANIMATION
      const intro = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      intro
        .from(".navbar", {
          opacity: 0,
          y: -35,
          duration: 1,
        })
        .from(
          ".hero-label",
          {
            opacity: 0,
            y: 25,
            duration: 0.7,
          },
          "-=0.45",
        )
        .from(
          ".hero-content h1",
          {
            opacity: 0,
            y: 65,
            scale: 0.92,
            duration: 1.1,
          },
          "-=0.35",
        )
        .from(
          ".hero-description",
          {
            opacity: 0,
            y: 35,
            duration: 0.8,
          },
          "-=0.55",
        )
        .from(
          ".hero-actions a",
          {
            opacity: 0,
            y: 25,
            scale: 0.9,
            duration: 0.7,
            stagger: 0.18,
          },
          "-=0.4",
        )
        .from(
          ".scroll-indicator, .hero-footer",
          {
            opacity: 0,
            y: 20,
            duration: 0.8,
          },
          "-=0.25",
        );

      // HERO SCROLL OUT
      gsap.to("#home", {
        opacity: 0,
        scale: 0.82,
        y: -120,
        rotateX: 8,
        filter: "blur(8px)",
        ease: "none",
        scrollTrigger: {
          trigger: "#about",
          start: "top 95%",
          end: "top 25%",
          scrub: 1,
        },
      });

      // ABOUT SCROLL IN
      gsap.fromTo(
        "#about",
        {
          opacity: 0,
          scale: 0.82,
          y: 110,
          rotateX: -8,
          filter: "blur(8px)",
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          rotateX: 0,
          filter: "blur(0px)",
          ease: "none",
          scrollTrigger: {
            trigger: "#about",
            start: "top 95%",
            end: "top 35%",
            scrub: 1,
          },
        },
      );

      // HERO BUTTON HOVER ANIMATIONS
      document.querySelectorAll(".hero-actions a").forEach((button) => {
        const hoverAnimation = gsap.to(button, {
          scale: 1.06,
          y: -5,
          duration: 0.3,
          paused: true,
          ease: "power2.out",
        });

        const handleEnter = () => hoverAnimation.play();
        const handleLeave = () => hoverAnimation.reverse();

        button.addEventListener("mouseenter", handleEnter);
        button.addEventListener("mouseleave", handleLeave);

        // Store cleanup outside the GSAP callback.
        hoverCleanups.push(() => {
          button.removeEventListener("mouseenter", handleEnter);
          button.removeEventListener("mouseleave", handleLeave);
          hoverAnimation.kill();
        });
      });

      ScrollTrigger.refresh();
    }, portfolioRef);

    return () => {
      // Remove event listeners first.
      hoverCleanups.forEach((cleanup) => cleanup());

      // Revert GSAP animations and ScrollTriggers.
      ctx.revert();
    };
  }, []);

  return (
    <main className="portfolio" ref={portfolioRef}>
      <div className="background-scene">
        <SpaceScene />
      </div>

      {/* HERO */}
      <section className="hero" id="home">
        <nav className="navbar">
          <a className="logo" href="#home">
            SURJITH K.
          </a>

          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#projects">Projects</a>
            <a href="#skills">Skills</a>
            <a href="#education">Education</a>
            <a href="#contact">Contact</a>
          </div>

          <span className="availability">
            <span className="status-dot" />
            Open to Java Developer Opportunities
          </span>
        </nav>

        <div className="hero-content">
          <p className="hero-label">JAVA FULL STACK DEVELOPER</p>

          <h1>
            Turning ideas into
            <br />
            <span>real-world applications.</span>
          </h1>

          <p className="hero-description">
            I'm Surjith K, a Java Full Stack Developer passionate about building
            practical web applications using Java, Spring Boot, React and MySQL.
            I enjoy solving problems, exploring new technologies and creating
            meaningful digital experiences.
          </p>

          <div className="hero-actions">
            <a href="#projects" className="primary-button">
              Explore My Projects ↗
            </a>

            <a href="#contact" className="secondary-button">
              Get In Touch
            </a>
          </div>
        </div>

        <div className="scroll-indicator">
          <span />
          SCROLL TO EXPLORE
        </div>

        <div className="hero-footer">
          <span>BENGALURU, INDIA</span>
          <span>JAVA • SPRING BOOT • REACT</span>
        </div>
      </section>

      {/* PORTFOLIO SECTIONS */}
      <About />
      <Projects />
      <Skills />
      <Education />
      <Contact />
    </main>
  );
}

export default App;
