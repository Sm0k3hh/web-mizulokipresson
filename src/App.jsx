/**
 * ============================================================================
 *  Mizuloki Press-on — Catálogo de uñas press-on (proyecto local, Vite + React)
 * ============================================================================
 *  Cómo correrlo:
 *    npm install
 *    npm run dev
 *  Abre lo que te indique la terminal (por defecto http://localhost:5173)
 *
 *  Qué es real y qué es mock todavía:
 *   - El catálogo y el "Panel Admin" funcionan con estado de React en
 *     memoria (useState). No hay conexión a MongoDB en este proyecto.
 *   - Cada producto tiene una GALERÍA de 3 imágenes. Hoy esas "imágenes"
 *     son marcos con forma de uña rellenos con degradados de CSS, no
 *     fotografías: no tengo una herramienta de generación de imágenes
 *     conectada, y tampoco use fotos de stock de otras marcas (son de
 *     terceros con derechos de autor, y esto es para tu negocio real).
 *     Cuando tengas fotos propias, reemplaza el array `imagenes` de cada
 *     producto en INITIAL_PRODUCTS por URLs reales (o rutas a /public) —
 *     el resto del diseño (galería, miniaturas, marco) sigue funcionando
 *     igual sea imagen real o degradado.
 *
 *  Próximo paso sugerido (cuando apruebes el diseño):
 *   1. Migrar esto a Next.js (App Router) para desplegar en Vercel.
 *   2. Crear /app/api/productos/route.js con GET/POST contra MongoDB Atlas.
 *   3. Cambiar el useState(INITIAL_PRODUCTS) por fetch('/api/productos').
 *   4. Subir imágenes a un storage (Vercel Blob / Cloudinary) y guardar
 *      solo la URL en Mongo.
 * ============================================================================
 */

import React, { useState, useRef, useEffect, useMemo } from "react";
import { Sparkles, ImagePlus, Check, ShoppingBag, Settings2, X } from "lucide-react";

/* ----------------------------------------------------------------------- */
/*  TOKENS — paleta de marca en un solo lugar                              */
/* ----------------------------------------------------------------------- */
const TOKENS = {
  bg: "#E7E6F7",
  nav: "#E3D0D8",
  btn: "#AEA3B0",
  ink: "#111111",
  onBtn: "#FFFFFF",
  plum: "#5B3A52",
  gold: "#C9A268",
};

/* ----------------------------------------------------------------------- */
/*  DATA MOCK — reemplazar por datos de MongoDB más adelante.              */
/*  Cada producto trae `imagenes`: arreglo de 3 variantes para la galería. */
/* ----------------------------------------------------------------------- */
const INITIAL_PRODUCTS = [
  {
    id: 1,
    nombre: "Cuarzo Rosa",
    descripcion: "Set almond nude con brillo perlado y micro-glitter en la base.",
    valor: 12990,
    estado: true,
    imagenes: [
      "linear-gradient(160deg,#f3d9df 0%,#c98fa0 55%,#8a5468 100%)",
      "linear-gradient(200deg,#fbe6ea 0%,#d79fb0 60%,#7a4a5c 100%)",
      "linear-gradient(120deg,#e9c9d2 0%,#b97b91 55%,#6e3f52 100%)",
    ],
  },
  {
    id: 2,
    nombre: "Negro Mate",
    descripcion: "Coffin nail negro mate con línea francesa dorada al filo.",
    valor: 13990,
    estado: true,
    imagenes: [
      "linear-gradient(160deg,#3a3a3a 0%,#1a1a1a 60%,#000 100%)",
      "linear-gradient(200deg,#4a4a4a 0%,#232323 60%,#050505 100%)",
      "linear-gradient(120deg,#2e2e2e 0%,#101010 55%,#000 100%)",
    ],
  },
  {
    id: 3,
    nombre: "Chrome Lila",
    descripcion: "Efecto cromado espejo en tono lila, incluye kit de postura.",
    valor: 14990,
    estado: true,
    imagenes: [
      "linear-gradient(160deg,#d8cef0 0%,#a68fd6 55%,#6a4fa0 100%)",
      "linear-gradient(200deg,#e4dcf7 0%,#b8a2e6 60%,#7c58b8 100%)",
      "linear-gradient(120deg,#cabdf0 0%,#9678d6 55%,#5c3d90 100%)",
    ],
  },
  {
    id: 4,
    nombre: "Terracota Mármol",
    descripcion: "Vetas de mármol sobre base terracota, acabado semi-brillo.",
    valor: 13490,
    estado: true,
    imagenes: [
      "linear-gradient(160deg,#e7c4a8 0%,#c9855a 55%,#8a5030 100%)",
      "linear-gradient(200deg,#f0d5bb 0%,#d69869 60%,#9a5c34 100%)",
      "linear-gradient(120deg,#dcb495 0%,#bb744a 55%,#7a4526 100%)",
    ],
  },
  {
    id: 5,
    nombre: "Baby Boomer",
    descripcion: "Degradado clásico francés suavizado, largo almendra corto.",
    valor: 11990,
    estado: true,
    imagenes: [
      "linear-gradient(160deg,#fdf6f0 0%,#f2d9c9 60%,#e3b79c 100%)",
      "linear-gradient(200deg,#fffaf6 0%,#f7e2d4 60%,#eac2a8 100%)",
      "linear-gradient(120deg,#faf1ea 0%,#eccdb8 55%,#d9a988 100%)",
    ],
  },
  {
    id: 6,
    nombre: "Verde Esmeralda",
    descripcion: "Esmalte joya con foil dorado irregular, ideal manos largas.",
    valor: 14490,
    estado: true,
    imagenes: [
      "linear-gradient(160deg,#bfe3d0 0%,#4f9c76 55%,#215b3f 100%)",
      "linear-gradient(200deg,#cdeeda 0%,#63b088 60%,#2c6c49 100%)",
      "linear-gradient(120deg,#a9d8c0 0%,#3e8c66 55%,#194a32 100%)",
    ],
  },
];

