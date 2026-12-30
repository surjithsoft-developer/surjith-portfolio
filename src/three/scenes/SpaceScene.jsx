import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  MathUtils,
  Shape,
  DoubleSide,
  Plane,
  Raycaster,
  Vector2,
  Vector3,
} from "three";

const SKILLS = [
  {
    name: "Java",
    icon: "java/java-original.svg",
    category: "Backend Development",
    description:
      "My primary programming language for building object-oriented applications and backend systems.",
    concepts: [
      "OOP",
      "Collections",
      "Generics",
      "Streams",
      "Exception Handling",
    ],
    technologies: ["JDBC", "Servlets", "JSP"],
    projects: ["JobTrack", "BiteVerse"],
  },
  {
    name: "Spring Boot",
    icon: "spring/spring-original.svg",
    category: "Backend Framework",
    description:
      "Used to build REST APIs, manage application logic and implement secure backend services.",
    concepts: [
      "REST APIs",
      "Dependency Injection",
      "Spring Security",
      "Validation",
    ],
    technologies: ["Spring Data JPA", "Hibernate", "JWT"],
    projects: ["JobTrack"],
  },
  {
    name: "React",
    icon: "react/react-original.svg",
    category: "Frontend Development",
    description:
      "Used to build interactive interfaces and connect frontend components with backend APIs.",
    concepts: ["Components", "Hooks", "State Management", "API Integration"],
    technologies: ["React Router", "Axios", "Vite"],
    projects: ["JobTrack"],
  },
  {
    name: "JavaScript",
    icon: "javascript/javascript-original.svg",
    category: "Programming Language",
    description:
      "Used to implement interactive frontend features and dynamic web application behaviour.",
    concepts: ["ES6+", "DOM", "Async/Await", "Promises"],
    technologies: ["React", "Vite"],
    projects: ["JobTrack"],
  },
  {
    name: "MySQL",
    icon: "mysql/mysql-original.svg",
    category: "Database",
    description:
      "Used to store, retrieve and manage application data through relational database design.",
    concepts: ["SQL", "Joins", "CRUD", "Relationships"],
    technologies: ["JDBC", "MySQL Workbench"],
    projects: ["JobTrack", "BiteVerse"],
  },
  {
    name: "Hibernate",
    icon: "hibernate/hibernate-original.svg",
    category: "ORM Framework",
    description:
      "Used for object-relational mapping and database persistence in Java applications.",
    concepts: ["Entities", "Mappings", "Repositories", "JPA"],
    technologies: ["Spring Data JPA", "JPQL"],
    projects: ["JobTrack"],
  },
  {
    name: "Docker",
    icon: "docker/docker-original.svg",
    category: "Containerization",
    description:
      "Used to package applications and their runtime environment into containers.",
    concepts: ["Images", "Containers", "Dockerfile"],
    technologies: ["Docker Hub", "Tomcat"],
    projects: ["BiteVerse", "JobTrack"],
  },
  {
    name: "Git",
    icon: "git/git-original.svg",
    category: "Version Control",
    description:
      "Used to track source-code changes and manage development workflows.",
    concepts: ["Commits", "Branches", "Merge", "Push and Pull"],
    technologies: ["Git CLI", "GitHub"],
    projects: ["JobTrack", "BiteVerse"],
  },
  {
    name: "HTML5",
    icon: "html5/html5-original.svg",
    category: "Frontend Development",
    description:
      "Used to structure web pages and create accessible application interfaces.",
    concepts: ["Semantic HTML", "Forms", "Elements"],
    technologies: ["CSS3", "JavaScript"],
    projects: ["JobTrack", "BiteVerse"],
  },
  {
    name: "CSS3",
    icon: "css3/css3-original.svg",
    category: "Frontend Development",
    description:
      "Used to style responsive interfaces, layouts and interactive web experiences.",
    concepts: ["Flexbox", "Grid", "Responsive Design", "Animations"],
    technologies: ["HTML5", "JavaScript"],
    projects: ["JobTrack", "BiteVerse"],
  },
  {
    name: "GitHub",
    icon: "github/github-original.svg",
    category: "Development Platform",
    description:
      "Used to host repositories, collaborate through Git and manage project source code.",
    concepts: ["Repositories", "Pull Requests", "Branches"],
    technologies: ["Git", "GitHub Actions"],
    projects: ["JobTrack", "BiteVerse"],
  },
  {
    name: "Postman",
    icon: "postman/postman-original.svg",
    category: "API Testing",
    description:
      "Used to send HTTP requests and verify backend API responses during development.",
    concepts: ["GET", "POST", "PUT", "DELETE", "Request Testing"],
    technologies: ["REST APIs", "JSON"],
    projects: ["JobTrack"],
  },
];

