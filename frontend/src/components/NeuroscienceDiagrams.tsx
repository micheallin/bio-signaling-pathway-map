"use client";

import React from "react";
import { useLanguage } from "@/lib/i18n";

/**
 * Tab 1: BioArt Excitatory Synapse, SNARE Vesicle Release & Post-Synaptic NMDAR/LTP Diagram
 */
export function SynapseLtpDiagram({
  onOpenPathway,
}: {
  onOpenPathway: (id: string) => void;
}) {
  const { pick } = useLanguage();
  return (
    <div
      className="imm-diag-card"
      style={{
        padding: 12,
        borderRadius: 14,
        border: "1px solid var(--border-subtle)",
        background: "#ffffff",
      }}
    >
      <svg
        viewBox="0 0 960 410"
        style={{ width: "100%", height: "auto", display: "block" }}
        role="img"
        aria-label="BioArt Excitatory Synapse & Post-Synaptic LTP Diagram"
      >
        <defs>
          <linearGradient id="preTermGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="100%" stopColor="#bae6fd" />
          </linearGradient>
          <linearGradient id="postSpineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ede9fe" />
            <stop offset="100%" stopColor="#ddd6fe" />
          </linearGradient>
          <marker id="nArrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#1e293b" />
          </marker>
        </defs>

        <rect x="0" y="0" width="960" height="410" rx="12" fill="#f8fafc" />
        <text x="18" y="24" fontSize="13" fontWeight="800" fill="#0f172a">
          {pick("興奮性突觸圖解：突觸前 SNARE 釋放 → 突觸後 AMPAR / NMDAR 長期增益 (LTP)", "Excitatory Synapse: Presynaptic SNARE Exocytosis → Post-Synaptic AMPAR / NMDAR LTP")}
        </text>

        {/* Presynaptic Axon Terminal */}
        <path
          d="M 270 34 L 270 72 C 210 88 188 148 250 162 L 710 162 C 772 148 750 88 690 72 L 690 34 Z"
          fill="url(#preTermGrad)"
          stroke="#1e293b"
          strokeWidth="2.4"
        />
        <text x="242" y="64" fontSize="11" fontWeight="800" fill="#0369a1">
          {pick("突觸前軸突末梢 Presynaptic Terminal", "Presynaptic Terminal")}
        </text>

        {/* Synaptic Vesicles (Glutamate) */}
        {[
          [385, 86], [435, 92], [485, 84], [460, 122], [532, 108],
        ].map(([vx, vy], i) => (
          <g key={i} transform={`translate(${vx}, ${vy})`}>
            <circle r="15" fill="#fef08a" stroke="#1e293b" strokeWidth="1.8" />
            <circle cx="-4" cy="-3" r="2.6" fill="#d97706" />
            <circle cx="4" cy="-2" r="2.6" fill="#d97706" />
            <circle cx="0" cy="4" r="2.6" fill="#d97706" />
          </g>
        ))}

        {/* Fusing SNARE Vesicle */}
        <g
          transform="translate(470, 158)"
          style={{ cursor: "pointer" }}
          onClick={() => onOpenPathway("vesicle_trafficking")}
        >
          <path d="M -16 4 C -16 -14 16 -14 16 4" fill="#fef08a" stroke="#1e293b" strokeWidth="2" />
          <text x="32" y="-6" fontSize="10" fontWeight="800" fill="#0f172a">
            SNARE (VAMP2/SNAP25)
          </text>
        </g>

        {/* Presynaptic VGCC Calcium Channel */}
        <g transform="translate(268, 156)">
          <rect x="-12" y="-12" width="24" height="24" rx="6" fill="#0284c7" stroke="#1e293b" strokeWidth="1.8" />
          <text x="0" y="3" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">Ca²⁺</text>
          <text x="-52" y="-14" fontSize="10" fontWeight="700" fill="#0369a1">VGCC</text>
        </g>

        {/* Clathrin Recycling Endocytosis */}
        <g
          transform="translate(670, 134)"
          style={{ cursor: "pointer" }}
          onClick={() => onOpenPathway("vesicle_trafficking")}
        >
          <circle r="14" fill="#e0e7ff" stroke="#1e293b" strokeWidth="1.8" strokeDasharray="4 2" />
          <text x="20" y="4" fontSize="9.5" fontWeight="700" fill="#3730a3">Clathrin / Dynamin</text>
        </g>

        {/* Synaptic Cleft + Glutamate molecules */}
        <text x="42" y="196" fontSize="10.5" fontWeight="700" fill="#64748b">
          {pick("突觸間隙 Synaptic Cleft (Glutamate)", "Synaptic Cleft (Glutamate)")}
        </text>
        {[350, 395, 445, 480, 520, 560, 600].map((gx, i) => (
          <circle key={i} cx={gx} cy={184 + (i % 2) * 14} r="4" fill="#f59e0b" stroke="#1e293b" strokeWidth="1" />
        ))}

        {/* Postsynaptic Dendritic Spine */}
        <path
          d="M 130 226 L 830 226 C 858 226 870 250 870 282 L 870 392 L 90 392 L 90 282 C 90 250 102 226 130 226 Z"
          fill="url(#postSpineGrad)"
          stroke="#1e293b"
          strokeWidth="2.4"
        />
        <text x="114" y="252" fontSize="11" fontWeight="800" fill="#4c1d95">
          {pick("突觸後樹突棘 Postsynaptic Spine", "Postsynaptic Dendritic Spine")}
        </text>

        {/* BioArt AMPAR Channel */}
        <g transform="translate(335, 226)">
          <rect x="-24" y="-18" width="18" height="38" rx="6" fill="#0ea5e9" stroke="#1e293b" strokeWidth="1.8" />
          <rect x="6" y="-18" width="18" height="38" rx="6" fill="#0ea5e9" stroke="#1e293b" strokeWidth="1.8" />
          <text x="0" y="-24" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0369a1">AMPAR (Na⁺)</text>
          <path d="M 0 -14 L 0 34" stroke="#0284c7" strokeWidth="2.2" markerEnd="url(#nArrow)" />
        </g>

        {/* BioArt NMDAR Channel with Mg2+ plug */}
        <g
          transform="translate(535, 226)"
          style={{ cursor: "pointer" }}
          onClick={() => onOpenPathway("lipid_phosphoinositide")}
        >
          <rect x="-26" y="-20" width="20" height="42" rx="7" fill="#7c3aed" stroke="#1e293b" strokeWidth="1.8" />
          <rect x="6" y="-20" width="20" height="42" rx="7" fill="#7c3aed" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="0" cy="-2" r="8" fill="#fca5a5" stroke="#1e293b" strokeWidth="1.4" />
          <text x="0" y="1.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#7f1d1d">Mg²⁺</text>
          <text x="0" y="-26" textAnchor="middle" fontSize="11" fontWeight="800" fill="#5b21b6">NMDAR (Ca²⁺)</text>
          <path d="M 0 12 L 0 42" stroke="#7c3aed" strokeWidth="2.4" markerEnd="url(#nArrow)" />
        </g>

        {/* PSD-95 Scaffold */}
        <rect x="290" y="264" width="320" height="22" rx="8" fill="#c4b5fd" stroke="#1e293b" strokeWidth="1.6" />
        <text x="450" y="279" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#2e1065">
          PSD-95 突觸後緻密區支架 (Postsynaptic Density)
        </text>

        {/* Downstream CaM -> CaMKII -> ERK/CREB -> LTP */}
        <g
          transform="translate(535, 314)"
          style={{ cursor: "pointer" }}
          onClick={() => onOpenPathway("lipid_phosphoinositide")}
        >
          <rect x="-66" y="-15" width="132" height="30" rx="15" fill="#fef3c7" stroke="#1e293b" strokeWidth="1.8" />
          <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="800" fill="#78350f">Ca²⁺ → CaM → CaMKII</text>
        </g>

        <path d="M 601 314 L 664 314" stroke="#1e293b" strokeWidth="2" markerEnd="url(#nArrow)" />
        <g
          transform="translate(748, 314)"
          style={{ cursor: "pointer" }}
          onClick={() => onOpenPathway("egfr_mapk")}
        >
          <rect x="-78" y="-15" width="156" height="30" rx="15" fill="#dcfce7" stroke="#1e293b" strokeWidth="1.8" />
          <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="800" fill="#14532d">ERK → CREB (BDNF)</text>
        </g>

        <path d="M 469 314 L 395 314" stroke="#1e293b" strokeWidth="2" markerEnd="url(#nArrow)" />
        <g
          transform="translate(278, 314)"
          style={{ cursor: "pointer" }}
          onClick={() => onOpenPathway("cytoskeleton")}
        >
          <rect x="-108" y="-15" width="216" height="30" rx="15" fill="#ffedd5" stroke="#1e293b" strokeWidth="1.8" />
          <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c2d12">
            {pick("Actin 樹突棘膨大 ＋ GluA1 上膜", "Actin Spine Growth + GluA1")}
          </text>
        </g>

        <rect x="330" y="350" width="300" height="30" rx="8" fill="#ffffff" stroke="#4c1d95" strokeWidth="1.8" strokeDasharray="6 4" />
        <text x="480" y="369" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4c1d95">
          {pick("長期增益 LTP：學習與記憶突觸強化", "Long-Term Potentiation (LTP) — Memory")}
        </text>
      </svg>
    </div>
  );
}

