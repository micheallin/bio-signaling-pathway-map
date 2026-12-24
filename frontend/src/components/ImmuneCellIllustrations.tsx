"use client";

import React from "react";

/**
 * Publication-grade, NIH BioArt / BioRender-inspired shaded scientific vector illustrations
 * for all 12 core immune & target cells (centered at 0,0 within roughly -30..30).
 * 100% original vector artwork with anatomically accurate nuclear & organelle morphology.
 */
export function ImmuneCellGlyph({
  cellId,
  color,
  uid = "main",
}: {
  cellId: string;
  color: string;
  uid?: string;
}) {
  const p = `ba-${uid}-${cellId}`;

  switch (cellId) {
    case "dc":
      // Dendritic Cell: stellate branched dendrites, shaded cytoplasm, oval euchromatic nucleus, MHC/CD86 tips
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="38%" cy="34%" r="68%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="62%" stopColor="#fcd34d" />
              <stop offset="100%" stopColor="#d97706" />
            </radialGradient>
            <radialGradient id={`${p}-nuc`} cx="35%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#78350f" />
            </radialGradient>
          </defs>
          <path
            d="M0,-28 C3,-19 5,-14 9,-13 C14,-18 19,-22 23,-20 C24,-16 17,-10 13,-6 C19,-4 26,-1 27,3 C25,7 17,7 12,7 C15,13 20,20 17,23 C13,24 8,16 4,13 C2,19 0,27 -4,27 C-8,26 -8,17 -8,12 C-14,15 -21,19 -24,16 C-25,12 -17,7 -13,3 C-20,0 -27,-3 -27,-7 C-25,-11 -16,-10 -11,-9 C-14,-15 -18,-22 -14,-24 C-10,-25 -6,-17 -3,-13 C-2,-19 -3,-27 0,-28 Z"
            fill={`url(#${p}-cyto)`}
            stroke="#b45309"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Specular highlight */}
          <ellipse cx="-4" cy="-6" rx="8" ry="5" fill="#ffffff" opacity="0.35" transform="rotate(-20 -4 -6)" />
          {/* Oval bean-like nucleus */}
          <ellipse cx="0" cy="1" rx="8.5" ry="6.8" fill={`url(#${p}-nuc)`} stroke="#fef3c7" strokeWidth="0.9" />
          <circle cx="-2.5" cy="-1" r="2.2" fill="#f59e0b" opacity="0.45" />
          {/* Antigen-presenting vesicles */}
          <circle cx="9.5" cy="-3" r="1.8" fill="#ffffff" stroke="#b45309" strokeWidth="0.8" />
          <circle cx="-9" cy="6" r="1.6" fill="#ffffff" stroke="#b45309" strokeWidth="0.8" />
        </g>
      );

    case "macrophage":
      // Macrophage: ruffled ameboid pseudopodia, eccentric kidney nucleus, phagolysosome vacuoles
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="36%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#ccfbf1" />
              <stop offset="58%" stopColor="#5eead4" />
              <stop offset="100%" stopColor="#0f766e" />
            </radialGradient>
            <radialGradient id={`${p}-nuc`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#115e59" />
              <stop offset="100%" stopColor="#042f2e" />
            </radialGradient>
          </defs>
          <path
            d="M-21,-10 C-25,-18 -16,-25 -6,-22 C0,-26 11,-25 17,-18 C24,-15 27,-5 23,4 C26,13 18,23 8,21 C1,26 -10,25 -17,19 C-25,16 -27,5 -22,-2 C-24,-5 -23,-8 -21,-10 Z"
            fill={`url(#${p}-cyto)`}
            stroke="#0f766e"
            strokeWidth="1.5"
          />
          {/* Specular sheen */}
          <ellipse cx="-7" cy="-12" rx="9" ry="4.5" fill="#ffffff" opacity="0.4" transform="rotate(-18 -7 -12)" />
          {/* Eccentric kidney-shaped nucleus */}
          <path
            d="M-11,-9 C-16,-3 -14,9 -6,12 C0,14 5,10 5,5 C5,1 0,2 -1,-1 C-2,-5 4,-7 1,-10 C-3,-13 -8,-12 -11,-9 Z"
            fill={`url(#${p}-nuc)`}
            stroke="#99f6e4"
            strokeWidth="0.9"
          />
          {/* Phagosomes / Lysosomes */}
          <circle cx="11" cy="-6" r="4.2" fill="#f0fdfa" stroke="#0f766e" strokeWidth="1.1" />
          <circle cx="11.5" cy="-6" r="1.6" fill="#0d9488" opacity="0.7" />
          <circle cx="13" cy="6" r="3.2" fill="#e0f2fe" stroke="#0f766e" strokeWidth="1" />
          <circle cx="5" cy="13" r="2.2" fill="#fef3c7" stroke="#0f766e" strokeWidth="0.9" />
        </g>
      );

    case "neutrophil":
      // Neutrophil (PMN): round cell, classic 4-lobed segmented nucleus connected by chromatin strands, azurophilic granules
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#ffedd5" />
              <stop offset="64%" stopColor="#fdba74" />
              <stop offset="100%" stopColor="#ea580c" />
            </radialGradient>
            <radialGradient id={`${p}-nuc`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#9a3412" />
              <stop offset="100%" stopColor="#431407" />
            </radialGradient>
          </defs>
          <circle cx="0" cy="0" r="23" fill={`url(#${p}-cyto)`} stroke="#c2410c" strokeWidth="1.5" />
          <ellipse cx="-6" cy="-12" rx="9" ry="4.5" fill="#ffffff" opacity="0.42" transform="rotate(-15 -6 -12)" />
          {/* Multi-lobed chromatin bridges */}
          <path d="M-9,-6 Q0,-10 9,-6 Q12,2 4,9 Q-4,11 -10,4" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="-9" cy="-6" rx="5.4" ry="4.6" fill={`url(#${p}-nuc)`} />
          <ellipse cx="9" cy="-5" rx="5.2" ry="4.4" fill={`url(#${p}-nuc)`} />
          <ellipse cx="4" cy="9" rx="5.4" ry="4.6" fill={`url(#${p}-nuc)`} />
          <ellipse cx="-9" cy="6" rx="4.4" ry="3.8" fill={`url(#${p}-nuc)`} />
          {/* Azurophilic & specific granules */}
          {[[-14, -1], [0, -14], [15, 2], [12, 12], [-2, 16], [-14, 11], [2, 0]].map(([gx, gy], i) => (
            <circle key={i} cx={gx} cy={gy} r="1.45" fill="#9a3412" opacity="0.72" />
          ))}
        </g>
      );

    case "monocyte":
      // Monocyte: large smooth round leukocyte with classic large horseshoe/kidney-shaped nucleus
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#cffafe" />
              <stop offset="65%" stopColor="#67e8f9" />
              <stop offset="100%" stopColor="#0891b2" />
            </radialGradient>
            <radialGradient id={`${p}-nuc`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#155e75" />
              <stop offset="100%" stopColor="#083344" />
            </radialGradient>
          </defs>
          <circle cx="0" cy="0" r="23" fill={`url(#${p}-cyto)`} stroke="#0e7490" strokeWidth="1.5" />
          <ellipse cx="-6" cy="-12" rx="9" ry="4.5" fill="#ffffff" opacity="0.45" transform="rotate(-15 -6 -12)" />
          {/* Classic horseshoe/bean nucleus */}
          <path
            d="M-9,-12 C-17,-6 -16,9 -6,14 C2,17 12,12 12,5 C12,0 5,1 3,-3 C2,-8 10,-9 7,-13 C2,-16 -4,-15 -9,-12 Z"
            fill={`url(#${p}-nuc)`}
            stroke="#a5f3fc"
            strokeWidth="1"
          />
          {/* Fine cytoplasmic vacuoles */}
          <circle cx="11" cy="-8" r="2.2" fill="#ecfeff" opacity="0.85" />
          <circle cx="13" cy="11" r="1.8" fill="#ecfeff" opacity="0.8" />
        </g>
      );

    case "mast":
      // Mast Cell: densely packed metachromatic histamine/heparin granules + surface FcεRI-IgE hooks
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#fce7f3" />
              <stop offset="62%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#be185d" />
            </radialGradient>
          </defs>
          {/* Surface IgE-FcεRI Y-receptors */}
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <path d="M0,-22 L0,-26 M0,-26 L-2.6,-29 M0,-26 L2.6,-29" stroke="#db2777" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          ))}
          <circle cx="0" cy="0" r="22" fill={`url(#${p}-cyto)`} stroke="#9d174d" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="7.5" fill="#831843" opacity="0.55" />
          {/* Dense histamine granules */}
          {[
            [-11, -8], [10, -9], [-12, 6], [11, 7], [0, -14], [1, 14],
            [-6, 12], [13, -1], [-14, -1], [-5, -12], [6, -12], [7, 12], [-6, -2], [5, 3],
          ].map(([gx, gy], i) => (
            <circle key={i} cx={gx} cy={gy} r="2.7" fill="#9d174d" stroke="#fbcfe8" strokeWidth="0.6" />
          ))}
        </g>
      );

    case "nk":
      // NK Cell: Large Granular Lymphocyte (LGL) — eccentric round/indented nucleus + bright red Perforin/Granzyme cytotoxic granules + KAR/KIR stubs
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="34%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="62%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0369a1" />
            </radialGradient>
            <radialGradient id={`${p}-nuc`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#0c4a6e" />
            </radialGradient>
          </defs>
          {/* Activating (teal) & Inhibitory (red) surface receptor stubs */}
          <path d="M-21,-8 L-27,-11 M-22,2 L-28,3" stroke="#0f766e" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M21,-8 L27,-11 M22,2 L28,3" stroke="#dc2626" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="0" cy="0" r="22.5" fill={`url(#${p}-cyto)`} stroke="#0369a1" strokeWidth="1.5" />
          <ellipse cx="-6" cy="-12" rx="8.5" ry="4" fill="#ffffff" opacity="0.45" transform="rotate(-16 -6 -12)" />
          {/* Large slightly indented lymphoid nucleus */}
          <ellipse cx="-4.5" cy="-2" rx="11" ry="11.5" fill={`url(#${p}-nuc)`} stroke="#bae6fd" strokeWidth="0.9" />
          {/* Prominent red Perforin/Granzyme cytolytic granules */}
          {[
            [10, -7], [13, 0], [10, 7], [5, 12], [14, 7],
          ].map(([gx, gy], i) => (
            <circle key={i} cx={gx} cy={gy} r="2.7" fill="#ef4444" stroke="#ffffff" strokeWidth="0.8" />
          ))}
        </g>
      );

    case "b_cell":
      // B Cell: high nucleus-to-cytoplasm ratio + crisp Y-shaped surface BCR (mIgM/mIgD) antibodies
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#d1fae5" />
              <stop offset="65%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#047857" />
            </radialGradient>
            <radialGradient id={`${p}-nuc`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#065f46" />
              <stop offset="100%" stopColor="#022c22" />
            </radialGradient>
          </defs>
          {/* Classic Y-shaped surface BCRs */}
          {[-55, 0, 55, 130, -130].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <path d="M0,-20 L0,-25.5 M0,-25.5 L-3.8,-29.5 M0,-25.5 L3.8,-29.5" stroke="#059669" strokeWidth="1.9" strokeLinecap="round" />
            </g>
          ))}
          <circle cx="0" cy="0" r="20.5" fill={`url(#${p}-cyto)`} stroke="#047857" strokeWidth="1.5" />
          <circle cx="0" cy="1" r="13" fill={`url(#${p}-nuc)`} stroke="#a7f3d0" strokeWidth="0.9" />
          <ellipse cx="-4" cy="-4" rx="4.5" ry="2.5" fill="#ffffff" opacity="0.25" transform="rotate(-25 -4 -4)" />
        </g>
      );

    case "cd8_t":
      // CD8+ CTL: compact lymphocyte with dense chromatin nucleus, TCR/CD8 surface complexes & cytotoxic target crosshairs
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fee2e2" />
              <stop offset="62%" stopColor="#f87171" />
              <stop offset="100%" stopColor="#b91c1c" />
            </radialGradient>
            <radialGradient id={`${p}-nuc`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#991b1b" />
              <stop offset="100%" stopColor="#450a0a" />
            </radialGradient>
          </defs>
          {/* Surface TCR/CD8 receptors */}
          {[0, 90, 180, 270].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <path d="M-2,-21 L-2,-27 M2,-21 L2,-27" stroke="#dc2626" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          ))}
          <circle cx="0" cy="0" r="21.5" fill={`url(#${p}-cyto)`} stroke="#991b1b" strokeWidth="1.5" />
          <circle cx="-1" cy="0" r="13.2" fill={`url(#${p}-nuc)`} stroke="#fecaca" strokeWidth="0.9" />
          <ellipse cx="-5" cy="-5" rx="4.5" ry="2.5" fill="#ffffff" opacity="0.28" transform="rotate(-25 -5 -5)" />
          {/* Lytic granules */}
          <circle cx="14" cy="-6" r="2.2" fill="#fef08a" stroke="#b91c1c" strokeWidth="0.8" />
          <circle cx="15" cy="4" r="2.2" fill="#fef08a" stroke="#b91c1c" strokeWidth="0.8" />
        </g>
      );

    case "cd4_t":
      // CD4+ Helper T: classic lymphocyte with blue shaded nucleus, TCR/CD4/CD40L receptors, and glowing cytokine halo
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#dbeafe" />
              <stop offset="62%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </radialGradient>
            <radialGradient id={`${p}-nuc`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#1e40af" />
              <stop offset="100%" stopColor="#172554" />
            </radialGradient>
          </defs>
          {[35, 145, 215, 325].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <line x1="0" y1="-21" x2="0" y2="-26.5" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />
              <circle cx="0" cy="-27.5" r="2" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="0.8" />
            </g>
          ))}
          <circle cx="0" cy="0" r="21.5" fill={`url(#${p}-cyto)`} stroke="#1d4ed8" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="13.5" fill={`url(#${p}-nuc)`} stroke="#bfdbfe" strokeWidth="0.9" />
          <path d="M0,-6.5 L2,-1.5 L7,-1.5 L3,1.8 L4.5,6.8 L0,3.8 L-4.5,6.8 L-3,1.8 L-7,-1.5 L-2,-1.5 Z" fill="#ffffff" opacity="0.92" />
        </g>
      );

    case "treg":
      // Treg (FOXP3+): purple shaded lymphocyte with dashed regulatory aura, FOXP3+ pause core & CTLA-4/CD25 surface markers
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ede9fe" />
              <stop offset="62%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#6d28d9" />
            </radialGradient>
            <radialGradient id={`${p}-nuc`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#5b21b6" />
              <stop offset="100%" stopColor="#2e1065" />
            </radialGradient>
          </defs>
          <circle cx="0" cy="0" r="25.5" fill="none" stroke="#7c3aed" strokeWidth="1.3" strokeDasharray="4 3" opacity="0.7" />
          <circle cx="0" cy="0" r="21.5" fill={`url(#${p}-cyto)`} stroke="#6d28d9" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="13.5" fill={`url(#${p}-nuc)`} stroke="#ddd6fe" strokeWidth="0.9" />
          {/* Brake pause bars */}
          <rect x="-5.2" y="-5.5" width="3.6" height="11" rx="1.4" fill="#ffffff" />
          <rect x="1.6" y="-5.5" width="3.6" height="11" rx="1.4" fill="#ffffff" />
        </g>
      );

    case "mdsc":
      // MDSC: immature myeloid suppressor with characteristic ring/donut-shaped nucleus (PMN/M-MDSC hallmark)
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#f3e8ff" />
              <stop offset="62%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#6b21a8" />
            </radialGradient>
          </defs>
          <path
            d="M0,-24 L19,-13 C23,-6 23,6 19,13 L0,24 L-19,13 C-23,6 -23,-6 -19,-13 Z"
            fill={`url(#${p}-cyto)`}
            stroke="#6b21a8"
            strokeWidth="1.5"
          />
          <ellipse cx="-5" cy="-12" rx="8" ry="3.5" fill="#ffffff" opacity="0.4" transform="rotate(-15 -5 -12)" />
          {/* Hallmark ring-shaped immature myeloid nucleus */}
          <circle cx="0" cy="0" r="10" fill="none" stroke="#4c1d95" strokeWidth="5.2" />
          <circle cx="0" cy="0" r="10" fill="none" stroke="#e9d5ff" strokeWidth="1" strokeDasharray="3 4" />
        </g>
      );

    case "target_cell":
      // Target / Tumor Cell: pleomorphic irregular malignant contour, large hyperchromatic nucleolus, MHC-I (blue) + PD-L1 (red) shields
      return (
        <g>
          <defs>
            <radialGradient id={`${p}-cyto`} cx="36%" cy="32%" r="72%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="65%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#64748b" />
            </radialGradient>
            <radialGradient id={`${p}-nuc`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
          </defs>
          <path
            d="M-23,-10 L-10,-23 L13,-20 L25,-5 L19,16 L-2,24 L-21,14 Z"
            fill={`url(#${p}-cyto)`}
            stroke="#334155"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Irregular pleomorphic nucleus + dark nucleolus */}
          <ellipse cx="0" cy="1" rx="11.5" ry="9" fill={`url(#${p}-nuc)`} stroke="#e2e8f0" strokeWidth="0.9" />
          <circle cx="3" cy="-1" r="3.4" fill="#020617" />
          {/* Surface PD-L1 (red) & MHC-I (blue) tags */}
          <rect x="19" y="-11" width="8" height="4.5" rx="2" fill="#dc2626" stroke="#ffffff" strokeWidth="0.7" />
          <rect x="-27" y="-5" width="8" height="4.5" rx="2" fill="#2563eb" stroke="#ffffff" strokeWidth="0.7" />
        </g>
      );

    default:
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill={`${color}24`} stroke={color} strokeWidth="2" />
          <circle cx="0" cy="0" r="12" fill={color} opacity="0.86" />
        </g>
      );
  }
}