/* ----------------------------------------------------------------------- */
/*  Formateador de moneda CLP (entero, sin decimales)                      */
/* ----------------------------------------------------------------------- */
const formatCLP = (valor) =>
  new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(Number(valor) || 0);

/* ----------------------------------------------------------------------- */
/*  Estilos globales (fuentes, keyframes, el "clip" de uña como firma      */
/*  visual del sitio).                                                     */
/* ----------------------------------------------------------------------- */
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,340;0,9..144,600;1,9..144,500&family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap');

      .garra-root { font-family: 'Inter', system-ui, sans-serif; color: ${TOKENS.ink}; background: ${TOKENS.bg}; }
      .font-display { font-family: 'Fraunces', serif; }
      .font-mono-ish { font-family: 'Space Grotesk', monospace; }

      /* Firma visual: marco con silueta de uña almendra/coffin. */
      .nail-frame {
        border-radius: 50% 50% 18% 18% / 62% 62% 14% 14%;
        overflow: hidden;
        position: relative;
      }
      .nail-frame::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(160deg, rgba(255,255,255,.35), transparent 45%);
        pointer-events: none;
      }

      .nail-thumb {
        border-radius: 50% 50% 30% 30% / 58% 58% 20% 20%;
      }

      /* Marquesina infinita del divisor entre hero y catálogo */
      @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      .marquee-track { display: flex; width: max-content; animation: marquee 22s linear infinite; }

      @media (prefers-reduced-motion: reduce) {
        .marquee-track { animation: none; }
      }

      .garra-root a:focus-visible,
      .garra-root button:focus-visible,
      .garra-root input:focus-visible,
      .garra-root textarea:focus-visible {
        outline: 2px solid ${TOKENS.plum};
        outline-offset: 2px;
      }
    `}</style>
  );
}

/* ----------------------------------------------------------------------- */
/*  Forma decorativa flotante para el parallax del hero.                   */
/* ----------------------------------------------------------------------- */
function FloatingNail({ style, depth, mouse, color }) {
  const translateX = mouse.x * depth;
  const translateY = mouse.y * depth;
  return (
    <div
      className="nail-frame absolute shadow-xl"
      style={{
        ...style,
        background: color,
        transform: `translate(${translateX}px, ${translateY}px) rotate(${style.rotate || 0}deg)`,
        transition: "transform 120ms ease-out",
      }}
    />
  );
}

/* ----------------------------------------------------------------------- */
/*  HERO — con parallax de motivo de uñas al mover el mouse                */
/* ----------------------------------------------------------------------- */
function Hero({ onVerCatalogo }) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const heroRef = useRef(null);

  const handleMouseMove = (e) => {
    const rect = heroRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setMouse({ x, y });
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setMouse({ x: 0, y: 0 })}
      className="relative overflow-hidden px-6 md:px-16 pt-16 pb-24 md:pt-24 md:pb-32"
      style={{ background: `linear-gradient(180deg, ${TOKENS.bg} 0%, #F1EDF9 100%)` }}
    >
      <FloatingNail depth={18} mouse={mouse} color={TOKENS.gold}
        style={{ width: 46, height: 90, top: "12%", left: "6%", rotate: -18, opacity: 0.85 }} />
      <FloatingNail depth={-14} mouse={mouse} color={TOKENS.plum}
        style={{ width: 34, height: 68, top: "62%", left: "14%", rotate: 10, opacity: 0.55 }} />
      <FloatingNail depth={24} mouse={mouse} color={TOKENS.btn}
        style={{ width: 40, height: 82, top: "20%", right: "10%", rotate: 22, opacity: 0.8 }} />
      <FloatingNail depth={-10} mouse={mouse} color={"#c98fa0"}
        style={{ width: 30, height: 60, top: "70%", right: "18%", rotate: -8, opacity: 0.6 }} />
      <FloatingNail depth={12} mouse={mouse} color={TOKENS.nav}
        style={{ width: 26, height: 52, top: "40%", right: "34%", rotate: 4, opacity: 0.7 }} />

      <div className="relative max-w-3xl mx-auto text-center">
        <p className="font-mono-ish tracking-[0.3em] text-xs md:text-sm mb-5" style={{ color: TOKENS.plum }}>
          PRESS-ON · HECHO PARA DURAR
        </p>
        <h1 className="font-display italic text-5xl md:text-7xl leading-[0.95] mb-6">
          Uñas que se
          <br />
          <span style={{ color: TOKENS.plum }}>ponen solas.</span>
        </h1>
        <p className="text-base md:text-lg max-w-xl mx-auto mb-9 opacity-80">
          Sets prediseñados con kit de postura y cuidado incluido. Elige tu diseño,
          pégalas en minutos y listo — sin salón, sin espera.
        </p>
        <button
          onClick={onVerCatalogo}
          className="px-8 py-3 rounded-full font-medium tracking-wide transition-transform hover:scale-[1.03] active:scale-95"
          style={{ background: TOKENS.btn, color: TOKENS.onBtn }}
        >
          Ver catálogo
        </button>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------- */
/*  Divisor con marquesina                                                  */
/* ----------------------------------------------------------------------- */
function MarqueeDivider() {
  const items = Array.from({ length: 8 }).flatMap((_, i) => [
    <span key={`t-${i}`} className="font-display italic text-lg md:text-xl px-4">
      Presiona · Pega · Brilla
    </span>,
    <Sparkles key={`s-${i}`} size={16} className="opacity-70" />,
  ]);
  return (
    <div className="overflow-hidden py-3" style={{ background: TOKENS.nav }}>
      <div className="marquee-track">
        <div className="flex items-center">{items}</div>
        <div className="flex items-center" aria-hidden="true">{items}</div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/*  Tarjeta de producto con GALERÍA (imagen grande + miniaturas)           */
/* ----------------------------------------------------------------------- */
function ProductCard({ producto }) {
  const [activa, setActiva] = useState(0);
  const imagenes = producto.imagenes?.length ? producto.imagenes : [producto.gradient];

  return (
    <article className="flex flex-col items-center text-center group">
      <div
        className="nail-frame w-full aspect-[3/5] mb-3 transition-transform duration-300 group-hover:-translate-y-1.5"
        style={{ background: imagenes[activa] }}
      />

      {imagenes.length > 1 && (
        <div className="flex items-center justify-center gap-2 mb-3">
          {imagenes.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiva(idx)}
              aria-label={`Ver imagen ${idx + 1} de ${producto.nombre}`}
              className="nail-thumb w-6 h-9 transition-transform"
              style={{
                background: img,
                outline: idx === activa ? `2px solid ${TOKENS.plum}` : "2px solid transparent",
                outlineOffset: 2,
                transform: idx === activa ? "scale(1.08)" : "scale(1)",
              }}
            />
          ))}
        </div>
      )}

      <h3 className="font-display text-xl mb-1">{producto.nombre}</h3>
      <p className="text-sm opacity-70 mb-3 max-w-[26ch]">{producto.descripcion}</p>
      <p className="font-mono-ish font-medium mb-4">{formatCLP(producto.valor)}</p>
      <button
        className="px-6 py-2 rounded-full text-sm font-medium transition-transform hover:scale-105 active:scale-95 inline-flex items-center gap-2"
        style={{ background: TOKENS.btn, color: TOKENS.onBtn }}
      >
        <ShoppingBag size={15} /> Agregar
      </button>
    </article>
  );
}