/**
 * Tab 2: BioArt AD / PD / Microglial TREM2 Neurodegeneration Visual Comparison
 */
export function NeuroDiseaseDiagram({
  onOpenPathway,
}: {
  onOpenPathway: (id: string) => void;
}) {
  const { pick } = useLanguage();
  return (
    <div
      className="imm-diag-card"
      style={{
        padding: 12,
        borderRadius: 14,
        border: "1px solid var(--border-subtle)",
        background: "#ffffff",
      }}
    >
      <svg
        viewBox="0 0 960 320"
        style={{ width: "100%", height: "auto", display: "block" }}
        role="img"
        aria-label="BioArt AD, PD, and Microglial TREM2 Visual Overview"
      >
        <rect x="0" y="0" width="960" height="320" rx="12" fill="#f8fafc" />

        {/* Panel 1: Alzheimer's Disease */}
        <g transform="translate(16, 16)">
          <rect x="0" y="0" width="298" height="288" rx="12" fill="#fff1f2" stroke="#be123c" strokeWidth="2" />
          <text x="14" y="24" fontSize="12.5" fontWeight="800" fill="#9f1239">
            {pick("1. 阿茲海默症 (AD)：Aβ ＋ Tau", "1. Alzheimer's: Aβ + Tau")}
          </text>
          {/* Aβ Plaque cluster */}
          <g transform="translate(76, 92)">
            <circle cx="0" cy="0" r="28" fill="#fda4af" stroke="#1e293b" strokeWidth="1.8" />
            <path d="M -16 -8 Q 0 -20 16 -4 M -18 6 Q 0 18 14 4 M -10 -14 L 10 14" stroke="#881337" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <text x="0" y="44" textAnchor="middle" fontSize="10" fontWeight="800" fill="#881337">Aβ42 類澱粉斑塊</text>
          </g>
          {/* Tau detaching from microtubule */}
          <g
            transform="translate(152, 86)"
            style={{ cursor: "pointer" }}
            onClick={() => onOpenPathway("cytoskeleton")}
          >
            <rect x="0" y="0" width="124" height="14" rx="7" fill="#38bdf8" stroke="#1e293b" strokeWidth="1.6" />
            <path d="M 18 26 Q 40 42 62 24 T 106 34" fill="none" stroke="#b91c1c" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="42" cy="24" r="6" fill="#fde047" stroke="#1e293b" strokeWidth="1.2" />
            <text x="42" y="27" textAnchor="middle" fontSize="8" fontWeight="800">P</text>
            <text x="62" y="56" textAnchor="middle" fontSize="10" fontWeight="800" fill="#991b1b">p-Tau 脫落成 NFT</text>
          </g>
          <rect x="14" y="176" width="270" height="96" rx="9" fill="#ffffff" stroke="#fecdd3" strokeWidth="1.4" />
          <text x="24" y="198" fontSize="10.5" fontWeight="700" fill="#0f172a">• APP → β/γ-Secretase (PSEN1) → Aβ42</text>
          <text x="24" y="218" fontSize="10.5" fontWeight="700" fill="#0f172a">• GSK3β 過磷酸化 Tau → 微管崩解</text>
          <text x="24" y="238" fontSize="10.5" fontWeight="700" fill="#9f1239">• 遺傳風險：APOE4 · TREM2 · SORL1</text>
          <text x="24" y="258" fontSize="10" fontWeight="600" fill="#64748b">
            {pick("點擊微管可直接模擬 GSK3β ⊣ Tau →", "Click MT to simulate GSK3β ⊣ Tau →")}
          </text>
        </g>

        {/* Panel 2: Parkinson's Disease */}
        <g transform="translate(331, 16)">
          <rect x="0" y="0" width="298" height="288" rx="12" fill="#fffbeb" stroke="#d97706" strokeWidth="2" />
          <text x="14" y="24" fontSize="12.5" fontWeight="800" fill="#92400e">
            {pick("2. 帕金森氏症 (PD)：粒線體自噬", "2. Parkinson's: Mitophagy & α-Syn")}
          </text>
          {/* Damaged Mitochondrion + PINK1/Parkin */}
          <g
            transform="translate(88, 92)"
            style={{ cursor: "pointer" }}
            onClick={() => onOpenPathway("ampk_autophagy")}
          >
            <rect x="-46" y="-22" width="92" height="44" rx="22" fill="#fb923c" stroke="#1e293b" strokeWidth="2" />
            <rect x="-38" y="-15" width="76" height="30" rx="15" fill="#ffedd5" />
            <path d="M -28 0 Q -18 -10 -8 0 T 12 0 T 28 0" fill="none" stroke="#c2410c" strokeWidth="2.8" />
            <text x="0" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#9a3412">PINK1 / Parkin</text>
          </g>
          {/* Lewy Body α-Synuclein */}
          <g transform="translate(226, 92)">
            <circle r="28" fill="#fde68a" stroke="#1e293b" strokeWidth="1.8" />
            <circle r="15" fill="#f59e0b" stroke="#92400e" strokeWidth="1.4" />
            <text x="0" y="44" textAnchor="middle" fontSize="10" fontWeight="800" fill="#92400e">α-Syn 路易氏體</text>
          </g>
          <rect x="14" y="176" width="270" height="96" rx="9" fill="#ffffff" stroke="#fde68a" strokeWidth="1.4" />
          <text x="24" y="198" fontSize="10.5" fontWeight="700" fill="#0f172a">• 黑質多巴胺神經元 (TH+) 粒線體衰竭</text>
          <text x="24" y="218" fontSize="10.5" fontWeight="700" fill="#0f172a">• PINK1/PRKN 失活 → 壞粒線體堆積</text>
          <text x="24" y="238" fontSize="10.5" fontWeight="700" fill="#92400e">• LRRK2 突變干擾 Rab 囊泡與溶酶體</text>
          <text x="24" y="258" fontSize="10" fontWeight="600" fill="#64748b">
            {pick("點擊粒線體切入自噬清除模擬 →", "Click mitochondrion for Autophagy →")}
          </text>
        </g>

        {/* Panel 3: Microglia TREM2-DAP12-SYK */}
        <g transform="translate(646, 16)">
          <rect x="0" y="0" width="298" height="288" rx="12" fill="#f0fdfa" stroke="#0d9488" strokeWidth="2" />
          <text x="14" y="24" fontSize="12.5" fontWeight="800" fill="#115e59">
            {pick("3. 小膠質細胞 TREM2 神經免疫", "3. Microglial TREM2 Neuro-Immune")}
          </text>
          {/* BioArt Ramified Microglia */}
          <g
            transform="translate(148, 96)"
            style={{ cursor: "pointer" }}
            onClick={() => onOpenPathway("pi3k_akt")}
          >
            <path
              d="M -68 -16 L -28 -8 L -42 -36 M 68 -14 L 28 -6 L 44 -34 M -62 24 L -24 12 L -36 38 M 62 22 L 24 12 L 38 38"
              stroke="#1e293b"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M -68 -16 L -28 -8 L -42 -36 M 68 -14 L 28 -6 L 44 -34 M -62 24 L -24 12 L -36 38 M 62 22 L 24 12 L 38 38"
              stroke="#14b8a6"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
            <ellipse cx="0" cy="0" rx="34" ry="22" fill="#2dd4bf" stroke="#1e293b" strokeWidth="2" />
            <ellipse cx="-2" cy="0" rx="13" ry="9" fill="#0f766e" stroke="#1e293b" strokeWidth="1.4" />
            <text x="0" y="42" textAnchor="middle" fontSize="10" fontWeight="800" fill="#115e59">DAM 小膠質細胞 (IBA1+ / TMEM119+)</text>
          </g>
          <rect x="14" y="176" width="270" height="96" rx="9" fill="#ffffff" stroke="#99f6e4" strokeWidth="1.4" />
          <text x="24" y="198" fontSize="10.5" fontWeight="700" fill="#0f172a">• Aβ / APOE → TREM2-DAP12 → SYK</text>
          <text x="24" y="218" fontSize="10.5" fontWeight="700" fill="#0f172a">• PI3K-AKT-mTOR 維持吞噬能量代謝</text>
          <text x="24" y="238" fontSize="10.5" fontWeight="700" fill="#0f766e">• PLCγ2-Ca²⁺ 轉化 DAM 包圍清除斑塊</text>
          <text x="24" y="258" fontSize="10" fontWeight="600" fill="#64748b">
            {pick("點擊小膠質細胞切入 PI3K/AKT 模擬 →", "Click microglia for PI3K/AKT →")}
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Tab 3: BioArt CNS 4-Cell Visual Atlas (Neuron, Astrocyte, Microglia, Oligodendrocyte)
 */
export function NeuroCellsDiagram() {
  const { pick } = useLanguage();
  return (
    <div
      className="imm-diag-card"
      style={{
        padding: 12,
        borderRadius: 14,
        border: "1px solid var(--border-subtle)",
        background: "#ffffff",
      }}
    >
      <svg
        viewBox="0 0 960 250"
        style={{ width: "100%", height: "auto", display: "block" }}
        role="img"
        aria-label="BioArt CNS Neuron and Glial Cells Visual Atlas"
      >
        <rect x="0" y="0" width="960" height="250" rx="12" fill="#f8fafc" />
        <text x="18" y="24" fontSize="13" fontWeight="800" fill="#0f172a">
          {pick("中樞神經系統 (CNS) 四大核心細胞形態與免疫染色標記總覽", "Central Nervous System (CNS) 4 Core Cell Morphologies & IF Markers")}
        </text>

        {/* 1. Neuron with Myelin Sheaths */}
        <g transform="translate(18, 42)">
          <rect x="0" y="0" width="222" height="192" rx="12" fill="#f5f3ff" stroke="#7c3aed" strokeWidth="1.8" />
          {/* Dendrites + Soma + Axon */}
          <path d="M 38 66 L 16 42 M 38 66 L 14 70 M 38 66 L 20 96 M 62 72 L 198 72" stroke="#1e293b" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <path d="M 38 66 L 16 42 M 38 66 L 14 70 M 38 66 L 20 96 M 62 72 L 198 72" stroke="#8b5cf6" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <circle cx="50" cy="70" r="20" fill="#a78bfa" stroke="#1e293b" strokeWidth="2" />
          <circle cx="50" cy="70" r="8" fill="#4c1d95" stroke="#1e293b" strokeWidth="1.4" />
          {/* Myelin beads */}
          {[96, 132, 168].map((mx) => (
            <rect key={mx} x={mx} y="63" width="24" height="18" rx="9" fill="#fbcfe8" stroke="#1e293b" strokeWidth="1.6" />
          ))}
          <text x="111" y="132" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4c1d95">
            {pick("神經元 Neuron", "Neuron")}
          </text>
          <text x="111" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">NeuN (核) · MAP2 (樹突)</text>
          <text x="111" y="170" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6d28d9">Tau (軸突) · PSD-95 (突觸)</text>
        </g>

        {/* 2. Astrocyte (Star-shaped BBB support) */}
        <g transform="translate(254, 42)">
          <rect x="0" y="0" width="222" height="192" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
          <g transform="translate(111, 74)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const r = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1="0"
                  y1="0"
                  x2={Math.cos(r) * 38}
                  y2={Math.sin(r) * 32}
                  stroke="#059669"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              );
            })}
            <circle r="16" fill="#34d399" stroke="#1e293b" strokeWidth="2" />
            <circle r="6" fill="#065f46" />
          </g>
          <text x="111" y="132" textAnchor="middle" fontSize="12" fontWeight="800" fill="#065f46">
            {pick("星狀膠質細胞 Astrocyte", "Astrocyte")}
          </text>
          <text x="111" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">GFAP · S100B · ALDH1L1</text>
          <text x="111" y="170" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669">AQP4 (血腦屏障足突)</text>
        </g>

        {/* 3. Microglia */}
        <g transform="translate(490, 42)">
          <rect x="0" y="0" width="222" height="192" rx="12" fill="#fff7ed" stroke="#ea580c" strokeWidth="1.8" />
          <g transform="translate(111, 74)">
            <path d="M -42 -14 L -16 -6 L -28 -26 M 42 -12 L 16 -6 L 28 -26 M -38 18 L -14 8 L -22 28 M 38 18 L 14 8 L 24 28" stroke="#1e293b" strokeWidth="4.2" strokeLinecap="round" fill="none" />
            <path d="M -42 -14 L -16 -6 L -28 -26 M 42 -12 L 16 -6 L 28 -26 M -38 18 L -14 8 L -22 28 M 38 18 L 14 8 L 24 28" stroke="#fb923c" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <ellipse rx="20" ry="13" fill="#fdba74" stroke="#1e293b" strokeWidth="2" />
            <ellipse rx="8" ry="5" fill="#9a3412" />
          </g>
          <text x="111" y="132" textAnchor="middle" fontSize="12" fontWeight="800" fill="#9a3412">
            {pick("小膠質細胞 Microglia", "Microglia")}
          </text>
          <text x="111" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">IBA1 · TMEM119 (腦特異)</text>
          <text x="111" y="170" textAnchor="middle" fontSize="10" fontWeight="700" fill="#c2410c">P2RY12 · TREM2 · CD68</text>
        </g>

        {/* 4. Oligodendrocyte */}
        <g transform="translate(726, 42)">
          <rect x="0" y="0" width="216" height="192" rx="12" fill="#fdf2f8" stroke="#db2777" strokeWidth="1.8" />
          <g transform="translate(108, 74)">
            <path d="M 0 0 L -42 18 M 0 0 L 42 18 M 0 0 L -36 -18 M 0 0 L 36 -18" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
            <circle r="15" fill="#f472b6" stroke="#1e293b" strokeWidth="2" />
            <circle r="6" fill="#9d174d" />
            <rect x="-56" y="12" width="26" height="14" rx="7" fill="#fbcfe8" stroke="#1e293b" strokeWidth="1.5" />
            <rect x="30" y="12" width="26" height="14" rx="7" fill="#fbcfe8" stroke="#1e293b" strokeWidth="1.5" />
          </g>
          <text x="108" y="132" textAnchor="middle" fontSize="12" fontWeight="800" fill="#9d174d">
            {pick("寡樹突膠質細胞 Oligo.", "Oligodendrocyte")}
          </text>
          <text x="108" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">OLIG2 · SOX10 · NG2</text>
          <text x="108" y="170" textAnchor="middle" fontSize="10" fontWeight="700" fill="#be185d">MBP · MOG (髓鞘)</text>
        </g>
      </svg>
    </div>
  );
}