const STAR_DURATION = 1.15;
const EXPLOSION_TIME = STAR_DURATION;
const ORBIT_SPEED = 0.19;

const clamp01 = (value) => Math.max(0, Math.min(1, value));

const smoothStep = (start, end, value) => {
  const progress = clamp01((value - start) / (end - start));
  return progress * progress * (3 - 2 * progress);
};

/* =========================================
   SHAPE GENERATORS
========================================= */

function createBurstShape(outer, inner, points = 12) {
  const shape = new Shape();

  for (let i = 0; i < points * 2; i++) {
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const variation =
      i % 2 === 0 ? 0.85 + Math.random() * 0.15 : 0.75 + Math.random() * 0.25;

    const radius = (i % 2 === 0 ? outer : inner) * variation;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  shape.closePath();
  return shape;
}

function createFlameShape(width, length, variation = 1) {
  const shape = new Shape();

  shape.moveTo(-width * 0.48, 0);
  shape.quadraticCurveTo(
    -width * 0.85,
    length * 0.28,
    -width * 0.32 * variation,
    length * 0.62,
  );
  shape.quadraticCurveTo(
    -width * 0.42,
    length * 0.83,
    -width * 0.08,
    length * 0.94,
  );
  shape.quadraticCurveTo(
    width * 0.02,
    length * 1.12,
    width * 0.2 * variation,
    length * 0.82,
  );
  shape.quadraticCurveTo(width * 0.9, length * 0.48, width * 0.48, 0);
  shape.closePath();

  return shape;
}

/* =========================================
   ORBIT CLOCK
========================================= */

function OrbitClock({ controller }) {
  useFrame((_, delta) => {
    if (!controller.current.paused) {
      controller.current.orbitTime += delta * ORBIT_SPEED;
    }
  });

  return null;
}

/* =========================================
   STAR FIELD
========================================= */

function StarField({ count = 1000 }) {
  const pointsRef = useRef();

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
      speeds[i] = 0.08 + Math.random() * 0.22;
    }

    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geo.userData.speeds = speeds;

    return geo;
  }, [count]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((_, delta) => {
    const positions = geometry.attributes.position.array;
    const speeds = geometry.userData.speeds;

    for (let i = 0; i < count; i++) {
      const index = i * 3;
      positions[index] -= speeds[i] * delta;

      if (positions[index] < -12) {
        positions[index] = 12;
        positions[index + 1] = (Math.random() - 0.5) * 16;
      }
    }

    geometry.attributes.position.needsUpdate = true;

    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.002;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color="#a9c8ff"
        size={0.03}
        transparent
        opacity={0.65}
        sizeAttenuation
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

/* =========================================
   EXPLOSION PARTICLES
========================================= */

function ExplosionParticles({ controller, count = 180 }) {
  const pointsRef = useRef();
  const materialRef = useRef();

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      [0.66, 0.25, 1],
      [1, 0.2, 0.65],
      [0.1, 0.8, 1],
      [0.2, 0.4, 1],
      [1, 0.45, 0.1],
      [0.55, 0.2, 1],
    ];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const vertical = Math.random() * 2 - 1;
      const horizontal = Math.sqrt(1 - vertical * vertical);
      const speed = 1.2 + Math.random() * 3.5;

      velocities[i * 3] = Math.cos(angle) * horizontal * speed;
      velocities[i * 3 + 1] = vertical * speed;
      velocities[i * 3 + 2] = Math.sin(angle) * horizontal * speed;

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = color[0];
      colors[i * 3 + 1] = color[1];
      colors[i * 3 + 2] = color[2];
    }

    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
    geo.userData.velocities = velocities;

    return geo;
  }, [count]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame(() => {
    const elapsed = controller.current.elapsed;
    const burstProgress = elapsed - EXPLOSION_TIME;

    if (!pointsRef.current || !materialRef.current) return;

    if (burstProgress < 0 || burstProgress > 1.5) {
      pointsRef.current.visible = false;
      return;
    }

    pointsRef.current.visible = true;

    const positions = geometry.attributes.position.array;
    const velocities = geometry.userData.velocities;

    for (let i = 0; i < count; i++) {
      const index = i * 3;
      positions[index] = velocities[index] * burstProgress;
      positions[index + 1] = velocities[index + 1] * burstProgress;
      positions[index + 2] = velocities[index + 2] * burstProgress;
    }

    geometry.attributes.position.needsUpdate = true;
    materialRef.current.opacity = Math.max(0, 1 - burstProgress / 1.5);
    materialRef.current.size = Math.max(0.015, 0.07 - burstProgress * 0.025);
  });

  return (
    <points ref={pointsRef} geometry={geometry} visible={false}>
      <pointsMaterial
        ref={materialRef}
        vertexColors
        size={0.07}
        transparent
        opacity={0}
        sizeAttenuation
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

/* =========================================
   SKILL POPUP
========================================= */

function SkillPopup({
  skill,
  anchorRect,
  onClose,
  onPointerEnter,
  onPointerLeave,
}) {
  const cardRef = useRef();
  const [position, setPosition] = useState(null);

  useLayoutEffect(() => {
    if (!skill || !anchorRect || !cardRef.current) return;

    const calculatePosition = () => {
      const card = cardRef.current;
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const margin = 16;
      const gap = 22;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const cardWidth = rect.width;
      const cardHeight = rect.height;
      const anchorX = anchorRect.left + anchorRect.width / 2;
      const anchorY = anchorRect.top + anchorRect.height / 2;
      const rightSpace = viewportWidth - anchorRect.right;
      const leftSpace = anchorRect.left;

      let left;

      if (rightSpace >= cardWidth + gap + margin) {
        left = anchorRect.right + gap;
      } else if (leftSpace >= cardWidth + gap + margin) {
        left = anchorRect.left - cardWidth - gap;
      } else {
        left = (viewportWidth - cardWidth) / 2;
      }

      left = Math.max(
        margin,
        Math.min(left, viewportWidth - cardWidth - margin),
      );

      let top = anchorY - cardHeight / 2;
      top = Math.max(
        margin,
        Math.min(top, viewportHeight - cardHeight - margin),
      );

      const cardOnRight = left > anchorX;
      const endX = cardOnRight ? left : left + cardWidth;
      const endY = Math.max(top + 24, Math.min(anchorY, top + cardHeight - 24));

      setPosition({
        left,
        top,
        startX: anchorX,
        startY: anchorY,
        endX,
        endY,
      });
    };

    calculatePosition();

    const resizeObserver = new ResizeObserver(calculatePosition);
    resizeObserver.observe(cardRef.current);
    window.addEventListener("resize", calculatePosition);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", calculatePosition);
    };
  }, [skill, anchorRect]);

  if (!skill || !anchorRect) return null;

  return createPortal(
    <>
      <svg className="skill-connector-layer" aria-hidden="true">
        {position && (
          <>
            <path
              className="skill-connector-glow"
              d={`M ${position.startX} ${position.startY}
                C ${(position.startX + position.endX) / 2}
                ${position.startY},
                ${(position.startX + position.endX) / 2}
                ${position.endY},
                ${position.endX} ${position.endY}`}
            />
            <path
              className="skill-connector-line"
              d={`M ${position.startX} ${position.startY}
                C ${(position.startX + position.endX) / 2}
                ${position.startY},
                ${(position.startX + position.endX) / 2}
                ${position.endY},
                ${position.endX} ${position.endY}`}
            />
            <circle
              className="skill-connector-origin"
              cx={position.startX}
              cy={position.startY}
              r="5"
            />
            <circle
              className="skill-connector-target"
              cx={position.endX}
              cy={position.endY}
              r="4"
            />
          </>
        )}
      </svg>

      <div
        ref={cardRef}
        className="skill-popup"
        role="dialog"
        aria-label={`${skill.name} skill information`}
        style={{
          left: position ? `${position.left}px` : "-9999px",
          top: position ? `${position.top}px` : "-9999px",
          visibility: position ? "visible" : "hidden",
        }}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="skill-popup-header">
          <div>
            <span className="skill-popup-eyebrow">SKILL PROFILE</span>
            <h3>{skill.name}</h3>
            <span className="skill-popup-category">{skill.category}</span>
          </div>

          <button
            type="button"
            className="skill-popup-close"
            aria-label="Close skill details"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <p className="skill-popup-description">{skill.description}</p>

        <div className="skill-popup-group">
          <span className="skill-popup-label">CORE CONCEPTS</span>
          <div className="skill-popup-tags">
            {skill.concepts.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>

        <div className="skill-popup-group">
          <span className="skill-popup-label">RELATED TECHNOLOGIES</span>
          <div className="skill-popup-tags">
            {skill.technologies.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>

        <div className="skill-popup-group">
          <span className="skill-popup-label">USED IN PROJECTS</span>
          <div className="skill-popup-projects">
            {skill.projects.map((project) => (
              <span key={project}>
                <span className="skill-popup-project-dot" />
                {project}
              </span>
            ))}
          </div>
        </div>

        <div className="skill-popup-footer">
          <span className="skill-popup-live-dot" />
          EXPLORE MY TECH STACK
        </div>
      </div>
    </>,
    document.body,
  );
}

/* =========================================
   SKILL LOGO
========================================= */

function SkillLogo({
  skill,
  index,
  controller,
  selectedSkill,
  canHover,
  portalRef,
  onOpen,
  onClose,
  onScheduleClose,
}) {
  const groupRef = useRef();
  const buttonRef = useRef();
  const raycasterRef = useRef(new Raycaster());
  const ndcRef = useRef(new Vector2());
  const targetWorldRef = useRef(new Vector3());
  const landingPlaneRef = useRef(new Plane(new Vector3(0, 0, 1), 0));
  const orbitPositionRef = useRef(new Vector3());
  const formationPositionRef = useRef(new Vector3());
  const finalPositionRef = useRef(new Vector3());

  const isSelected = selectedSkill === skill.name;
  const initialAngle = (index / SKILLS.length) * Math.PI * 2 - Math.PI / 2;

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const elapsed = controller.current.elapsed;
    const revealTime = EXPLOSION_TIME + index * 0.13;

    if (elapsed < revealTime) {
      groupRef.current.visible = false;
      return;
    }

    groupRef.current.visible = true;

    const revealProgress = Math.min((elapsed - revealTime) / 0.85, 1);
    const easedReveal = 1 - Math.pow(1 - revealProgress, 3);
    const scrollProgress = controller.current.skillsProgress || 0;

    const orbitAngle = initialAngle + controller.current.orbitTime;
    const radiusX = 3.35;
    const radiusY = 2.05;
    const floating = Math.sin(state.clock.elapsedTime * 1.5 + index) * 0.075;

    const orbitPosition = orbitPositionRef.current.set(
      Math.cos(orbitAngle) * radiusX,
      Math.sin(orbitAngle) * radiusY + floating,
      Math.sin(orbitAngle * 2) * 0.28,
    );

    const formationAngle =
      (index / SKILLS.length) * Math.PI * 2 + state.clock.elapsedTime * 0.65;

    const formationPosition = formationPositionRef.current.set(
      Math.cos(formationAngle) * 1.35,
      Math.sin(formationAngle) * 0.9,
      Math.sin(formationAngle * 2 + index * 0.2) * 0.75,
    );

    let hasLandingTarget = false;
    const targetElement = controller.current.targets?.[skill.name];

    if (targetElement?.isConnected) {
      const rect = targetElement.getBoundingClientRect();

      if (rect.width > 0 && rect.height > 0) {
        const screenX = rect.left + rect.width / 2;
        const screenY = rect.top + rect.height / 2;

        ndcRef.current.set(
          (screenX / window.innerWidth) * 2 - 1,
          -(screenY / window.innerHeight) * 2 + 1,
        );

        raycasterRef.current.setFromCamera(ndcRef.current, state.camera);

        const intersection = raycasterRef.current.ray.intersectPlane(
          landingPlaneRef.current,
          targetWorldRef.current,
        );

        hasLandingTarget = Boolean(intersection);
      }
    }

    const gatherProgress = smoothStep(0, 0.28, scrollProgress);
    const landingProgress = smoothStep(0.48, 1, scrollProgress);

    const finalPosition = finalPositionRef.current
      .copy(orbitPosition)
      .lerp(formationPosition, gatherProgress);

    if (hasLandingTarget) {
      finalPosition.lerp(targetWorldRef.current, landingProgress);
    }

    const followSpeed = 1 - Math.exp(-8 * delta);
    groupRef.current.position.lerp(finalPosition, followSpeed);

    const rotationAmount = 1 - landingProgress;

    groupRef.current.rotation.x = MathUtils.damp(
      groupRef.current.rotation.x,
      Math.sin(formationAngle) * 0.3 * rotationAmount,
      6,
      delta,
    );

    groupRef.current.rotation.y = MathUtils.damp(
      groupRef.current.rotation.y,
      Math.cos(formationAngle) * 0.3 * rotationAmount,
      6,
      delta,
    );

    groupRef.current.rotation.z = MathUtils.damp(
      groupRef.current.rotation.z,
      Math.sin(state.clock.elapsedTime + index) * 0.035 * rotationAmount,
      6,
      delta,
    );

    const landingScale = 0.9;
    const targetScale = MathUtils.lerp(1, landingScale, landingProgress);
    const revealScale = 0.15 + easedReveal * 0.85;
    const finalScale = targetScale * revealScale;

    groupRef.current.scale.setScalar(
      MathUtils.damp(groupRef.current.scale.x, finalScale, 8, delta),
    );
  });

  const handleClick = (event) => {
    event.stopPropagation();

    if (!canHover) {
      if (isSelected) onClose();
      else onOpen(skill.name, buttonRef.current);
    }
  };

  const handlePointerEnter = () => {
    if (canHover && buttonRef.current) {
      onOpen(skill.name, buttonRef.current);
    }
  };

  const handlePointerLeave = () => {
    if (canHover) onScheduleClose();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (isSelected) onClose();
      else onOpen(skill.name, buttonRef.current);
    }

    if (event.key === "Escape") onClose();
  };

  return (
    <group ref={groupRef} position={[0, 0, 0]} scale={0} visible={false}>
      <Html
        portal={portalRef}
        center
        transform
        distanceFactor={8}
        zIndexRange={[100, 100]}
        occlude={false}
      >
        <div className="skill-galaxy-ui">
          <button
            ref={buttonRef}
            type="button"
            className={`skill-star-logo ${isSelected ? "is-selected" : ""}`}
            title={`Explore ${skill.name}`}
            aria-label={`Show ${skill.name} skill details`}
            aria-expanded={isSelected}
            onClick={handleClick}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onKeyDown={handleKeyDown}
          >
            <img
              src={`https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${skill.icon}`}
              alt=""
              loading="eager"
              draggable="false"
              onError={(event) => {
                const image = event.currentTarget;
                const parent = image.parentElement;

                image.style.display = "none";
                parent.classList.add("logo-fallback");
                parent.setAttribute("data-fallback", skill.name);
              }}
            />
          </button>
        </div>
      </Html>
    </group>
  );
}

