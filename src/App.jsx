import { useEffect, useState } from "react";
import mexicoMap from "@svg-maps/mexico";
import { getAsset, projects } from "./data/projects.js";

const brandLogo = getAsset("Netcarp-logo.png");

const heroSlides = [
  {
    image: getAsset("arena.jfif"),
    title: "Construimos espacios que sostienen el México de hoy.",
    text: "Diseño, construcción y acabados de alto nivel desde 2002."
  },
  {
    image: getAsset("parque-Cuervos.jpeg"),
    title: "Infraestructura con precisión técnica y visión nacional.",
    text: "Planta, obra civil y sistemas especializados para proyectos de alto impacto."
  }
];

function BrandPreloader() {
  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    let pageLoaded = document.readyState === "complete";
    let criticalImagesReady = false;
    let finished = false;
    let active = true;
    let timeout;
    let removalTimer;

    const finish = () => {
      if (!active || finished) return;
      finished = true;
      window.clearTimeout(timeout);
      setVisible(false);
      removalTimer = window.setTimeout(() => setMounted(false), 400);
    };

    const checkReady = () => {
      if (pageLoaded && criticalImagesReady) finish();
    };

    const handlePageLoad = () => {
      pageLoaded = true;
      checkReady();
    };

    window.addEventListener("load", handlePageLoad, { once: true });
    const criticalImages = heroSlides.map(({ image }) => {
      const preloadedImage = new Image();
      return new Promise(resolve => {
        let settled = false;
        const settle = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        preloadedImage.onload = settle;
        preloadedImage.onerror = settle;
        preloadedImage.src = image;
        if (preloadedImage.complete) settle();
      });
    });

    Promise.all(criticalImages).then(() => {
      criticalImagesReady = true;
      checkReady();
    });

    if (pageLoaded) checkReady();
    timeout = window.setTimeout(finish, 2100);

    return () => {
      active = false;
      window.clearTimeout(timeout);
      window.clearTimeout(removalTimer);
      window.removeEventListener("load", handlePageLoad);
    };
  }, []);

  if (!mounted) return null;
  return (
    <div className={`brand-preloader ${visible ? "" : "is-exiting"}`} aria-hidden={!visible}>
      <div className="brand-preloader-content">
        <img src={brandLogo} alt="NETCARP" />
        <span>CONSTRUCCIÓN</span>
        <div className="preloader-track" aria-hidden="true"><div /></div>
      </div>
    </div>
  );
}

function SmartImage({ src, alt, className = "", imageClassName = "", loading = "lazy" }) {
  const [imageState, setImageState] = useState({ src: null, status: "loading" });
  const isLoaded = imageState.src === src && imageState.status === "loaded";
  const hasError = !src || (imageState.src === src && imageState.status === "error");
  const imageClasses = `smart-image-content ${imageClassName} ${isLoaded ? "is-loaded" : ""}`;

  return (
    <div className={`smart-image ${className} ${hasError ? "has-error" : ""}`} aria-busy={!isLoaded && !hasError}>
      {!isLoaded && !hasError && (
        <span className="smart-image-placeholder" aria-hidden="true">
          <img src={brandLogo} alt="" />
        </span>
      )}
      {hasError ? (
        <span className="smart-image-fallback" role="img" aria-label={`${alt || "Imagen"}: Imagen de obra`}>
          <img src={brandLogo} alt="" />
          <span>Imagen de obra</span>
        </span>
      ) : (
        <img
          key={src}
          className={imageClasses}
          src={src}
          alt={alt}
          loading={loading}
          onLoad={() => setImageState({ src, status: "loaded" })}
          onError={() => setImageState({ src, status: "error" })}
        />
      )}
    </div>
  );
}

const subcategories = {
  Acabados: ["Comercial", "Hotelería", "Corporativo", "Residencial", "Educación", "Museografía", "Salud", "Restaurantes"],
  Construcción: ["Parque Fotovoltaico", "Potencia", "Infraestructura Municipal", "Pavimentación de Vialidades"]
};

const services = [
  ["Construcción", "Obra civil e infraestructura, con control técnico en cada etapa.", getAsset("navesIndustriales-1.jpeg"), "Construcción"],
  ["Acabados", "Soluciones de acabados arquitectónicos para espacios comerciales, corporativos y residenciales.", getAsset("arena.jfif"), "Acabados"],
  ["Remodelaciones y mantenimiento", "Renovación de espacios y mantenimiento de cubiertas, HVAC, drenaje y sistemas eléctricos.", getAsset("museo-cdmx.jpg"), "Remodelación"],
  ["Plantas industriales", "Construcción y adecuación de instalaciones para operaciones y procesos industriales.", getAsset("navesIndustriales.jpeg"), "Plantas industriales"]
];