/* ----------------------------------------------------------------------- */
/*  Catálogo — lista solo productos con estado = habilitado                */
/* ----------------------------------------------------------------------- */
function Catalogo({ productos }) {
  const visibles = useMemo(() => productos.filter((p) => p.estado), [productos]);
  return (
    <section id="catalogo" className="px-6 md:px-16 py-20 max-w-6xl mx-auto">
      <div className="mb-12 text-center">
        <h2 className="font-display text-3xl md:text-4xl mb-2">Nuestros sets</h2>
        <p className="opacity-70">Cada set incluye 10 uñas, lima, palito de madera y adhesivo doble cara.</p>
      </div>
      {visibles.length === 0 ? (
        <p className="text-center opacity-60">Todavía no hay productos habilitados para mostrar.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-12">
          {visibles.map((p) => (
            <ProductCard key={p.id} producto={p} />
          ))}
        </div>
      )}
    </section>
  );
}

/* ----------------------------------------------------------------------- */
/*  Switch on/off reutilizable para el campo "Estado"                      */
/* ----------------------------------------------------------------------- */
function EstadoSwitch({ value, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
      className="inline-flex items-center gap-3"
    >
      <span
        className="w-11 h-6 rounded-full relative transition-colors"
        style={{ background: value ? TOKENS.plum : "#c9c4d6" }}
      >
        <span
          className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform"
          style={{ transform: value ? "translateX(22px)" : "translateX(2px)" }}
        />
      </span>
      <span className="text-sm font-medium">{value ? "Habilitado" : "Deshabilitado"}</span>
    </button>
  );
}