/* =========================================
   COLLECTOR STAR AND FLAME
========================================= */

function CollectorStar({ controller }) {
  const starRef = useRef();
  const outerRef = useRef();
  const middleRef = useRef();
  const innerRef = useRef();
  const flameGroupRef = useRef();
  const outerFlameRef = useRef();
  const middleFlameRef = useRef();
  const innerFlameRef = useRef();
  const outerFlameMaterial = useRef();
  const middleFlameMaterial = useRef();
  const innerFlameMaterial = useRef();

  const outerShape = useMemo(() => createBurstShape(1.0, 0.27, 14), []);
  const middleShape = useMemo(() => createBurstShape(0.72, 0.2, 12), []);
  const innerShape = useMemo(() => createBurstShape(0.48, 0.13, 9), []);

  const outerFlameShape = useMemo(() => createFlameShape(1.15, 2.0, 1), []);
  const middleFlameShape = useMemo(() => createFlameShape(0.8, 1.65, 0.85), []);
  const innerFlameShape = useMemo(() => createFlameShape(0.48, 1.25, 1.1), []);
  const leftFlameShape = useMemo(() => createFlameShape(0.42, 1.05, 0.8), []);
  const rightFlameShape = useMemo(() => createFlameShape(0.38, 0.9, 1.2), []);

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime;
    const progress = Math.min(elapsed / STAR_DURATION, 1);

    controller.current.elapsed = elapsed;

    const explosionProgress = Math.max(0, elapsed - EXPLOSION_TIME);

    if (starRef.current) {
      const starY = MathUtils.lerp(5.2, 0, progress * progress);
      starRef.current.position.set(0, starY, 0);

      const entranceScale = 1 + Math.sin(elapsed * 16) * 0.045;
      const impactFade = Math.max(0, 1 - explosionProgress / 0.2);

      starRef.current.scale.setScalar(entranceScale * impactFade);
    }

    if (outerRef.current) outerRef.current.rotation.z = elapsed * 2.2;
    if (middleRef.current) middleRef.current.rotation.z = -elapsed * 3.1;
    if (innerRef.current) innerRef.current.rotation.z = elapsed * 4.2;

    const flicker = Math.sin(elapsed * 24);
    const flickerTwo = Math.sin(elapsed * 37 + 1.5);
    const flickerThree = Math.sin(elapsed * 49 + 3);

    const trailFade =
      progress < 1 ? 1 : Math.max(0, 1 - explosionProgress / 0.16);

    if (flameGroupRef.current) {
      flameGroupRef.current.visible = trailFade > 0.01;
      flameGroupRef.current.scale.set(
        0.9 + flicker * 0.1,
        0.85 + Math.abs(flickerTwo) * 0.4,
        1,
      );
      flameGroupRef.current.rotation.z = flickerThree * 0.045;
    }

    if (outerFlameRef.current) {
      outerFlameRef.current.scale.set(
        1 + flicker * 0.12,
        0.9 + Math.abs(flickerTwo) * 0.18,
        1,
      );
    }

    if (middleFlameRef.current) {
      middleFlameRef.current.scale.set(
        0.95 + flickerTwo * 0.12,
        0.95 + Math.abs(flickerThree) * 0.2,
        1,
      );
    }

    if (innerFlameRef.current) {
      innerFlameRef.current.scale.set(
        1 + flickerThree * 0.12,
        0.9 + Math.abs(flicker) * 0.25,
        1,
      );
    }

    if (outerFlameMaterial.current) {
      outerFlameMaterial.current.opacity = 0.85 * trailFade;
    }

    if (middleFlameMaterial.current) {
      middleFlameMaterial.current.opacity = 0.95 * trailFade;
    }

    if (innerFlameMaterial.current) {
      innerFlameMaterial.current.opacity = 0.9 * trailFade;
    }
  });

  return (
    <group ref={starRef}>
      <group ref={flameGroupRef} position={[0, 0.18, -0.4]}>
        <mesh position={[0, 0, -0.05]}>
          <shapeGeometry args={[outerFlameShape]} />
          <meshBasicMaterial
            color="#d9270b"
            transparent
            opacity={0.85}
            blending={AdditiveBlending}
            depthWrite={false}
            side={DoubleSide}
          />
        </mesh>

        <mesh ref={outerFlameRef} position={[0, 0, 0.04]}>
          <shapeGeometry args={[middleFlameShape]} />
          <meshBasicMaterial
            ref={outerFlameMaterial}
            color="#ff6508"
            transparent
            opacity={0.95}
            blending={AdditiveBlending}
            depthWrite={false}
            side={DoubleSide}
          />
        </mesh>

        <mesh ref={middleFlameRef} position={[0, 0, 0.1]}>
          <shapeGeometry args={[innerFlameShape]} />
          <meshBasicMaterial
            ref={middleFlameMaterial}
            color="#ffb000"
            transparent
            opacity={0.95}
            blending={AdditiveBlending}
            depthWrite={false}
            side={DoubleSide}
          />
        </mesh>

        <mesh ref={innerFlameRef} position={[0, 0, 0.16]}>
          <shapeGeometry args={[leftFlameShape]} />
          <meshBasicMaterial
            ref={innerFlameMaterial}
            color="#ffe45c"
            transparent
            opacity={0.9}
            blending={AdditiveBlending}
            depthWrite={false}
            side={DoubleSide}
          />
        </mesh>

        <mesh position={[-0.32, 0.02, 0.12]}>
          <shapeGeometry args={[leftFlameShape]} />
          <meshBasicMaterial
            color="#ff8c00"
            transparent
            opacity={0.8}
            blending={AdditiveBlending}
            depthWrite={false}
            side={DoubleSide}
          />
        </mesh>

        <mesh position={[0.3, 0.02, 0.12]}>
          <shapeGeometry args={[rightFlameShape]} />
          <meshBasicMaterial
            color="#ff3b12"
            transparent
            opacity={0.85}
            blending={AdditiveBlending}
            depthWrite={false}
            side={DoubleSide}
          />
        </mesh>
      </group>

      <mesh ref={outerRef} position={[0, 0, -0.2]}>
        <shapeGeometry args={[outerShape]} />
        <meshBasicMaterial
          color="#9333ea"
          transparent
          opacity={0.8}
          blending={AdditiveBlending}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>

      <mesh ref={middleRef} position={[0, 0, -0.1]}>
        <shapeGeometry args={[middleShape]} />
        <meshBasicMaterial
          color="#ec4899"
          transparent
          opacity={0.9}
          blending={AdditiveBlending}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>

      <mesh ref={innerRef}>
        <shapeGeometry args={[innerShape]} />
        <meshBasicMaterial
          color="#06b6d4"
          transparent
          opacity={0.95}
          blending={AdditiveBlending}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>

      <mesh rotation={[0, 0, Math.PI / 5]} position={[0, 0, 0.1]}>
        <shapeGeometry args={[middleShape]} />
        <meshBasicMaterial
          color="#f97316"
          transparent
          opacity={0.55}
          blending={AdditiveBlending}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>

      <mesh position={[0, 0, 0.2]}>
        <shapeGeometry args={[innerShape]} />
        <meshBasicMaterial
          color="#f0abfc"
          transparent
          opacity={0.85}
          blending={AdditiveBlending}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>

      <pointLight color="#a855f7" intensity={5} distance={5} />
      <pointLight color="#06b6d4" intensity={4} distance={4} />
      <pointLight color="#ec4899" intensity={3} distance={3} />
    </group>
  );
}

