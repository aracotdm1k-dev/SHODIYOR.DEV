/* ============================================================
   3-modul — Navigatsiya: SVG reja + Dijkstra eng qisqa yo'l.
   ============================================================ */

import { useEffect, useMemo, useState } from "react";
import { useApp } from "../store/AppProvider.jsx";
import { dijkstra, NAV_SCALE } from "../lib/dijkstra.js";

export default function NavPage({ navTarget }) {
  const { db } = useApp();
  const nav = db.nav;

  const points = useMemo(
    () => nav.nodes.filter((n) => n.kind === "room" || n.kind === "entrance"),
    [nav.nodes]
  );

  const [startId, setStartId] = useState(() => {
    const entrance = points.find((p) => p.kind === "entrance");
    return entrance ? entrance.id : points[0]?.id || "";
  });

  const [endId, setEndId] = useState(() => {
    const joy = new URLSearchParams(window.location.search).get("joy");
    return joy && points.some((p) => p.id === joy) ? joy : "n-kutubxona";
  });

  const [nonce, setNonce] = useState(0);

  /* Jadvaldan «xona qayerda?» bosilganda manzilni almashtirish */
  useEffect(() => {
    if (navTarget && navTarget.id) setEndId(navTarget.id);
  }, [navTarget]);

  const start = points.some((p) => p.id === startId) ? startId : points[0]?.id || "";
  const end = points.some((p) => p.id === endId) ? endId : points[points.length - 1]?.id || "";

  const route = useMemo(
    () => (start && end && start !== end ? dijkstra(nav, start, end) : null),
    // nonce — «Yo'lni ko'rsatish» tugmasi qayta hisoblashi uchun
    [nav, start, end, nonce]
  );

  const pos = useMemo(() => new Map(nav.nodes.map((n) => [n.id, n])), [nav.nodes]);
  const startName = pos.get(start)?.name || "";
  const endName = pos.get(end)?.name || "";

  const stopNames = route
    ? route.path
        .map((id) => pos.get(id))
        .filter((n) => n && n.kind !== "corridor")
        .map((n) => n.name)
    : [];

  return (
    <>
      <div className="pane-head">
        <h2>Maktab ichida navigatsiya</h2>
        <p>Ikki nuqta orasidagi eng qisqa yo'l — Dijkstra algoritmi bilan hisoblanadi.</p>
      </div>

      <div className="panel">
        <div className="row-controls">
          <label className="field">
            <span>Qayerdasiz?</span>
            <select value={start} onChange={(e) => setStartId(e.target.value)}>
              {points.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Qayerga?</span>
            <select value={end} onChange={(e) => setEndId(e.target.value)}>
              {points.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <button className="btn btn-primary" onClick={() => setNonce((n) => n + 1)}>
            Yo'lni ko'rsatish
          </button>

        </div>

        {start === end ? (
          <div className="alert">Boshlanish va manzil bir xil — boshqa xonani tanlang.</div>
        ) : !route ? (
          <div className="alert">Yo'l topilmadi: bu xonalar o'zaro bog'lanmagan.</div>
        ) : (
          <div className="alert is-ok">
            <b>{endName}</b> ga eng qisqa yo'l:{" "}
            <b>{Math.round(route.distance * NAV_SCALE)} metr</b> · {route.path.length - 1} qadam
            <br />
            <span className="hint">{stopNames.join(" → ")}</span>
          </div>
        )}

        <div className="map">
          <svg viewBox="0 0 1000 660" role="img" aria-label="Maktab rejasi">
            {nav.edges.map(([aId, bId]) => {
              const a = pos.get(aId);
              const b = pos.get(bId);
              if (!a || !b) return null;
              return (
                <line
                  key={aId + "-" + bId}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#ded6c5"
                  strokeWidth="9"
                  strokeLinecap="round"
                />
              );
            })}

            {route && route.path.length > 1 && (
              <polyline
                className="path-line"
                points={route.path
                  .map((id) => pos.get(id).x + "," + pos.get(id).y)
                  .join(" ")}
              />
            )}

            {nav.nodes.map((n) => {
              if (n.kind === "corridor") {
                return <circle key={n.id} cx={n.x} cy={n.y} r="4" fill="#cfc5b2" />;
              }

              const isStart = route && route.path[0] === n.id;
              const isEnd = route && route.path[route.path.length - 1] === n.id;
              const fill = isStart ? "#dbe9f8" : isEnd ? "#fbe4e1" : "#ffffff";
              const stroke = isStart ? "#2a5d9f" : isEnd ? "#b83a2f" : "#cfc6b4";
              const w = n.kind === "entrance" ? 170 : 112;

              return (
                <g
                  key={n.id}
                  className="room-box"
                  onClick={() => setEndId(n.id)}
                  role="button"
                  aria-label={n.name + " — manzil qilib tanlash"}
                >
                  <rect
                    x={n.x - w / 2}
                    y={n.y - 22}
                    width={w}
                    height="44"
                    rx="9"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="2"
                  />
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="600"
                    fill="#2a3631"
                  >
                    {n.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="map-legend">
          <span>
            <i className="dot dot-start" /> Siz shu yerdasiz
          </span>
          <span>
            <i className="dot dot-end" /> Manzil
          </span>
          <span>
            <i className="line-key" /> Eng qisqa yo'l
          </span>
        </div>
      </div>
    </>
  );
}