/* ----------------------------------------------------------------------- */
/*  PANEL ADMIN — formulario de creación de producto (multi-imagen).       */
/*  Hoy: guarda en el estado local. Mañana: fetch POST a /api/productos.   */
/* ----------------------------------------------------------------------- */
function PanelAdmin({ onCrear }) {
  const [nombre, setNombre] = useState("");
  const [valor, setValor] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [estado, setEstado] = useState(true);
  const [imagenes, setImagenes] = useState([]); // [{file, url}]
  const [mensaje, setMensaje] = useState(null);

  useEffect(() => {
    return () => imagenes.forEach((img) => URL.revokeObjectURL(img.url));
  }, [imagenes]);

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    const nuevas = files.map((file) => ({ file, url: URL.createObjectURL(file) }));
    setImagenes((prev) => [...prev, ...nuevas]);
  };

  const quitarImagen = (idx) => {
    setImagenes((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nombre.trim() || !valor) {
      setMensaje({ tipo: "error", texto: "Nombre y valor son obligatorios." });
      return;
    }

    // Si el usuario subió fotos reales, se usan esas URLs (blob local) para
    // la vista previa. Si no subió nada, cae a un degradado mock para que
    // la tarjeta no quede vacía.
    const fallback = [
      "linear-gradient(160deg,#f3d9df,#8a5468)",
      "linear-gradient(160deg,#d8cef0,#6a4fa0)",
      "linear-gradient(160deg,#e7c4a8,#8a5030)",
    ];
    const imagenesProducto = imagenes.length
      ? imagenes.map((img) => `url(${img.url}) center/cover`)
      : fallback;

    onCrear({
      id: Date.now(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      valor: Number(valor),
      estado,
      imagenes: imagenesProducto,
    });

    setMensaje({ tipo: "ok", texto: "Producto agregado ✓" });
    setNombre("");
    setValor("");
    setDescripcion("");
    setEstado(true);
    setImagenes([]);
    setTimeout(() => setMensaje(null), 3000);
  };

  return (
    <section className="px-6 md:px-16 py-16 max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="font-display text-3xl mb-1 flex items-center gap-2">
          <Settings2 size={26} /> Panel Admin
        </h2>
        <p className="opacity-70 text-sm">
          Formulario de creación de producto. Por ahora guarda en memoria; se conectará a MongoDB.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl p-6 md:p-8 space-y-5"
        style={{ background: "#F3F1FA", border: `1px solid ${TOKENS.nav}` }}
      >
        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="nombre">Nombre del producto</label>
          <input
            id="nombre"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Cuarzo Rosa"
            className="w-full px-4 py-2.5 rounded-xl bg-white outline-none"
            style={{ border: `1px solid ${TOKENS.nav}` }}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="valor">Valor (CLP)</label>
          <input
            id="valor"
            type="number"
            min="0"
            step="1"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="12990"
            className="w-full px-4 py-2.5 rounded-xl bg-white outline-none font-mono-ish"
            style={{ border: `1px solid ${TOKENS.nav}` }}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="descripcion">Descripción</label>
          <textarea
            id="descripcion"
            rows={3}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Set almond nude con brillo perlado..."
            className="w-full px-4 py-2.5 rounded-xl bg-white outline-none resize-none"
            style={{ border: `1px solid ${TOKENS.nav}` }}
          />
        </div>

        <div>
          <span className="block text-sm font-medium mb-1.5">Estado</span>
          <EstadoSwitch value={estado} onChange={setEstado} />
        </div>

        <div>
          <span className="block text-sm font-medium mb-1.5">Imágenes (puedes subir varias)</span>
          <label
            className="flex items-center justify-center gap-2 px-4 py-6 rounded-xl cursor-pointer text-sm"
            style={{ border: `1.5px dashed ${TOKENS.btn}`, color: TOKENS.plum }}
          >
            <ImagePlus size={18} />
            Haz clic para subir imágenes (png, jpg, webp)
            <input type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
          </label>

          {imagenes.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-3">
              {imagenes.map((img, idx) => (
                <div key={idx} className="relative">
                  <img src={img.url} alt="" className="w-16 h-16 object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => quitarImagen(idx)}
                    className="absolute -top-1.5 -right-1.5 rounded-full bg-white shadow p-0.5"
                    aria-label="Quitar imagen"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-full font-medium inline-flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] active:scale-95"
          style={{ background: TOKENS.btn, color: TOKENS.onBtn }}
        >
          <Check size={16} /> Guardar producto
        </button>

        {mensaje && (
          <p
            className="text-sm text-center"
            style={{ color: mensaje.tipo === "ok" ? "#2f7a4f" : "#b3413c" }}
          >
            {mensaje.texto}
          </p>
        )}
      </form>
    </section>
  );
}

/* ----------------------------------------------------------------------- */
/*  Navbar                                                                  */
/* ----------------------------------------------------------------------- */
function Navbar({ vista, setVista }) {
  const linkStyle = (activo) => ({
    color: TOKENS.ink,
    opacity: activo ? 1 : 0.55,
    borderBottom: activo ? `2px solid ${TOKENS.plum}` : "2px solid transparent",
  });
  return (
    <header
      className="sticky top-0 z-20 px-6 md:px-16 py-4 flex items-center justify-between backdrop-blur"
      style={{ background: `${TOKENS.nav}E6` }}
    >
      <span className="font-display italic text-2xl tracking-tight">Mizuloki</span>
      <nav className="flex items-center gap-6 text-sm font-medium">
        <button style={linkStyle(vista === "catalogo")} onClick={() => setVista("catalogo")}>
          Catálogo
        </button>
        <button style={linkStyle(vista === "admin")} onClick={() => setVista("admin")}>
          Panel Admin
        </button>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="px-6 md:px-16 py-10 text-center text-xs opacity-60">
      © {new Date().getFullYear()} Mizuloki Press-on — Uñas press-on hechas en Chile.
    </footer>
  );
}

/* ----------------------------------------------------------------------- */
/*  APP — componente raíz                                                   */
/* ----------------------------------------------------------------------- */
export default function App() {
  const [vista, setVista] = useState("catalogo");
  const [productos, setProductos] = useState(INITIAL_PRODUCTS);

  const handleCrearProducto = (nuevo) => {
    setProductos((prev) => [nuevo, ...prev]);
  };

  const irACatalogo = () => {
    setVista("catalogo");
    setTimeout(() => {
      document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  return (
    <div className="garra-root min-h-screen">
      <GlobalStyles />
      <Navbar vista={vista} setVista={setVista} />

      {vista === "catalogo" ? (
        <>
          <Hero onVerCatalogo={irACatalogo} />
          <MarqueeDivider />
          <Catalogo productos={productos} />
        </>
      ) : (
        <PanelAdmin onCrear={handleCrearProducto} />
      )}

      <Footer />
    </div>
  );
}