/* =========================================
   CAMERA MOVEMENT
========================================= */

function CameraMovement() {
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handlePointer = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("pointermove", handlePointer);

    return () => {
      window.removeEventListener("pointermove", handlePointer);
    };
  }, []);

  useFrame((state, delta) => {
    const smoothness = 1 - Math.exp(-1.2 * delta);

    state.camera.position.x +=
      (pointer.current.x * 0.18 - state.camera.position.x) * smoothness;

    state.camera.position.y +=
      (pointer.current.y * 0.12 - state.camera.position.y) * smoothness;

    state.camera.lookAt(0, 0, 0);
  });

  return null;
}

/* =========================================
   SKILLS SCROLL CONTROLLER
========================================= */

function SkillsScrollController({ controller, portalElement }) {
  useEffect(() => {
    const section = document.querySelector("#skills");
    if (!section) return;

    const collectTargets = () => {
      const targets = {};

      section.querySelectorAll("[data-skill-target]").forEach((element) => {
        const name = element.getAttribute("data-skill-target");
        if (name) targets[name] = element;
      });

      controller.current.targets = targets;
    };

    const updateProgress = () => {
      const rect = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      const enterProgress = clamp01(
        (viewportHeight * 0.9 - rect.top) / (viewportHeight * 0.45),
      );

      const exitProgress = clamp01(
        (rect.bottom - viewportHeight * 0.22) / (viewportHeight * 0.55),
      );

      const progress = Math.min(enterProgress, exitProgress);
      controller.current.skillsProgress = progress;

      if (portalElement) {
        portalElement.style.zIndex = progress > 0.16 ? "20" : "0";
      }
    };

    collectTargets();
    updateProgress();

    const resizeObserver = new ResizeObserver(() => {
      collectTargets();
      updateProgress();
    });

    resizeObserver.observe(section);
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);

      controller.current.skillsProgress = 0;
      controller.current.targets = {};

      if (portalElement) portalElement.style.zIndex = "0";
    };
  }, [controller, portalElement]);

  return null;
}