function Navbar({ onOpenProjects }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const updateNavbar = () => setIsScrolled(window.scrollY > 24);
    updateNavbar();
    window.addEventListener("scroll", updateNavbar, { passive: true });
    return () => window.removeEventListener("scroll", updateNavbar);
  }, []);

  return (
    <header className={`navbar ${isScrolled ? "scrolled" : ""}`} id="top">
      <a className="brand" href="#" aria-label="NETCARP inicio">
        <img src={getAsset("Netcarp-logo.png")} alt="NETCARP" />
      </a>
      <nav className={`nav-links ${menuOpen ? "open" : ""}`} aria-label="Navegación principal">
        <a href="#nosotros" onClick={() => setMenuOpen(false)}>Nosotros</a>
        <a href="#servicios" onClick={() => setMenuOpen(false)}>Servicios</a>
        <a href="#proyectos" onClick={event => {
          event.preventDefault();
          setMenuOpen(false);
          onOpenProjects();
        }}>Proyectos</a>
        <a href="#contacto" onClick={() => setMenuOpen(false)}>Contacto</a>
      </nav>
      <a className="nav-cta" href="#contacto">Cotizar proyecto <span>↗</span></a>
      <button className="menu-button" aria-label="Abrir menú" aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>
        <span /><span />
      </button>
    </header>
  );
}

function Hero({ onOpenProjects }) {
  const [heroIndex, setHeroIndex] = useState(0);
  const [flipping, setFlipping] = useState(null);
  const slide = heroSlides[heroIndex];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setFlipping({ from: heroIndex, to: (heroIndex + 1) % heroSlides.length });
    }, 7000);
    return () => window.clearInterval(timer);
  }, [heroIndex]);

  return (
    <section className="hero" aria-label="NETCARP proyectos destacados">
      <div className="hero-media" style={{ backgroundImage: `url("${slide.image}")` }} />
      {flipping && (
        <div
          className="hero-curtain"
          aria-hidden="true"
          style={{ backgroundImage: `url("${heroSlides[flipping.to].image}")` }}
          onAnimationEnd={() => {
            setHeroIndex(flipping.to);
            setFlipping(null);
          }}
        />
      )}
      <div className="hero-overlay" />
      <div className="hero-content">
        <h1>{slide.title}</h1>
        <p>{slide.text}</p>
        <a className="primary-button" href="#proyectos" onClick={event => {
          event.preventDefault();
          onOpenProjects();
        }}>Ver portafolio <span>↗</span></a>
      </div>
    </section>
  );
}

function About() {
  return (
    <>
      <section className="intro section" id="nosotros">
        <div className="intro-grid">
          <div className="intro-heading">
            <h2>Más de 20 años construyendo con precisión.</h2>
          </div>
          <div className="intro-copy">
            <p>Somos una empresa orgullosamente mexicana dedicada a realizar proyectos de construcción, acabados, remodelación y plantas industriales. Desde que iniciamos operaciones en 2002, nos hemos enfocado en atender las necesidades específicas de nuestros clientes para proporcionar la mejor solución técnica, estética y funcional.</p>
            <p>Contamos con una planta de 600 m², con área equipada, maquinaria de vanguardia, recursos humanos calificados, así como productos que están hechos con los mejores materiales. También contamos con proyectos realizados a lo largo de toda la República Mexicana.</p>
            <p>Hoy somos una empresa con altos estándares de calidad e innovación que está en constante crecimiento y estamos a la vanguardia para ofrecer productos de excelencia.</p>
          </div>
        </div>
        <div className="metrics">
          <div><strong>2002</strong><span>Desde</span></div>
          <div><strong>600 m²</strong><span>Planta equipada</span></div>
          <div><strong>Nacional</strong><span>Cobertura</span></div>
        </div>
        <div className="people-grid">
          <figure><SmartImage src={getAsset("equipoNetcarp.jfif")} alt="Equipo NETCARP" /><figcaption>Operación real en campo</figcaption></figure>
          <figure><SmartImage src={getAsset("EquipoSeguridad.jpeg")} alt="Equipo de seguridad NETCARP" /><figcaption> Equipo de seguridad</figcaption></figure>
        </div>
      </section>
      <section className="principles">
        <div><span>Misión</span><p>Ofrecer servicios de construcción de alta calidad que cumplan con las necesidades y expectativas de nuestros clientes, incorporando estrategias y procesos de prevención en un entorno de trabajo seguro que priorice la seguridad, salud e integridad física de nuestro personal.</p></div>
        <div><span>Visión</span><p>Ser una empresa en expansión, productiva y rentable, con compromiso de calidad y servicio, cuidando a nuestro capital humano y utilizando materia prima ecológica y sostenible.</p></div>
      </section>
    </>
  );
}