/* =========================================
   THREE.JS CONTENTS
========================================= */

function SpaceContents({
  selectedSkill,
  canHover,
  portalRef,
  portalElement,
  onOpen,
  onClose,
  onScheduleClose,
}) {
  const controller = useRef({
    elapsed: 0,
    orbitTime: 0,
    paused: false,
    skillsProgress: 0,
    targets: {},
  });

  useEffect(() => {
    controller.current.paused = Boolean(selectedSkill);
  }, [selectedSkill]);

  return (
    <>
      <ambientLight intensity={0.5} />

      <SkillsScrollController
        controller={controller}
        portalElement={portalElement}
      />

      <StarField />
      <ExplosionParticles controller={controller} />
      <CollectorStar controller={controller} />
      <OrbitClock controller={controller} />

      {SKILLS.map((skill, index) => (
        <SkillLogo
          key={skill.name}
          skill={skill}
          index={index}
          controller={controller}
          selectedSkill={selectedSkill}
          canHover={canHover}
          portalRef={portalRef}
          onOpen={onOpen}
          onClose={onClose}
          onScheduleClose={onScheduleClose}
        />
      ))}

      <CameraMovement />
    </>
  );
}

/* =========================================
   MAIN SPACE SCENE
========================================= */

export default function SpaceScene() {
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [anchorRect, setAnchorRect] = useState(null);
  const [portalElement, setPortalElement] = useState(null);

  const logoPortalRef = useRef(null);
  const closeTimer = useRef(null);

  const [canHover, setCanHover] = useState(() => {
    if (typeof window === "undefined") return false;

    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  });

  /*
   * IMPORTANT:
   * Create the portal inside .portfolio rather than document.body.
   * This lets CSS layer it between the background scene and page sections.
   */

  useEffect(() => {
    const portfolioElement = document.querySelector(".portfolio");
    const portalParent = portfolioElement || document.body;

    const element = document.createElement("div");
    element.className = "skill-logo-portal";
    element.style.zIndex = "0";

    portalParent.appendChild(element);

    logoPortalRef.current = element;
    setPortalElement(element);

    return () => {
      element.remove();
      logoPortalRef.current = null;
      setPortalElement(null);
    };
  }, []);

  const clearCloseTimer = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const closeSkill = () => {
    clearCloseTimer();
    setSelectedSkill(null);
    setAnchorRect(null);
  };

  const openSkill = (skillName, element) => {
    if (!element) return;

    clearCloseTimer();
    setSelectedSkill(skillName);
    setAnchorRect(element.getBoundingClientRect());
  };

  const scheduleClose = () => {
    clearCloseTimer();

    closeTimer.current = window.setTimeout(() => {
      setSelectedSkill(null);
      setAnchorRect(null);
      closeTimer.current = null;
    }, 220);
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

    const updateHoverCapability = () => {
      setCanHover(mediaQuery.matches);
      closeSkill();
    };

    mediaQuery.addEventListener("change", updateHoverCapability);

    return () => {
      mediaQuery.removeEventListener("change", updateHoverCapability);
      clearCloseTimer();
    };
  }, []);

  useEffect(() => {
    if (!selectedSkill) return;

    const handleScroll = () => closeSkill();

    window.addEventListener("scroll", handleScroll, true);

    return () => {
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [selectedSkill]);

  useEffect(() => {
    if (canHover || !selectedSkill) return;

    const handleOutsideClick = (event) => {
      if (!(event.target instanceof Element)) return;

      if (
        event.target.closest(".skill-popup") ||
        event.target.closest(".skill-star-logo")
      ) {
        return;
      }

      closeSkill();
    };

    window.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      window.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [canHover, selectedSkill]);

  const activeSkill = SKILLS.find((item) => item.name === selectedSkill);

  return (
    <div className="space-scene">
      {portalElement && (
        <Canvas
          camera={{ position: [0, 0, 8], fov: 65 }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            alpha: true,
          }}
        >
          <SpaceContents
            selectedSkill={selectedSkill}
            canHover={canHover}
            portalRef={logoPortalRef}
            portalElement={portalElement}
            onOpen={openSkill}
            onClose={closeSkill}
            onScheduleClose={scheduleClose}
          />
        </Canvas>
      )}

      {activeSkill && anchorRect && (
        <SkillPopup
          skill={activeSkill}
          anchorRect={anchorRect}
          onClose={closeSkill}
          onPointerEnter={clearCloseTimer}
          onPointerLeave={scheduleClose}
        />
      )}
    </div>
  );
}