function Services({ onSelectDivision }) {
  return (
    <section className="services section" id="servicios">
      <div className="services-head"><h2>Trayectoria en México</h2></div>
      <div className="services-grid">
        {services.map(([title, description, image, division]) => (
          <article
            key={title}
            tabIndex={0}
            role="button"
            aria-label={`Ver proyectos de ${title}`}
            onClick={() => onSelectDivision(division)}
            onKeyDown={event => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelectDivision(division);
              }
            }}
          >
            <img className="service-photo" src={image} alt="" loading="lazy" />
            <span className="service-open-indicator" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </span>
            <div className="service-content">
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProjectDrawer({ project, onClose, onExpand }) {
  useEffect(() => {
    if (!project) return undefined;

    const handleKey = event => {
      if (event.key === "Escape" && !document.querySelector(".lightbox")) onClose();
    };
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [project, onClose]);

  if (!project) return null;
  return (
    <div className="modal open" role="dialog" aria-modal="true" onMouseDown={event => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div className="drawer">
        <div className="drawer-head">
          <span>Caso de estudio / {project.subcategory}</span>
          <button className="drawer-close" aria-label="Cerrar" onClick={onClose}>×</button>
        </div>
        <button className="drawer-main expand-button" type="button" onClick={() => onExpand(project.main, project.title)} aria-label={`Expandir ${project.title}`}>
          <SmartImage src={project.main} alt={project.title} loading="eager" />
          <span>Ampliar imagen ↗</span>
        </button>
        <div className="drawer-info">
          <div>
            <div className="drawer-data"><span>{project.division}</span><span>{project.location}</span></div>
            <h2>{project.title}</h2>
          </div>
          <p>{project.description}</p>
        </div>
        <div className="drawer-gallery">
          {project.gallery.map((image, index) => (
            <button
              className="expand-button gallery-expand"
              type="button"
              key={image}
              onClick={() => onExpand(image, `${project.title} — vista ${index + 1}`)}
              aria-label={`Expandir ${project.title}, vista ${index + 1}`}
            >
              <SmartImage src={image} alt={`${project.title} — vista ${index + 1}`} />
              <span>Ampliar ↗</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const coverageStates = {
  "Ciudad de México": [
    { title: "Oficinas centrales y planta de 600 m²", detail: "Iztapalapa" },
    { title: "Arena Ciudad de México", detail: "Acabados · Comercial", project: "Arena Ciudad de México" },
    { title: "3M Santa Fe", detail: "Acabados · Corporativo", project: "3M Santa Fe" },
    { title: "EGADE Business School — Tec de Monterrey Campus Santa Fe", detail: "Acabados · Educación", project: "EGADE Business School" },
    { title: "Museo Soumaya Plaza Loreto", detail: "Acabados · Museografía", project: "Museo Soumaya Plaza Loreto" },
    { title: "Museo de la Ciudad de México", detail: "Acabados · Museografía", project: "Museo de la Ciudad de México" },
    { title: "Obras UNAM / MUAC y edificación residencial", detail: "Colonia Del Valle" }
  ],
  "Estado de México": [
    { title: "FEMSA Pilares — Toluca", detail: "Plantas industriales · Obra civil", project: "Naves Industriales Toluca" },
    { title: "Capilla Universidad Anáhuac — Interlomas", detail: "Acabados · Educación", project: "Capilla Universidad Anáhuac Interlomas" },
    { title: "Infraestructura municipal y cubiertas Arcotecho", detail: "Preparatorias Oficiales 92 y 96 · CBTA 35 · Primaria Jesús Reyes Heroles", project: "Infraestructura Municipal y Educativa" },
    { title: "Pavimentación de vialidades", detail: "Calle Norte 11 · Calle Norte 20 y otras vías", project: "Rehabilitación de Vialidades" }
  ],
  "Nuevo León": [
    { title: "Fiesta Americana Monterrey — Live Aqua", detail: "Acabados · Hotelería", project: "Fiesta Americana Monterrey · Live Aqua" },
    { title: "Hospital San José Monterrey — TecSalud", detail: "Acabados · Salud", project: "Hospital San José Monterrey" },
    { title: "Casa Sorteo TEC Monterrey 179", detail: "Acabados · Residencial", project: "Casa Sorteo TEC 179" }
  ],
  "Jalisco": [
    { title: "Hotel Marriott AC Guadalajara", detail: "Acabados · Hotelería", project: "Hotel Marriott AC Guadalajara" },
    { title: "Casa Sorteo TEC Guadalajara 181", detail: "Acabados · Residencial", project: "Casa Sorteo TEC 181" }
  ],
  "San Luis Potosí": [
    { title: "Fiesta Americana San Luis Potosí", detail: "Acabados · Hotelería", project: "Fiesta Americana San Luis Potosí" }
  ],
  "Aguascalientes": [
    { title: "Parque Fotovoltaico Los Cuervos", detail: "Construcción · Energía e infraestructura", project: "Parque Fotovoltaico Los Cuervos" },
    { title: "Subestación de potencia y subestación elevadora", detail: "Infraestructura eléctrica", project: "Parque Fotovoltaico Los Cuervos" }
  ],
  "Coahuila": [
    { title: "Parque Industrial Piedras Negras", detail: "Plantas industriales · Piedras Negras", project: "Parque Industrial Piedras Negras" }
  ],
  "Baja California Sur": [
    { title: "Fiesta Americana Los Cabos", detail: "Proyecto registrado" }
  ],
  "Sonora": [
    { title: "Sonora Grill Hermosillo", detail: "Proyecto registrado" }
  ],
  "Sinaloa": [
    { title: "Fiesta Americana Los Mochis", detail: "Proyecto registrado" }
  ],
  "Nayarit": [
    { title: "Hotel W Punta Mita", detail: "Proyecto registrado" }
  ],
  "Guanajuato": [
    { title: "Banco Famsa", detail: "Proyecto registrado" }
  ],
  "Querétaro": [
    { title: "AC Hotel by Marriott Querétaro Antea", detail: "Proyecto registrado" }
  ],
  "Guerrero": [
    { title: "Departamentos Mayan Suites", detail: "Proyecto registrado" }
  ],
  "Puebla": [
    { title: "Colegio Montessori Las Cumbres", detail: "Proyecto registrado" }
  ],
  "Oaxaca": [
    { title: "Camino Real Huatulco", detail: "Proyecto registrado" }
  ],
  "Veracruz": [
    { title: "Fiesta Americana Boca del Rio", detail: "Proyecto registrado" }
  ],
  "Chiapas": [
    { title: "Casino Bingo Tuxtla", detail: "Proyecto registrado" },
    { title: "Sucursal Bancomer", detail: "Proyecto registrado" }
  ],
  "Tabasco": [
    { title: "Casino Bingo", detail: "Proyecto registrado" }
  ],
  "Yucatán": [
    { title: "Casino Life Mérida", detail: "Acabados · Comercial" }
  ],
  "Quintana Roo": [
    { title: "Hotel Condesa Cancún", detail: "Hotelería · Cancún" }
  ],
  "Morelos": [
    { title: "Residencial Burgos", detail: "Proyecto registrado" },
    { title: "Sucursal Dominos", detail: "Proyecto registrado" }
  ]
};

const unworkedStates = [
  { name: "Baja California Norte", mapName: "Baja California" },
  { name: "Colima", mapName: "Colima" },
  { name: "Durango", mapName: "Durango" },
  { name: "Chihuahua", mapName: "Chihuahua" },
  { name: "Tlaxcala", mapName: "Tlaxcala" },
  { name: "Tamaulipas", mapName: "Tamaulipas" },
  { name: "Michoacán", mapName: "Michoacán" },
  { name: "Campeche", mapName: "Campeche" }
];

function getSvgPathCentroid(path) {
  const tokens = path.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [];
  const rings = [];
  let command = null;
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let ring = [];

  for (let index = 0; index < tokens.length;) {
    if (/^[a-zA-Z]$/.test(tokens[index])) {
      command = tokens[index++];
      if (command.toLowerCase() === "z") {
        if (ring.length > 2) rings.push(ring);
        ring = [];
        x = startX;
        y = startY;
        command = null;
      }
      continue;
    }

    const nextX = Number(tokens[index++]);
    const nextY = Number(tokens[index++]);
    if (!command || !Number.isFinite(nextX) || !Number.isFinite(nextY)) continue;

    if (command.toLowerCase() === "m") {
      x = command === "m" ? x + nextX : nextX;
      y = command === "m" ? y + nextY : nextY;
      if (ring.length > 2) rings.push(ring);
      startX = x;
      startY = y;
      ring = [{ x, y }];
      command = command === "m" ? "l" : "L";
    } else if (command.toLowerCase() === "l") {
      x = command === "l" ? x + nextX : nextX;
      y = command === "l" ? y + nextY : nextY;
      ring.push({ x, y });
    }
  }

  if (ring.length > 2) rings.push(ring);

  let totalArea = 0;
  let weightedX = 0;
  let weightedY = 0;
  rings.forEach(points => {
    let twiceArea = 0;
    let centroidX = 0;
    let centroidY = 0;
    points.forEach((point, index) => {
      const next = points[(index + 1) % points.length];
      const cross = point.x * next.y - next.x * point.y;
      twiceArea += cross;
      centroidX += (point.x + next.x) * cross;
      centroidY += (point.y + next.y) * cross;
    });
    const area = twiceArea / 2;
    if (Math.abs(area) < 0.001) return;
    weightedX += (centroidX / (3 * twiceArea)) * area;
    weightedY += (centroidY / (3 * twiceArea)) * area;
    totalArea += area;
  });

  if (Math.abs(totalArea) < 0.001) return { x: 0, y: 0 };
  return { x: weightedX / totalArea, y: weightedY / totalArea };
}

const stateNameAliases = {
  "Mexico City": "Ciudad de México",
  "México": "Estado de México"
};
const mexicoStates = mexicoMap.locations.map(state => ({
  ...state,
  name: stateNameAliases[state.name] || state.name,
  marker: getSvgPathCentroid(state.path)
}));

function NationalCoverageMap({ selectedState, onSelectState, onOpenProject }) {
  const activeStateNames = Object.keys(coverageStates);
  const activeState = selectedState ? coverageStates[selectedState] : null;
  const unworkedStateNames = unworkedStates.map(state => state.name);
  const selectedUnworkedState = unworkedStateNames.includes(selectedState);

  return (
    <div className="coverage-layout" key="coverage-map">
      <div className="coverage-map-wrap">
        <svg className="mexico-map" viewBox={mexicoMap.viewBox} role="img" aria-label="Mapa de cobertura de NETCARP en México">
          {mexicoStates.map(state => {
            const active = activeStateNames.includes(state.name);
            const unworked = unworkedStates.find(item => item.mapName === state.name);
            const canSelect = active && !unworked;
            const selected = selectedState === state.name ||
              (unworked && selectedState === unworked.name);
            return (
              <path
                key={state.id}
                d={state.path}
                className={`mexico-state ${unworked ? "unworked" : active ? "has-project" : "black"} ${selected ? "selected" : ""}`}
                onClick={canSelect ? () => onSelectState(state.name) : undefined}
                role={canSelect ? "button" : undefined}
                tabIndex={canSelect ? 0 : undefined}
                onKeyDown={canSelect ? event => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelectState(state.name);
                  }
                } : undefined}
                aria-label={`${unworked ? unworked.name : state.name}${active ? ", presencia NETCARP" : unworked ? ", sin registros de trabajo" : ""}`}
                aria-pressed={canSelect ? selected : undefined}
              >
                <title>{unworked ? unworked.name : state.name}{active ? " — Presencia NETCARP" : unworked ? " — Sin registros de trabajo" : ""}</title>
              </path>
            );
          })}
          {mexicoStates
            .filter(state => activeStateNames.includes(state.name))
            .map(state => (
              <g
                key={state.name}
                className="state-marker"
                transform={`translate(${state.marker.x} ${state.marker.y})`}
                onClick={() => onSelectState(state.name)}
                onKeyDown={event => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelectState(state.name);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Ver cobertura en ${state.name}`}
                aria-pressed={selectedState === state.name}
              >
                <title>Ver cobertura en {state.name}</title>
                <circle r="5" />
                <circle r="10" className="marker-ring" />
              </g>
            ))}
        </svg>

      </div>
      <aside className="coverage-panel" aria-live="polite">
        {!activeState ? (
          <>
            <h3 className="coverage-stat">Presencia activa en <strong>más de 20 estados</strong></h3>
          </>
        ) : selectedUnworkedState ? (
          <>
            <span className="coverage-kicker">Cobertura / Estado sin registros</span>
            <h3>{selectedState}</h3>
            <p>NETCARP no cuenta con proyectos registrados en esta entidad.</p>
            <button className="coverage-back" type="button" onClick={() => onSelectState(null)}>Ver cobertura completa</button>
          </>
        ) : (
          <>
            <span className="coverage-kicker">Cobertura / Estado activo</span>
            <h3>{selectedState}</h3>
            <div className="coverage-project-list">
              {activeState.map(item => (
                <button
                  type="button"
                  key={`${item.title}-${item.detail}`}
                  className={item.project ? "is-project" : ""}
                  onClick={() => item.project && onOpenProject(item.project)}
                  disabled={!item.project}
                >
                  <span>{item.detail}</span>
                  <strong>{item.title}</strong>
                  {item.project && <b aria-hidden="true">↗</b>}
                </button>
              ))}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function Projects({ division, subcategory, onSubcategoryChange, isServiceModalOpen, onCloseServiceModal }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const [expandedImage, setExpandedImage] = useState(null);
  const [selectedState, setSelectedState] = useState(null);

  useEffect(() => {
    if (!expandedImage) return undefined;
    const handleKey = event => {
      if (event.key === "Escape") setExpandedImage(null);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [expandedImage]);

  useEffect(() => {
    if (!isServiceModalOpen) return undefined;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const handleKey = event => {
      if (event.key === "Escape" && !document.querySelector(".modal.open") && !document.querySelector(".lightbox")) {
        onCloseServiceModal();
      }
    };

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [isServiceModalOpen, onCloseServiceModal]);

  const filteredProjects = projects.filter(project => {
    const matchesDivision = division === "Todos" || project.division === division || project.extraFilters?.includes(division);
    const matchesSubcategory = subcategory === "Todos" || project.subcategory === subcategory;
    return matchesDivision && matchesSubcategory;
  });

  const openCoverageProject = projectTitle => {
    const project = projects.find(item =>
      item.title === projectTitle ||
      projectTitle.includes(item.title) ||
      item.title.includes(projectTitle)
    );
    if (project) setSelectedProject(project);
  };

  const projectContent = (
    <section className="projects section" id="proyectos">
      <div className="projects-head">
        <div><h2 id="projects-dialog-heading">{division !== "Todos" ? `Proyectos de ${division}` : "Proyectos"}</h2></div>
      </div>
      <div className="filter-level-two" aria-label="Subcategorías">
        {subcategories[division]?.length > 0 && (
          <>
            <button className={subcategory === "Todos" ? "active" : ""} onClick={() => onSubcategoryChange("Todos")}>Todos</button>
            {subcategories[division].map(value => (
              <button key={value} className={subcategory === value ? "active" : ""} onClick={() => onSubcategoryChange(value)}>{value}</button>
            ))}
          </>
        )}
      </div>
      <div className={`project-grid ${["Construcción", "Remodelación", "Plantas industriales"].includes(division) ? "project-grid-two-column" : ""}`} key={`${division}-${subcategory}`}>
        {filteredProjects.map((project, index) => (
          <article
            className="project-card"
            key={project.title}
            tabIndex="0"
            role="button"
            aria-label={`Abrir caso de estudio ${project.title}`}
            onClick={() => setSelectedProject(project)}
            onKeyDown={event => {
              if (event.key === "Enter" || event.key === " ") setSelectedProject(project);
            }}
          >
            <div className="project-image">
              <SmartImage src={project.main} alt={project.title} loading={index < 3 ? "eager" : "lazy"} />
            </div>
            <div className="project-meta">
              <h3>{project.title}</h3>
              <span>{project.location}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );

  return (
    <>
      <section className="coverage-section section" id="cobertura">
        <div className="coverage-head"><h2>Cobertura Nacional</h2></div>
        <NationalCoverageMap
          selectedState={selectedState}
          onSelectState={setSelectedState}
          onOpenProject={openCoverageProject}
        />
      </section>
      {isServiceModalOpen && (
        <div
          className="projects-modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) onCloseServiceModal();
          }}
        >
          <div className="projects-modal-window" role="dialog" aria-modal="true" aria-labelledby="projects-dialog-heading">
            <button className="projects-modal-close" type="button" aria-label="Cerrar proyectos" autoFocus onClick={onCloseServiceModal}>×</button>
            {projectContent}
          </div>
        </div>
      )}
      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onExpand={(src, alt) => setExpandedImage({ src, alt })}
      />
      {expandedImage && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={expandedImage.alt}
          onMouseDown={event => {
            if (event.target === event.currentTarget) setExpandedImage(null);
          }}
        >
          <button className="lightbox-close" type="button" aria-label="Cerrar imagen" onClick={() => setExpandedImage(null)}>×</button>
          <SmartImage className="smart-image-lightbox" src={expandedImage.src} alt={expandedImage.alt} loading="eager" />
        </div>
      )}
    </>
  );
}

const commercialRelations = [
  { name: "ARENA Ciudad de México", style: "arena", image: "marcas/arena-cdmx.png" },
  { name: "SHERATON María Isabel", style: "sheraton", image: "marcas/sheraton.png" },
  { name: "UNAM", sub: "Universidad Nacional Autónoma de México", style: "unam", image: "marcas/unam.png" },
  { name: "Universidad Anáhuac", style: "anahuac", image: "marcas/Anahuac.png" },
  { name: "Alsea", style: "alsea", image: "marcas/alsea.png" },
  { name: "Tecnológico de Monterrey", style: "tec", image: "marcas/TEC-Monterrey.png" },
  { name: "Museo Soumaya", style: "soumaya", image: "marcas/Museo-Soumaya.png" },
  { name: "CIRSA México", style: "cirsa", image: "marcas/cirsa.png" },
  { name: "Prodiel", style: "prodiel", image: "marcas/prodiel.png" },
  { name: "Fiesta Americana Hotels & Resorts", style: "fiesta", image: "marcas/fiestaAmericana-logo.png" },
  { name: "EGADE Business School", style: "egade", image: "marcas/egade-logo.png" },
  { name: "TecSalud — Hospital San José", style: "tecsalud", image: "marcas/Tec-Salud.png" },
  { name: "MUAC", sub: "Museo Universitario Arte Contemporáneo", style: "muac", image: "marcas/muaqc.png" },
  { name: "CASINO LIFE", sub: "", style: "casino", image: "marcas/CasinoLife.png" },
  { name: "BayWa r.e.", sub: "", style: "baywa", image: "marcas/BayWa.png" },
  { name: "SORTEO TEC", sub: "", style: "sorteo", image: "marcas/sorteoTec.png" },
  { name: "SIESA", sub: "", style: "siesa", image: "marcas/osiesa .png" },
  { name: "FIBRA HOTEL", sub: "MX", style: "fibra", image: "marcas/fibraHotel.png" },
  { name: "FEMSA", style: "femsa", image: "marcas/femsa.png" },
  { name: "Marriott", style: "marriott", image: "marcas/marriot.png" },
  { name: "Hilton", style: "hilton", image: "marcas/Hilton.png" }
];

function CommercialRelations() {
  return (
    <section className="relations section" aria-labelledby="relations-title">
      <div className="relations-carousel">
        <h2 id="relations-title" className="relations-title">Relaciones comerciales.</h2>
        <div className="relations-grid" aria-label="Empresas e instituciones relacionadas">
          <div className="relations-track">
            {[...commercialRelations, ...commercialRelations].map(({ name, sub, style, image }, index) => (
              <div className="relation-mark" key={`${name}-${index}`} aria-hidden={index >= commercialRelations.length}>
                {image ? (
                  <img className="relation-logo" src={getAsset(image)} alt={index < commercialRelations.length ? name : ""} loading="lazy" />
                ) : (
                  <div className={`relation-wordmark relation-${style}`} aria-label={name}>
                    <strong>{name}</strong>
                    {sub && <span>{sub}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const officeLocations = [
    {
      name: "CDMX",
      address: "Calle Amacuzac #20 Int. 5, Col. El Retoño, Iztapalapa, C.P. 09440",
      query: "Calle Amacuzac 20 Int. 5, El Retono, Iztapalapa, CDMX"
    },
    {
      name: "Monterrey",
      address: "Av. Manuel Gómez Morín 350 Int. PB6A-11, Col. Valle del Campestre, San Pedro Garza García, Nuevo León, C.P. 66265",
      query: "Av. Manuel Gomez Morin 350 Int. PB6A-11, Valle del Campestre, San Pedro Garza Garcia, Nuevo Leon"
    }
  ];
  const [selectedLocation, setSelectedLocation] = useState(officeLocations[0]);
  const [copiedEmail, setCopiedEmail] = useState("");

  const copyEmail = async email => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const input = document.createElement("textarea");
      input.value = email;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopiedEmail(email);
    window.setTimeout(() => setCopiedEmail(current => current === email ? "" : current), 1800);
  };

  const submitQuote = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`Solicitud de cotización — ${data.get("type")}`);
    const body = encodeURIComponent([
      `Nombre: ${data.get("name")}`,
      `Empresa: ${data.get("company") || "No indicada"}`,
      `Teléfono: ${data.get("phone")}`,
      `Correo: ${data.get("email")}`,
      `Tipo de proyecto: ${data.get("type")}`,
      "",
      "Descripción:",
      data.get("description")
    ].join("\n"));
    window.location.href = `mailto:netcarp@netcarp.com.mx?subject=${subject}&body=${body}`;
  };

  return (
    <section className="contact section" id="contacto">
      <div className="contact-grid">
        <div className="contact-copy">
          <p className="kicker">Nueva colaboración</p>
          <h2>Hablemos de<br />tu proyecto.</h2>
          <div className="office-cards">
            <article className="office-card">
              <div className="office-card-head">
                <strong>CDMX</strong>
              </div>
              <p>Calle Amacuzac #20 Int. 5<br />Col. El Retoño, Iztapalapa<br />C.P. 09440</p>
              <button type="button" className="location-link" onClick={() => setSelectedLocation(officeLocations[0])}>Ver ubicación <span>→</span></button>
            </article>
            <article className="office-card">
              <div className="office-card-head">
                <strong>Monterrey, N.L.</strong>
              </div>
              <p>Av. Manuel Gómez Morín 350 Int. PB6A-11<br />Col. Valle del Campestre<br />San Pedro Garza García, C.P. 66265</p>
              <button type="button" className="location-link" onClick={() => setSelectedLocation(officeLocations[1])}>Ver ubicación <span>→</span></button>
            </article>
          </div>
          <div className="contact-details-structured">
            <div className="contact-detail-block">
              <span>Teléfonos</span>
              <a href="tel:+525583744001">55 8374 4001</a>
              <a href="https://wa.me/525514523328" target="_blank" rel="noreferrer">55 1452 3328 · WhatsApp</a>
            </div>
            <div className="contact-detail-block">
              <span>Correos</span>
              {["netcarp@netcarp.com.mx", "netcarp@icloud.com"].map(email => (
                <div className="copy-email" key={email}>
                  <a href={`mailto:${email}`}>{email}</a>
                  <button type="button" onClick={() => copyEmail(email)} aria-label={`Copiar ${email}`}>
                    {copiedEmail === email ? "Copiado" : "Copiar"}
                  </button>
                </div>
              ))}
            </div>
            <div className="contact-detail-block">
              <span>Horario</span>
              <p>Lun–Vie 09:00–18:00</p>
            </div>
          </div>
        </div>
        <div className="contact-right">
          <form className="quote-form" onSubmit={submitQuote}>
            <label>Nombre<input name="name" required /></label>
            <label>Empresa<input name="company" /></label>
            <label>Teléfono<input name="phone" type="tel" required /></label>
            <label>Correo<input name="email" type="email" required /></label>
            <label>Tipo de proyecto
              <select name="type" required>
                <option value="">Seleccionar</option>
                <option>Construcción</option>
                <option>Acabados</option>
                <option>Remodelación</option>
                <option>Plantas industriales</option>
              </select>
            </label>
            <label className="full">Descripción<textarea name="description" rows="4" required /></label>
            <button className="primary-button full" type="submit">Enviar solicitud <span>↗</span></button>
          </form>
          <div className="map contact-map">
            
            <iframe
              key={selectedLocation.name}
              title={`Mapa NETCARP - ${selectedLocation.name}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${encodeURIComponent(selectedLocation.query)}&z=16&output=embed`}
            />
          </div>
          <div className="map-location-bar" aria-label="Seleccionar ubicación">
              {officeLocations.map(location => (
                <button
                  type="button"
                  key={location.name}
                  className={selectedLocation.name === location.name ? "active" : ""}
                  onClick={() => setSelectedLocation(location)}
                >
                  {location.name}
                </button>
              ))}
              <span>{selectedLocation.address}</span>
            </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="footer-brand"><img src={getAsset("Netcarp-logo.png")} alt="NETCARP" /></div>
      <p>Inter+Carp S.A. de C.V.</p>
      <div className="socials">
        <a href="#" aria-label="Facebook">Facebook</a>
        <a href="#" aria-label="Instagram">Instagram</a>
      </div>
      <a className="back-top" href="#">Volver arriba ↑</a>
      <p className="copyright">© 2026. Todos los derechos reservados.</p>
    </footer>
  );
}

function FloatingContact() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("netcarp@netcarp.com.mx");
    } catch {
      const input = document.createElement("textarea");
      input.value = "netcarp@netcarp.com.mx";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const submitQuickContact = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent("Solicitud de cotización — NETCARP");
    const body = encodeURIComponent([
      `Nombre: ${data.get("name")}`,
      `Empresa: ${data.get("company") || "No indicada"}`,
      `Teléfono: ${data.get("phone")}`,
      `Correo: ${data.get("email")}`,
      `Tipo de proyecto: ${data.get("type")}`,
      "",
      "Descripción:",
      data.get("description")
    ].join("\n"));
    setSent(true);
    event.currentTarget.reset();
    window.location.href = `mailto:netcarp@netcarp.com.mx?subject=${subject}&body=${body}`;
  };

  return (
    <div className="floating-contact">
      {open && (
        <aside className="quick-contact-panel" aria-label="Contacto directo NETCARP">
          <div className="quick-contact-header">
            <div>
              <span>Contacto directo</span>
              <strong>NETCARP</strong>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar contacto">×</button>
          </div>
          <form className="quick-contact-form" onSubmit={submitQuickContact}>
            <label>
              Nombre
              <input name="name" required />
            </label>
            <label>
              Empresa
              <input name="company" />
            </label>
            <label>
              Teléfono
              <input name="phone" type="tel" required />
            </label>
            <label>
              Correo
              <input name="email" type="email" required />
            </label>
            <label>
              Tipo de proyecto
              <select name="type" required>
                <option value="">Seleccionar</option>
                <option>Construcción</option>
                <option>Acabados</option>
                <option>Remodelación</option>
                <option>Plantas industriales</option>
              </select>
            </label>
            <label>
              Descripción
              <textarea name="description" rows="3" required />
            </label>
            <button className="quick-contact-submit" type="submit">Enviar mensaje <span>↗</span></button>
            {sent && <p className="quick-contact-confirmation" role="status">Solicitud preparada para enviar.</p>}
          </form>
          <div className="quick-contact-footer">
            <a href="mailto:netcarp@netcarp.com.mx">netcarp@netcarp.com.mx</a>
            <button type="button" onClick={copyEmail}>{copied ? "¡Copiado!" : "Copiar"}</button>
          </div>
        </aside>
      )}
      <div className="floating-contact-dock" role="group" aria-label="Contacto NETCARP">
        <a
          className="contact-dock-action whatsapp-action"
          href="https://wa.me/525514523328?text=Hola%20NETCARP,%20me%20gustar%C3%ADa%20solicitar%20informaci%C3%B3n%20sobre%20un%20proyecto."
          target="_blank"
          rel="noreferrer"
          aria-label="Contactar a NETCARP por WhatsApp"
        >
          <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M16 3.5a12.3 12.3 0 0 0-10.6 18.5L4 28l6.2-1.3A12.5 12.5 0 1 0 16 3.5Z" />
            <path d="M11.2 10.1c-.4 0-.8.2-1 .6-.4.5-1.1 1.5-1.1 3.1s1.2 3.2 1.4 3.4c.2.3 2.4 3.8 5.9 5.1 2.9 1.1 3.5.9 4.1.8.6-.1 1.9-.8 2.2-1.6.3-.8.3-1.5.2-1.6-.1-.2-.4-.3-.8-.5l-2.5-1.2c-.3-.1-.6-.2-.8.2l-1 1.2c-.2.2-.4.3-.7.1a10 10 0 0 1-3-1.9 11 11 0 0 1-2-2.5c-.2-.4 0-.6.2-.8l.6-.8c.2-.2.3-.4.4-.7.1-.2 0-.5 0-.7l-1.1-2.6c-.3-.7-.6-.7-.9-.7Z" />
          </svg>
          <span className="contact-dock-label">WhatsApp</span>
        </a>
        <button
          className={`contact-dock-action email-action ${open ? "open" : ""}`}
          type="button"
          onClick={() => setOpen(value => !value)}
          aria-expanded={open}
          aria-label={open ? "Cerrar contacto por correo" : "Abrir contacto por correo"}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="1" />
            <path d="m4 7 8 6 8-6" />
          </svg>
          <span className="contact-dock-label">Correo</span>
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [division, setDivision] = useState("Todos");
  const [subcategory, setSubcategory] = useState("Todos");
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);

  const selectService = value => {
    setDivision(value);
    setSubcategory("Todos");
    setIsServiceModalOpen(true);
  };

  const openAllProjects = () => {
    setDivision("Todos");
    setSubcategory("Todos");
    setIsServiceModalOpen(true);
  };

  return (
    <>
      <BrandPreloader />
      <Navbar onOpenProjects={openAllProjects} />
      <main>
        <Hero onOpenProjects={openAllProjects} />
        <About />
        <Services onSelectDivision={selectService} />
        <Projects
          division={division}
          subcategory={subcategory}
          onSubcategoryChange={setSubcategory}
          isServiceModalOpen={isServiceModalOpen}
          onCloseServiceModal={() => setIsServiceModalOpen(false)}
        />
        <CommercialRelations />
        <Contact />
      </main>
      <Footer />
      <FloatingContact />
    </>
  );
}
