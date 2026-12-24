"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  Filter,
  FlaskConical,
  GitBranch,
  Layers,
  Network,
  RotateCcw,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  CellTherapyCategory,
  evaluateInteractionState,
  IMMUNE_ATLAS,
  IMMUNE_CELL_BY_ID,
  IMMUNE_KIND_BY_ID,
  ImmuneBranch,
  ImmuneCellDef,
  ImmuneInteractionDef,
  ImmuneInteractionKindId,
} from "@/lib/immunology";
import { POOL_ENTRIES } from "@/lib/graphPool";
import { DetailLevel } from "@/lib/types";
import { useLanguage } from "@/lib/i18n";
import { LegalTab } from "./LegalModal";
import {
  CellReceptorBlueprint,
  HematopoiesisTreeDiagram,
} from "./ImmunologyDiagrams";
import { Pdl1ReviewPanel } from "./Pdl1ReviewPanel";

interface ImmunologyWorkbenchProps {
  onBackToGenericCell: () => void;
  onOpenIntracellularPathway: (pathwayId: string, detail?: DetailLevel) => void;
  onOpenLegal?: (tab: LegalTab) => void;
}

type ImmuneCenterView = "network" | "atlas" | "therapy" | "pdl1";

const BRANCH_GROUPS: Array<{
  id: ImmuneBranch;
  titleZh: string;
  titleEn: string;
  accent: string;
}> = [
  { id: "innate", titleZh: "先天免疫", titleEn: "Innate", accent: "#0f766e" },
  { id: "bridge", titleZh: "橋接 APC", titleEn: "Bridge / APC", accent: "#d97706" },
  { id: "adaptive", titleZh: "後天免疫", titleEn: "Adaptive", accent: "#2563eb" },
  { id: "regulatory", titleZh: "煞車與抑制", titleEn: "Regulatory", accent: "#7c3aed" },
  { id: "target", titleZh: "巡邏標靶", titleEn: "Target Cell", accent: "#475569" },
];

const ENTRY_NAME_MAP = new Map(POOL_ENTRIES.map((e) => [e.id, e]));

function renderCellGlyph(cellId: string, color: string) {
  switch (cellId) {
    case "dc":
      return (
        <g>
          <path
            d="M0,-26 L5,-11 L21,-18 L11,-4 L26,4 L10,8 L17,23 L3,12 L-5,26 L-8,10 L-23,16 L-12,3 L-26,-6 L-10,-8 L-16,-22 L-3,-11 Z"
            fill={`${color}24`}
            stroke={color}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="0" r="8" fill={color} opacity="0.85" />
        </g>
      );
    case "macrophage":
      return (
        <g>
          <path
            d="M-20,-8 C-23,-19 -8,-24 4,-20 C16,-22 25,-12 22,2 C24,15 12,23 -2,20 C-15,24 -25,14 -21,2 Z"
            fill={`${color}22`}
            stroke={color}
            strokeWidth="2.1"
          />
          <ellipse cx="-4" cy="2" rx="8" ry="6" fill={color} opacity="0.82" />
          <circle cx="10" cy="-7" r="3.2" fill="#ffffff" stroke={color} strokeWidth="1.5" />
          <circle cx="11" cy="7" r="2.6" fill="#ffffff" stroke={color} strokeWidth="1.5" />
        </g>
      );
    case "neutrophil":
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill={`${color}1e`} stroke={color} strokeWidth="2.1" />
          <circle cx="-8" cy="-4" r="5.2" fill={color} opacity="0.88" />
          <circle cx="7" cy="-6" r="5" fill={color} opacity="0.88" />
          <circle cx="1" cy="8" r="5.2" fill={color} opacity="0.88" />
          <path d="M-4,-4 L4,-5 M4,-2 L1,4" stroke={color} strokeWidth="2.4" />
        </g>
      );
    case "monocyte":
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill={`${color}1e`} stroke={color} strokeWidth="2.1" />
          <path
            d="M-7,-11 C-14,-6 -13,8 -5,12 C2,14 10,10 10,4 C10,0 4,1 3,-2 C2,-6 9,-8 6,-11 C2,-14 -3,-13 -7,-11 Z"
            fill={color}
            opacity="0.86"
          />
        </g>
      );
    case "mast":
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill={`${color}1c`} stroke={color} strokeWidth="2.1" />
          <circle cx="0" cy="0" r="7" fill={color} opacity="0.55" />
          {[
            [-11, -7], [10, -9], [-12, 6], [11, 6], [0, -13], [2, 13], [-6, 11], [9, -1],
          ].map(([gx, gy], idx) => (
            <circle key={idx} cx={gx} cy={gy} r="2.6" fill={color} />
          ))}
        </g>
      );
    case "nk":
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill={`${color}1c`} stroke={color} strokeWidth="2.2" />
          <circle cx="-3" cy="-2" r="10.5" fill={color} opacity="0.82" />
          <circle cx="11" cy="7" r="2.6" fill="#dc2626" />
          <circle cx="13" cy="0" r="2.3" fill="#dc2626" />
          <circle cx="7" cy="12" r="2.3" fill="#dc2626" />
        </g>
      );
    case "b_cell":
      return (
        <g>
          <circle cx="0" cy="0" r="21" fill={`${color}1c`} stroke={color} strokeWidth="2.1" />
          <circle cx="0" cy="1" r="11.5" fill={color} opacity="0.84" />
          <path d="M0,-21 L0,-27 M0,-27 L-4,-31 M0,-27 L4,-31" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M18,-10 L23,-13 M23,-13 L24,-18 M23,-13 L28,-11" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M-18,-10 L-23,-13 M-23,-13 L-24,-18 M-23,-13 L-28,-11" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "cd8_t":
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill={`${color}1a`} stroke={color} strokeWidth="2.2" />
          <circle cx="0" cy="0" r="12" fill={color} opacity="0.84" />
          <path d="M0,-26 L0,-18 M0,18 L0,26 M-26,0 L-18,0 M18,0 L26,0" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "treg":
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill={`${color}1c`} stroke={color} strokeWidth="2.2" strokeDasharray="4 2" />
          <circle cx="0" cy="0" r="12" fill={color} opacity="0.84" />
          <rect x="-5" y="-5" width="3.5" height="10" rx="1" fill="#ffffff" />
          <rect x="1.5" y="-5" width="3.5" height="10" rx="1" fill="#ffffff" />
        </g>
      );
    case "mdsc":
      return (
        <g>
          <polygon
            points="0,-24 20,-12 22,12 0,24 -22,12 -20,-12"
            fill={`${color}1c`}
            stroke={color}
            strokeWidth="2.1"
          />
          <circle cx="0" cy="0" r="9.5" fill="none" stroke={color} strokeWidth="4.2" opacity="0.85" />
        </g>
      );
    case "target_cell":
      return (
        <g>
          <path
            d="M-23,-12 L-8,-23 L14,-20 L25,-4 L19,17 L-3,24 L-22,14 Z"
            fill="#f1f5f9"
            stroke={color}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <ellipse cx="0" cy="1" rx="10" ry="8" fill={color} opacity="0.72" />
          <rect x="19" y="-11" width="7" height="4" rx="1.5" fill="#dc2626" />
          <rect x="-26" y="-5" width="7" height="4" rx="1.5" fill="#2563eb" />
        </g>
      );
    default:
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill={`${color}1c`} stroke={color} strokeWidth="2.2" />
          <circle cx="0" cy="0" r="12.5" fill={color} opacity="0.86" />
          <path d="M0,-6 L2,-1 L7,-1 L3,2 L4,7 L0,4 L-4,7 L-3,2 L-7,-1 L-2,-1 Z" fill="#ffffff" />
        </g>
      );
  }
}

export function ImmunologyWorkbench({
  onBackToGenericCell,
  onOpenIntracellularPathway,
  onOpenLegal,
}: ImmunologyWorkbenchProps) {
  const { locale, isEn, pick } = useLanguage();
  const [centerView, setCenterView] = useState<ImmuneCenterView>("network");
  const [scenarioId, setScenarioId] = useState<string>("viral_defense");
  const [selectedCellId, setSelectedCellId] = useState<string>("dc");
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [activeKindFilter, setActiveKindFilter] = useState<
    ImmuneInteractionKindId | "all"
  >("all");
  const [focusSelectedOnly, setFocusSelectedOnly] = useState<boolean>(false);
  const [activeInterventions, setActiveInterventions] = useState<string[]>([]);
  const [atlasBranchFilter, setAtlasBranchFilter] = useState<
    ImmuneBranch | "all"
  >("all");
  const [therapyCatFilter, setTherapyCatFilter] = useState<
    CellTherapyCategory | "all"
  >("all");
  const [atlasDiagramMode, setAtlasDiagramMode] = useState<
    "receptors" | "lineage"
  >("receptors");

  // Mobile collapsible panels
  const [mobileTopOpen, setMobileTopOpen] = useState(false);
  const [mobileBottomOpen, setMobileBottomOpen] = useState(false);

  const cellShort = (c?: ImmuneCellDef) =>
    !c ? "" : isEn ? c.shortNameEn : c.shortName;
  const edgeVerb = (e: ImmuneInteractionDef) =>
    isEn ? e.verbEn : e.verbZh;

  const activeScenario = useMemo(
    () =>
      IMMUNE_ATLAS.scenarios.find((s) => s.id === scenarioId) ??
      IMMUNE_ATLAS.scenarios[0],
    [scenarioId]
  );

  const selectedCell = useMemo<ImmuneCellDef>(
    () => IMMUNE_CELL_BY_ID.get(selectedCellId) ?? IMMUNE_ATLAS.cells[0],
    [selectedCellId]
  );

  const selectedEdge = useMemo<ImmuneInteractionDef | null>(
    () =>
      selectedEdgeId
        ? IMMUNE_ATLAS.interactions.find((e) => e.id === selectedEdgeId) ?? null
        : null,
    [selectedEdgeId]
  );

  const visibleEdges = useMemo(() => {
    return IMMUNE_ATLAS.interactions.filter((edge) => {
      if (scenarioId !== "all" && !edge.scenarios.includes(scenarioId)) {
        return false;
      }
      if (activeKindFilter !== "all" && edge.kind !== activeKindFilter) {
        return false;
      }
      return true;
    });
  }, [scenarioId, activeKindFilter]);

  const edgePairSet = useMemo(() => {
    const s = new Set<string>();
    for (const e of visibleEdges) {
      s.add(`${e.source}->${e.target}`);
    }
    return s;
  }, [visibleEdges]);

  const incomingEdges = useMemo(
    () => IMMUNE_ATLAS.interactions.filter((e) => e.target === selectedCell.id),
    [selectedCell.id]
  );
  const outgoingEdges = useMemo(
    () => IMMUNE_ATLAS.interactions.filter((e) => e.source === selectedCell.id),
    [selectedCell.id]
  );

  const toggleIntervention = (id: string) => {
    setActiveInterventions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectScenario = (nextId: string) => {
    setScenarioId(nextId);
    setSelectedEdgeId(null);
    setFocusSelectedOnly(nextId === "all");
    if (nextId === "tumor_escape") {
      setSelectedCellId("cd8_t");
    } else if (nextId === "antibody_humoral") {
      setSelectedCellId("b_cell");
    } else if (nextId === "allergy_mast") {
      setSelectedCellId("mast");
    } else if (nextId === "autoimmune_brake") {
      setSelectedCellId("treg");
    } else if (nextId === "cell_therapy") {
      setSelectedCellId("cd8_t");
    } else {
      setSelectedCellId("dc");
    }
    setMobileTopOpen(false);
  };

  const handleSelectCell = (cellId: string, openInspectorOnMobile = true) => {
    setSelectedCellId(cellId);
    setSelectedEdgeId(null);
    setMobileTopOpen(false);
    if (openInspectorOnMobile) {
      setMobileBottomOpen(true);
    }
  };

  const handleSelectEdge = (edge: ImmuneInteractionDef) => {
    setSelectedEdgeId(edge.id);
    setSelectedCellId(edge.source);
    setMobileTopOpen(false);
    setMobileBottomOpen(true);
  };

  const filteredAtlasCells = useMemo(() => {
    if (atlasBranchFilter === "all") return IMMUNE_ATLAS.cells;
    return IMMUNE_ATLAS.cells.filter((c) => c.branch === atlasBranchFilter);
  }, [atlasBranchFilter]);

  const filteredTherapies = useMemo(() => {
    const all = IMMUNE_ATLAS.cellTherapies ?? [];
    if (therapyCatFilter === "all") return all;
    return all.filter((ct) => ct.category === therapyCatFilter);
  }, [therapyCatFilter]);

  return (
    <div className="workbench">
      {/* ==================== LEFT RAIL: SCENARIOS, INTERVENTIONS & CELL ROSTER ==================== */}
      <aside
        className={`left-rail ${mobileTopOpen ? "mobile-open" : "mobile-collapsed"}`}
        aria-label={pick("免疫情境與細胞導覽欄", "Immunology Scenarios & Cell Navigator")}
      >
        <div className="mobile-panel-bar mobile-top-bar">
          <button
            id="imm-mobile-toggle-top"
            type="button"
            className="mobile-panel-trigger"
            aria-expanded={mobileTopOpen}
            onClick={() => {
              setMobileTopOpen((prev) => {
                const next = !prev;
                if (next) setMobileBottomOpen(false);
                return next;
              });
            }}
          >
            <span className="mobile-panel-left">
              <Shield size={14} className="mobile-bar-icon" />
              <span className="mobile-panel-title">
                {pick("免疫劇本 / 12 細胞", "Scenarios / 12 Cells")}
              </span>
              <span className="mobile-panel-badge">
                {isEn ? activeScenario.shortEn : activeScenario.shortZh}
              </span>
            </span>
            <span className="mobile-panel-action">
              <span>{mobileTopOpen ? pick("收合", "Hide") : pick("展開", "Open")}</span>
              {mobileTopOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </span>
          </button>
          <button
            type="button"
            className="mobile-mini-back"
            onClick={onBackToGenericCell}
            title={pick("切回通用細胞內路徑", "Back to Generic Cell Pathways")}
          >
            <ArrowLeft size={13} />
            <span>{pick("細胞", "Cell")}</span>
          </button>
        </div>

        <div className="left-rail-body">
          <button
            id="btn-imm-back-cell"
            type="button"
            className="btn btn-sm"
            style={{ width: "100%", justifyContent: "space-between" }}
            onClick={onBackToGenericCell}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <ArrowLeft size={13} />
              <span>
                {pick("切回通用細胞（14 胞內路徑）", "Back to Generic Cell (14 Pathways)")}
              </span>
            </span>
          </button>

          {/* Scenarios */}
          <div className="rail-section">
            <div className="rail-title-row">
              <span className="rail-section-title">
                {pick("誰抓誰／誰找誰 情境劇本", "Immune Playbooks")}
              </span>
              <span className="rail-badge">
                {pick(`${IMMUNE_ATLAS.scenarios.length} 組`, `${IMMUNE_ATLAS.scenarios.length} scenarios`)}
              </span>
            </div>
            <div className="preset-list">
              {IMMUNE_ATLAS.scenarios.map((scen) => {
                const isActive = scen.id === scenarioId;
                return (
                  <button
                    key={scen.id}
                    id={`imm-scen-${scen.id}`}
                    type="button"
                    className={`preset-btn ${isActive ? "active" : ""}`}
                    onClick={() => handleSelectScenario(scen.id)}
                  >
                    <div className="preset-name" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span
                        className="bio-pill-dot"
                        style={{ backgroundColor: scen.badgeColor }}
                      />
                      <span>{isEn ? scen.shortEn : scen.shortZh}</span>
                    </div>
                    <div className="preset-desc">
                      {isEn ? scen.nameEn : scen.nameZh}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rail-divider" />

          {/* Immune Interventions */}
          <div className="rail-section">
            <div className="rail-title-row">
              <span className="rail-section-title">
                {pick("免疫干預模擬開關", "Immune Intervention Toggles")}
              </span>
              {activeInterventions.length > 0 && (
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => setActiveInterventions([])}
                >
                  <RotateCcw size={11} /> {pick("重設", "Reset")}
                </button>
              )}
            </div>
            <div className="imm-intervention-list">
              {IMMUNE_ATLAS.interventions.map((iv) => {
                const isOn = activeInterventions.includes(iv.id);
                return (
                  <button
                    key={iv.id}
                    id={`imm-iv-${iv.id}`}
                    type="button"
                    className={`imm-iv-btn ${isOn ? "active" : ""}`}
                    onClick={() => toggleIntervention(iv.id)}
                    title={isEn ? iv.descEn : iv.descZh}
                  >
                    <div className="imm-iv-top">
                      <span className="imm-iv-title">
                        <Zap size={12} style={{ color: isOn ? "#ffffff" : iv.color }} />
                        <span>{isEn ? iv.shortEn : iv.shortZh}</span>
                      </span>
                      <span
                        className="imm-iv-tag"
                        style={
                          isOn
                            ? { background: "rgba(255,255,255,0.2)", color: "#ffffff" }
                            : { background: `${iv.color}18`, color: iv.color }
                        }
                      >
                        {isOn ? pick("已啟用", "Active") : isEn ? iv.tagEn : iv.tagZh}
                      </span>
                    </div>
                    <div className="imm-iv-desc">
                      {isEn ? iv.descEn : iv.descZh}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rail-divider" />

          {/* 12 Immune Cell Quick Roster */}
          <div className="rail-section">
            <div className="rail-title-row">
              <span className="rail-section-title">
                {pick("12 種免疫細胞清單", "12 Core Immune Cells")}
              </span>
              <span className="rail-badge">{pick("點擊介紹", "Click to inspect")}</span>
            </div>
            <div className="pill-chip-cloud">
              {IMMUNE_ATLAS.cells.map((cell) => {
                const isSelected = cell.id === selectedCell.id;
                const inScenario = activeScenario.focusCells.includes(cell.id);
                return (
                  <button
                    key={cell.id}
                    id={`imm-rail-cell-${cell.id}`}
                    type="button"
                    className={`bio-pill-chip ${isSelected ? "active" : ""}`}
                    style={!inScenario && !isSelected ? { opacity: 0.55 } : undefined}
                    onClick={() => handleSelectCell(cell.id, true)}
                  >
                    <span
                      className="bio-pill-dot"
                      style={{ backgroundColor: cell.color }}
                    />
                    <span>{cellShort(cell)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {onOpenLegal && (
            <>
              <div className="rail-divider" />
              <div className="rail-legal-footer">
                <button
                  type="button"
                  className="rail-legal-link"
                  onClick={() => onOpenLegal("sources")}
                >
                  {pick("資料來源與文獻", "Sources")}
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  className="rail-legal-link"
                  onClick={() => onOpenLegal("disclaimer")}
                >
                  {pick("免責聲明", "Disclaimer")}
                </button>
              </div>
            </>
          )}
        </div>
      </aside>

      {/* ==================== CENTER STAGE: INTERACTION BATTLEFIELD OR CELL ATLAS ==================== */}
      <main className="imm-stage-viewport">
        <div className="imm-stage-toolbar">
          <div
            className="imm-view-tabs"
            role="tablist"
            aria-label={pick("免疫支線視圖切換", "Immunology View Switcher")}
          >
            <button
              id="imm-tab-network"
              type="button"
              role="tab"
              aria-selected={centerView === "network"}
              className={`imm-view-tab ${centerView === "network" ? "active" : ""}`}
              onClick={() => setCenterView("network")}
            >
              <Network size={14} />
              <span>
                {pick("誰抓誰／誰找誰 互動網", "Cell-Cell Interaction Map")}
              </span>
            </button>
            <button
              id="imm-tab-atlas"
              type="button"
              role="tab"
              aria-selected={centerView === "atlas"}
              className={`imm-view-tab ${centerView === "atlas" ? "active" : ""}`}
              onClick={() => setCenterView("atlas")}
            >
              <BookOpen size={14} />
              <span>{pick("12 種免疫細胞圖鑑", "12 Immune Cell Atlas")}</span>
            </button>
            <button
              id="imm-tab-therapy"
              type="button"
              role="tab"
              aria-selected={centerView === "therapy"}
              className={`imm-view-tab ${centerView === "therapy" ? "active" : ""}`}
              onClick={() => setCenterView("therapy")}
            >
              <FlaskConical size={14} />
              <span>{pick("細胞治療與辨認", "Cell Therapy & ID")}</span>
            </button>
            <button
              id="imm-tab-pdl1"
              type="button"
              role="tab"
              aria-selected={centerView === "pdl1"}
              className={`imm-view-tab ${centerView === "pdl1" ? "active" : ""}`}
              onClick={() => setCenterView("pdl1")}
            >
              <Sparkles size={14} />
              <span>{pick("PD-L1 全機制", "PD-L1 Deep Dive")}</span>
            </button>
          </div>

          {centerView === "network" && (
            <div className="imm-kind-filters">
              <button
                type="button"
                className={`imm-kind-pill ${activeKindFilter === "all" ? "active" : ""}`}
                onClick={() => setActiveKindFilter("all")}
              >
                <Filter size={11} />
                <span>
                  {pick(`全部 (${visibleEdges.length})`, `All (${visibleEdges.length})`)}
                </span>
              </button>
              {IMMUNE_ATLAS.interactionKinds.map((kind) => {
                const active = activeKindFilter === kind.id;
                return (
                  <button
                    key={kind.id}
                    id={`imm-kind-${kind.id}`}
                    type="button"
                    className={`imm-kind-pill ${active ? "active" : ""}`}
                    style={
                      active
                        ? { background: kind.color, borderColor: kind.color, color: "#fff" }
                        : { borderColor: `${kind.color}45`, color: kind.color, background: kind.bg }
                    }
                    onClick={() =>
                      setActiveKindFilter(active ? "all" : kind.id)
                    }
                    title={isEn ? kind.descEn : kind.descZh}
                  >
                    <span>{isEn ? kind.shortEn : kind.shortZh}</span>
                  </button>
                );
              })}

              <button
                id="imm-toggle-focus"
                type="button"
                className={`imm-kind-pill ${focusSelectedOnly ? "active" : ""}`}
                onClick={() => setFocusSelectedOnly((v) => !v)}
                title={pick(
                  "只高亮與目前選中細胞直接相連的箭頭",
                  "Highlight only edges connected to the selected cell"
                )}
              >
                <Eye size={11} />
                <span>
                  {focusSelectedOnly
                    ? pick("僅看選中細胞", "Focused Cell Only")
                    : pick("聚焦單一細胞", "Focus Selected")}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* ==================== VIEW A: INTERACTIVE CELL-CELL BATTLEFIELD ==================== */}
        {centerView === "network" && (
          <div className="imm-network-wrap">
            {/* Compact 1-line Scenario Headline above SVG */}
            <div className="imm-scenario-compact">
              <span
                className="imm-scenario-pill"
                style={{ background: activeScenario.badgeColor }}
              >
                {isEn ? activeScenario.shortEn : activeScenario.shortZh}
              </span>
              <strong className="imm-scenario-compact-title">
                {isEn ? activeScenario.nameEn : activeScenario.nameZh}
              </strong>
              {activeInterventions.length > 0 && (
                <span className="imm-iv-active-badge">
                  <Zap size={11} />{" "}
                  {pick(
                    `已套用 ${activeInterventions.length} 項干預`,
                    `${activeInterventions.length} Intervention(s) Active`
                  )}
                </span>
              )}
            </div>

            {/* Interactive SVG Network Map (Immediately visible above the fold) */}
            <div className="imm-svg-card">
              <svg
                id="imm-battlefield-svg"
                viewBox="0 0 980 680"
                className="imm-svg"
                role="img"
                aria-label={pick(
                  "免疫細胞誰抓誰與誰找誰互動網路圖",
                  "Interactive Immune Cell-Cell Interaction Battlefield"
                )}
              >
                <defs>
                  {IMMUNE_ATLAS.interactionKinds.map((k) => (
                    <marker
                      key={k.id}
                      id={`imm-arrow-${k.id}`}
                      viewBox="0 0 10 10"
                      refX="8.5"
                      refY="5"
                      markerWidth="6.5"
                      markerHeight="6.5"
                      orient="auto-start-reverse"
                    >
                      {k.id === "suppress" ? (
                        <path d="M8,1 L8,9" stroke={k.color} strokeWidth="2.4" strokeLinecap="round" />
                      ) : (
                        <path d="M1,1.5 L8.5,5 L1,8.5 Z" fill={k.color} />
                      )}
                    </marker>
                  ))}
                  <marker
                    id="imm-arrow-blocked"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M2,2 L8,8 M8,2 L2,8" stroke="#94a3b8" strokeWidth="2" />
                  </marker>
                </defs>

                {/* Biological Spatial Zones */}
                <rect x="18" y="18" width="256" height="644" rx="18" fill="rgba(15, 118, 110, 0.05)" stroke="rgba(15, 118, 110, 0.2)" strokeDasharray="6 5" />
                <text x="32" y="40" fontSize="11.5" fontWeight="700" fill="#0f766e">
                  {pick("先天防線（發炎組織前線）", "Innate Frontline (Inflamed Tissue)")}
                </text>

                <rect x="292" y="18" width="256" height="644" rx="18" fill="rgba(217, 119, 6, 0.045)" stroke="rgba(217, 119, 6, 0.22)" strokeDasharray="6 5" />
                <text x="306" y="40" fontSize="11.5" fontWeight="700" fill="#b45309">
                  {pick("情報橋接 / 標靶中心 / NK 巡邏", "APC Bridge / Target Hub / NK Patrol")}
                </text>

                <rect x="566" y="18" width="396" height="392" rx="18" fill="rgba(37, 99, 235, 0.045)" stroke="rgba(37, 99, 235, 0.2)" strokeDasharray="6 5" />
                <text x="582" y="40" fontSize="11.5" fontWeight="700" fill="#1d4ed8">
                  {pick("後天免疫（淋巴結啟動 & 效應部隊）", "Adaptive Immunity (Lymph Node & Effectors)")}
                </text>

                <rect x="566" y="424" width="396" height="238" rx="18" fill="rgba(124, 58, 237, 0.05)" stroke="rgba(124, 58, 237, 0.22)" strokeDasharray="6 5" />
                <text x="582" y="446" fontSize="11.5" fontWeight="700" fill="#6d28d9">
                  {pick("免疫煞車系統 & 腫瘤抑制微環境", "Immune Checkpoints & Suppressive TME")}
                </text>

                {/* Directional Cell-Cell Interaction Edges */}
                {visibleEdges.map((edge) => {
                  const src = IMMUNE_CELL_BY_ID.get(edge.source);
                  const tgt = IMMUNE_CELL_BY_ID.get(edge.target);
                  const kind = IMMUNE_KIND_BY_ID.get(edge.kind);
                  if (!src || !tgt || !kind) return null;

                  const dx = tgt.position.x - src.position.x;
                  const dy = tgt.position.y - src.position.y;
                  const dist = Math.hypot(dx, dy) || 1;
                  const ux = dx / dist;
                  const uy = dy / dist;
                  const nx = -uy;
                  const ny = ux;

                  const hasReverse = edgePairSet.has(`${edge.target}->${edge.source}`);
                  const bend = hasReverse ? 42 : 18;

                  const sx = src.position.x + ux * 36;
                  const sy = src.position.y + uy * 36;
                  const ex = tgt.position.x - ux * 42;
                  const ey = tgt.position.y - uy * 42;
                  const cx = (sx + ex) / 2 + nx * bend;
                  const cy = (sy + ey) / 2 + ny * bend;

                  const mx = 0.25 * sx + 0.5 * cx + 0.25 * ex;
                  const my = 0.25 * sy + 0.5 * cy + 0.25 * ey;

                  const isEdgeSelected = selectedEdgeId === edge.id;
                  const touchesSelectedCell =
                    edge.source === selectedCell.id || edge.target === selectedCell.id;
                  const ivState = evaluateInteractionState(
                    edge,
                    activeInterventions,
                    locale
                  );

                  const isDimmed =
                    selectedEdgeId !== null
                      ? !isEdgeSelected
                      : focusSelectedOnly
                        ? !touchesSelectedCell
                        : scenarioId === "all" && !touchesSelectedCell;

                  const strokeColor =
                    ivState.status === "blocked" ? "#94a3b8" : kind.color;
                  const strokeWidth = isEdgeSelected
                    ? 3.8
                    : ivState.status === "boosted"
                      ? 3.4
                      : touchesSelectedCell
                        ? 2.7
                        : 1.9;

                  const showLabel =
                    isEdgeSelected ||
                    ivState.status !== "normal" ||
                    (!isDimmed && (touchesSelectedCell || visibleEdges.length <= 10));

                  const rawVerb = edgeVerb(edge);
                  const labelText =
                    ivState.status === "blocked"
                      ? `✕ ${rawVerb}`
                      : ivState.status === "boosted"
                        ? `⚡ ${rawVerb}`
                        : rawVerb;
                  const maxChars = isEn ? 23 : 15;
                  const clipped =
                    labelText.length > maxChars
                      ? `${labelText.slice(0, maxChars - 1)}…`
                      : labelText;
                  const pillW = isEn
                    ? Math.min(168, Math.max(96, clipped.length * 6.5))
                    : Math.min(152, Math.max(92, clipped.length * 9.8));

                  return (
                    <g
                      key={edge.id}
                      className="imm-edge-group"
                      style={{ opacity: isDimmed ? 0.16 : 1, cursor: "pointer" }}
                      onClick={() => handleSelectEdge(edge)}
                    >
                      <path
                        d={`M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`}
                        fill="none"
                        stroke="transparent"
                        strokeWidth="16"
                      />
                      <path
                        d={`M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={strokeWidth}
                        strokeDasharray={
                          ivState.status === "blocked"
                            ? "5 5"
                            : edge.kind === "suppress"
                              ? "6 3"
                              : undefined
                        }
                        markerEnd={
                          ivState.status === "blocked"
                            ? "url(#imm-arrow-blocked)"
                            : `url(#imm-arrow-${edge.kind})`
                        }
                      />

                      {showLabel && (
                        <g transform={`translate(${mx}, ${my})`}>
                          <rect
                            x={-pillW / 2}
                            y="-10"
                            width={pillW}
                            height="20"
                            rx="10"
                            fill={
                              isEdgeSelected
                                ? kind.color
                                : ivState.status === "blocked"
                                  ? "#f1f5f9"
                                  : "#ffffff"
                            }
                            stroke={strokeColor}
                            strokeWidth={isEdgeSelected ? "1.6" : "1.1"}
                          />
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize="9.6"
                            fontWeight="700"
                            fill={
                              isEdgeSelected
                                ? "#ffffff"
                                : ivState.status === "blocked"
                                  ? "#64748b"
                                  : strokeColor
                            }
                          >
                            {clipped}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* 12 Interactive Immune & Target Cell Nodes */}
                {IMMUNE_ATLAS.cells.map((cell) => {
                  const isSelected = cell.id === selectedCell.id;
                  const isInScenario = activeScenario.focusCells.includes(cell.id);
                  const isEdgeEndpoint =
                    selectedEdge &&
                    (selectedEdge.source === cell.id || selectedEdge.target === cell.id);
                  const dimmed = !isInScenario && !isSelected && !isEdgeEndpoint;
                  const nodeLabel = cellShort(cell);
                  const nodePillW = isEn
                    ? Math.min(146, Math.max(96, nodeLabel.length * 6.8 + 18))
                    : Math.min(136, Math.max(96, nodeLabel.length * 10.2 + 16));

                  return (
                    <g
                      key={cell.id}
                      id={`imm-node-${cell.id}`}
                      transform={`translate(${cell.position.x}, ${cell.position.y})`}
                      className="imm-cell-node"
                      style={{ opacity: dimmed ? 0.34 : 1, cursor: "pointer" }}
                      onClick={() => handleSelectCell(cell.id, true)}
                    >
                      {isSelected && (
                        <circle
                          cx="0"
                          cy="0"
                          r="36"
                          fill={`${cell.color}18`}
                          stroke={cell.color}
                          strokeWidth="2.4"
                          strokeDasharray="5 3"
                        />
                      )}
                      <circle
                        cx="0"
                        cy="0"
                        r="30"
                        fill="#ffffff"
                        stroke={isSelected ? cell.color : "#cbd5e1"}
                        strokeWidth={isSelected ? "2.4" : "1.4"}
                      />
                      {renderCellGlyph(cell.id, cell.color)}

                      <g transform="translate(0, 41)">
                        <rect
                          x={-nodePillW / 2}
                          y="-11"
                          width={nodePillW}
                          height="22"
                          rx="11"
                          fill={isSelected ? "#14202b" : "rgba(255,255,255,0.95)"}
                          stroke={isSelected ? "#14202b" : `${cell.color}55`}
                          strokeWidth="1.2"
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="10.6"
                          fontWeight="700"
                          fill={isSelected ? "#ffffff" : "#0f172a"}
                        >
                          {nodeLabel}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* 4-Step Scenario Story Breakdown below the Battlefield */}
            <div className="imm-scenario-banner">
              <p className="imm-scenario-summary">
                {isEn ? activeScenario.summaryEn : activeScenario.summaryZh}
              </p>
              <div className="imm-scenario-steps">
                {(isEn ? activeScenario.stepsEn : activeScenario.stepsZh).map(
                  (step, i) => (
                    <div key={i} className="imm-step-chip">
                      {step}
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW B: 12 IMMUNE CELLS ENCYCLOPEDIA ATLAS ==================== */}
        {centerView === "atlas" && (
          <div className="imm-atlas-wrap">
            <div className="imm-atlas-header">
              <div>
                <h2 className="imm-atlas-title">
                  {pick(
                    "免疫細胞新手圖鑑（12 種核心細胞分工速查）",
                    "Immune Cell Field Guide (12 Core Immune & Target Cells)"
                  )}
                </h2>
                <p className="imm-atlas-sub">
                  {pick(
                    "先看懂每顆細胞在免疫軍隊裡的角色、流式細胞儀（FACS）怎麼抓它、會分泌什麼分子，再點卡片一鍵看它「抓誰／找誰／殺誰」！",
                    "Master each cell's role, lineage, Flow Cytometry (FACS) surface markers, and secreted effectors, then click to view who it captures, recruits, kills, or regulates."
                  )}
                </p>
              </div>
              <div className="imm-atlas-filters">
                <button
                  type="button"
                  className={`imm-kind-pill ${atlasBranchFilter === "all" ? "active" : ""}`}
                  onClick={() => setAtlasBranchFilter("all")}
                >
                  {pick(
                    `全部 (${IMMUNE_ATLAS.cells.length})`,
                    `All (${IMMUNE_ATLAS.cells.length})`
                  )}
                </button>
                {BRANCH_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`imm-kind-pill ${atlasBranchFilter === g.id ? "active" : ""}`}
                    onClick={() => setAtlasBranchFilter(g.id)}
                  >
                    {isEn ? g.titleEn : g.titleZh}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Classic Immunology Visual Showcase (Receptor Blueprints & Lineage Tree) */}
            <section
              className="imm-diagram-showcase"
              aria-label={pick("經典免疫圖解展示板", "Classic Immunology Visual Diagrams")}
            >
              <div className="imm-diagram-bar">
                <div className="imm-diagram-mode-pills" role="tablist">
                  <button
                    id="imm-diag-receptors"
                    type="button"
                    role="tab"
                    aria-selected={atlasDiagramMode === "receptors"}
                    className={`imm-kind-pill ${atlasDiagramMode === "receptors" ? "active" : ""}`}
                    onClick={() => setAtlasDiagramMode("receptors")}
                  >
                    <span>
                      {pick(
                        "經典表面受體圖解（NK / TCR / BCR / APC）",
                        "Classic Surface Receptor Diagrams (NK / TCR / BCR)"
                      )}
                    </span>
                  </button>
                  <button
                    id="imm-diag-lineage"
                    type="button"
                    role="tab"
                    aria-selected={atlasDiagramMode === "lineage"}
                    className={`imm-kind-pill ${atlasDiagramMode === "lineage" ? "active" : ""}`}
                    onClick={() => setAtlasDiagramMode("lineage")}
                  >
                    <span>
                      {pick(
                        "造血分化譜系圖（骨髓系 vs. 淋巴系）",
                        "Hematopoiesis Lineage Tree (Myeloid vs. Lymphoid)"
                      )}
                    </span>
                  </button>
                </div>

                {atlasDiagramMode === "receptors" && (
                  <div className="imm-diagram-cell-strip">
                    {IMMUNE_ATLAS.cells.map((c) => (
                      <button
                        key={c.id}
                        id={`imm-diag-pick-${c.id}`}
                        type="button"
                        className={`imm-diag-cell-chip ${c.id === selectedCell.id ? "active" : ""}`}
                        onClick={() => handleSelectCell(c.id, false)}
                      >
                        <span
                          className="imm-matrix-dot"
                          style={{ background: c.color, marginRight: 4 }}
                        />
                        <span>{cellShort(c)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {atlasDiagramMode === "receptors" ? (
                <CellReceptorBlueprint cellId={selectedCell.id} />
              ) : (
                <HematopoiesisTreeDiagram
                  selectedCellId={selectedCell.id}
                  onSelectCell={(cid) => handleSelectCell(cid, true)}
                />
              )}
            </section>

            <div className="imm-atlas-grid">
              {filteredAtlasCells.map((cell) => {
                const outCount = IMMUNE_ATLAS.interactions.filter(
                  (e) => e.source === cell.id
                ).length;
                const inCount = IMMUNE_ATLAS.interactions.filter(
                  (e) => e.target === cell.id
                ).length;
                const isSelected = cell.id === selectedCell.id;

                return (
                  <article
                    key={cell.id}
                    className={`imm-atlas-card ${isSelected ? "selected" : ""}`}
                    onClick={() => handleSelectCell(cell.id, true)}
                  >
                    <div className="imm-atlas-card-top">
                      <svg viewBox="-34 -34 68 68" className="imm-mini-glyph" aria-hidden="true">
                        {renderCellGlyph(cell.id, cell.color)}
                      </svg>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="imm-atlas-card-badges">
                          <span
                            className="imm-branch-tag"
                            style={{ background: `${cell.color}16`, color: cell.color }}
                          >
                            {isEn ? cell.branchLabelEn : cell.branchLabelZh}
                          </span>
                          <span className="imm-lineage-tag">
                            {isEn ? cell.lineageLabelEn : cell.lineageLabelZh}
                          </span>
                        </div>
                        <h3 className="imm-atlas-card-name">
                          {isEn ? cell.nameEn : cell.nameZh}{" "}
                          <span>{isEn ? cell.nameZh : cell.nameEn}</span>
                        </h3>
                        <div className="imm-atlas-nickname">
                          {pick("角色：", "Role: ")}
                          {isEn ? cell.roleNicknameEn : cell.roleNicknameZh}
                        </div>
                      </div>
                    </div>

                    <p className="imm-atlas-desc">
                      {isEn ? cell.summaryEn : cell.summaryZh}
                    </p>

                    <div className="imm-atlas-analogy">
                      <strong>{pick("新手比喻：", "Analogy: ")}</strong>
                      {isEn ? cell.beginnerAnalogyEn : cell.beginnerAnalogyZh}
                    </div>

                    <div className="imm-marker-row">
                      <span className="imm-marker-label">
                        {pick("FACS 標記：", "FACS Markers:")}
                      </span>
                      {cell.facsMarkers.slice(0, 4).map((m) => (
                        <span key={m} className="imm-marker-chip">
                          {m}
                        </span>
                      ))}
                    </div>

                    <div className="imm-atlas-card-foot">
                      <span className="imm-io-count">
                        {pick(
                          `上游輸入 ${inCount} · 主動輸出 ${outCount}`,
                          `Incoming ${inCount} · Outgoing ${outCount}`
                        )}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCellId(cell.id);
                          setSelectedEdgeId(null);
                          setScenarioId("all");
                          setFocusSelectedOnly(true);
                          setCenterView("network");
                        }}
                      >
                        <span>{pick("看它抓誰／找誰", "Trace Interactions")}</span>
                        <ArrowRight size={12} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== VIEW C: CELL THERAPY & LAB IDENTIFICATION GUIDE ==================== */}
        {centerView === "therapy" && (
          <div className="imm-atlas-wrap">
            <div className="imm-atlas-header">
              <div>
                <h2 className="imm-atlas-title">
                  {pick(
                    "細胞治療可以做什麼 & 怎麼辨認品管（7 大主力療法）",
                    "Cell Therapy Modalities & Lab Identification (7 Core Platforms)"
                  )}
                </h2>
                <p className="imm-atlas-sub">
                  {pick(
                    "從 CAR-T、TCR-T、TIL 到 CAR-NK、CAR-M、DC 疫苗與 CAR-Treg：一次看懂各自適用場景、MHC 依賴性、流式細胞儀（FACS）辨認標記、優缺點與品管（QC）檢測！",
                    "From CAR-T, TCR-T, and TIL to CAR-NK, CAR-M, DC vaccines, and CAR-Treg: compare indications, MHC dependency, FACS gating markers, pros/challenges, and QC assays."
                  )}
                </p>
              </div>
              <div className="imm-atlas-filters">
                {[
                  { id: "all" as const, zh: `全部 (${IMMUNE_ATLAS.cellTherapies.length})`, en: `All (${IMMUNE_ATLAS.cellTherapies.length})` },
                  { id: "oncology" as const, zh: "腫瘤毒殺", en: "Oncology Killing" },
                  { id: "innate" as const, zh: "先天／實體瘤", en: "Innate / Solid Tumor" },
                  { id: "priming" as const, zh: "情報訓練", en: "APC / Priming" },
                  { id: "tolerance" as const, zh: "耐受煞車", en: "Tolerance / Treg" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    id={`imm-therapy-filter-${cat.id}`}
                    type="button"
                    className={`imm-kind-pill ${therapyCatFilter === cat.id ? "active" : ""}`}
                    onClick={() => setTherapyCatFilter(cat.id)}
                  >
                    {pick(cat.zh, cat.en)}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Comparison & Identification Matrix */}
            <div className="imm-therapy-matrix-card">
              <div className="imm-matrix-title">
                <FlaskConical size={14} />
                <span>
                  {pick("實驗室快速辨認對照表（MHC 限制 × 核心 FACS 圈選）", "Quick Lab Recognition Matrix (MHC × Key FACS Gating)")}
                </span>
              </div>
              <div className="imm-matrix-scroll">
                <table className="imm-id-table">
                  <thead>
                    <tr>
                      <th>{pick("細胞療法", "Modality")}</th>
                      <th>{pick("底盤細胞", "Base Cell")}</th>
                      <th>{pick("MHC 依賴", "MHC")}</th>
                      <th>{pick("關鍵辨認 / 圈選標記", "Key FACS / ID Markers")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTherapies.map((ct) => {
                      const baseCell = IMMUNE_CELL_BY_ID.get(ct.baseCellId);
                      return (
                        <tr
                          key={ct.id}
                          onClick={() => handleSelectCell(ct.baseCellId, true)}
                          style={{ cursor: "pointer" }}
                        >
                          <td>
                            <span
                              className="imm-matrix-dot"
                              style={{ background: ct.color }}
                            />
                            <strong>{isEn ? ct.nameEn : ct.nameZh}</strong>
                          </td>
                          <td>{cellShort(baseCell)}</td>
                          <td>
                            <span className={`imm-mhc-badge ${ct.mhcDependent ? "dep" : "indep"}`}>
                              {ct.mhcDependent
                                ? pick("依賴 MHC", "MHC-Dep.")
                                : pick("免 MHC", "MHC-Indep.")}
                            </span>
                          </td>
                          <td>
                            <div className="imm-chip-wrap">
                              {ct.identifyGating.slice(0, 2).map((g) => (
                                <span key={g} className="imm-marker-chip">
                                  {g}
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Detailed Modality Cards */}
            <div className="imm-atlas-grid">
              {filteredTherapies.map((ct) => {
                const baseCell = IMMUNE_CELL_BY_ID.get(ct.baseCellId);
                return (
                  <article
                    key={ct.id}
                    id={`imm-therapy-card-${ct.id}`}
                    className="imm-atlas-card imm-therapy-card"
                  >
                    <div className="imm-atlas-card-top">
                      <svg viewBox="-34 -34 68 68" className="imm-mini-glyph" aria-hidden="true">
                        {renderCellGlyph(ct.baseCellId, ct.color)}
                      </svg>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="imm-atlas-card-badges">
                          <span
                            className="imm-branch-tag"
                            style={{ background: `${ct.color}16`, color: ct.color }}
                          >
                            {isEn ? ct.categoryLabelEn : ct.categoryLabelZh}
                          </span>
                          <span className={`imm-mhc-badge ${ct.mhcDependent ? "dep" : "indep"}`}>
                            {ct.mhcDependent
                              ? pick("需配對 MHC", "MHC-Dependent")
                              : pick("免 MHC 限制", "MHC-Independent")}
                          </span>
                        </div>
                        <h3 className="imm-atlas-card-name">
                          {isEn ? ct.nameEn : ct.nameZh}
                        </h3>
                        <div className="imm-atlas-nickname">
                          {pick("辨認對象：", "Targets: ")}
                          {isEn ? ct.targetTypeEn : ct.targetTypeZh}
                        </div>
                      </div>
                    </div>

                    <p className="imm-atlas-desc">
                      {isEn ? ct.whatItCanDoEn : ct.whatItCanDoZh}
                    </p>

                    <div className="imm-procon-grid">
                      <div className="imm-procon-box pro">
                        <div className="imm-procon-title">
                          {pick("✓ 核心優勢", "✓ Strengths")}
                        </div>
                        <ul>
                          {(isEn ? ct.strengthsEn : ct.strengthsZh).map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="imm-procon-box con">
                        <div className="imm-procon-title">
                          {pick("△ 挑戰與風險", "△ Challenges & Risks")}
                        </div>
                        <ul>
                          {(isEn ? ct.challengesEn : ct.challengesZh).map((c) => (
                            <li key={c}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="imm-marker-row">
                      <span className="imm-marker-label">
                        {pick("FACS 辨認：", "ID / Gating:")}
                      </span>
                      {ct.identifyGating.map((g) => (
                        <span key={g} className="imm-marker-chip">
                          {g}
                        </span>
                      ))}
                    </div>

                    <div className="imm-qc-note">
                      <strong>{pick("品管與功能檢測：", "QC & Potency Assays: ")}</strong>
                      {(isEn ? ct.qcTestsEn : ct.qcTestsZh).join(" · ")}
                    </div>

                    <div className="imm-atlas-card-foot">
                      <span className="imm-io-count">
                        {pick(
                          `底盤：${cellShort(baseCell)}`,
                          `Base: ${cellShort(baseCell)}`
                        )}
                      </span>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            setSelectedCellId(ct.baseCellId);
                            setSelectedEdgeId(null);
                            setScenarioId("cell_therapy");
                            setFocusSelectedOnly(false);
                            setCenterView("network");
                          }}
                        >
                          <span>{pick("看作戰網", "Battlefield")}</span>
                        </button>
                        {ct.linkedPathways[0] && (
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() =>
                              onOpenIntracellularPathway(ct.linkedPathways[0], "core")
                            }
                          >
                            <span>{pick("看胞內路徑", "Pathway")}</span>
                            <ArrowRight size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== VIEW D: PD-L1 / PD-1 CANONICAL & NON-CANONICAL DEEP DIVE ==================== */}
        {centerView === "pdl1" && (
          <Pdl1ReviewPanel
            onOpenIntracellularPathway={onOpenIntracellularPathway}
          />
        )}
      </main>

      {/* ==================== RIGHT INSPECTOR: CELL INTRO & INTERACTION DETAIL ==================== */}
      <aside
        className={`right-panel ${mobileBottomOpen ? "mobile-open" : "mobile-collapsed"}`}
        aria-label={pick("免疫細胞與互動詳解面板", "Immune Cell & Interaction Inspector")}
      >
        <div className="mobile-panel-bar mobile-bottom-bar">
          <button
            id="imm-mobile-toggle-bottom"
            type="button"
            className="mobile-panel-trigger"
            aria-expanded={mobileBottomOpen}
            onClick={() => {
              setMobileBottomOpen((prev) => {
                const next = !prev;
                if (next) setMobileTopOpen(false);
                return next;
              });
            }}
          >
            <span className="mobile-panel-left">
              <Sparkles size={14} className="mobile-bar-icon" />
              <span className="mobile-panel-title">
                {selectedEdge
                  ? pick("互動機制詳解", "Interaction Details")
                  : pick("細胞介紹與關係", "Cell Guide & Links")}
              </span>
              <span className="mobile-panel-badge">
                {selectedEdge ? edgeVerb(selectedEdge) : cellShort(selectedCell)}
              </span>
            </span>
            <span className="mobile-panel-action">
              <span>{mobileBottomOpen ? pick("收合", "Hide") : pick("展開詳解", "Details")}</span>
              {mobileBottomOpen ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
            </span>
          </button>
        </div>

        <div className="inspector-body imm-inspector-body">
          {selectedEdge ? (
            <div className="imm-inspector-stack">
              <button
                type="button"
                className="btn btn-sm"
                style={{ alignSelf: "flex-start" }}
                onClick={() => setSelectedEdgeId(null)}
              >
                <ArrowLeft size={12} />
                <span>
                  {pick(
                    `返回「${cellShort(selectedCell)}」完整介紹`,
                    `Back to ${cellShort(selectedCell)} Guide`
                  )}
                </span>
              </button>

              {(() => {
                const src = IMMUNE_CELL_BY_ID.get(selectedEdge.source);
                const tgt = IMMUNE_CELL_BY_ID.get(selectedEdge.target);
                const kind = IMMUNE_KIND_BY_ID.get(selectedEdge.kind);
                const ivState = evaluateInteractionState(
                  selectedEdge,
                  activeInterventions,
                  locale
                );
                return (
                  <>
                    <div className="imm-detail-hero">
                      {kind && (
                        <span
                          className="imm-branch-tag"
                          style={{ background: kind.bg, color: kind.color }}
                        >
                          {isEn
                            ? `${kind.shortEn} · ${kind.labelEn}`
                            : `${kind.shortZh} · ${kind.labelZh}`}
                        </span>
                      )}
                      <h3 className="imm-edge-pair-title">
                        <span>{cellShort(src)}</span>
                        <ArrowRight size={15} />
                        <span>{cellShort(tgt)}</span>
                      </h3>
                      <div className="imm-edge-verb-big">{edgeVerb(selectedEdge)}</div>
                      <div className="imm-loc-line">
                        {pick("發生位置：", "Location: ")}
                        {isEn ? selectedEdge.tissueSiteEn : selectedEdge.tissueSiteZh}
                      </div>
                    </div>

                    {ivState.notes.length > 0 && (
                      <div className={`imm-iv-callout ${ivState.status}`}>
                        <strong>
                          {ivState.status === "blocked"
                            ? pick("✕ 干預效應：此連線目前被阻斷", "✕ Intervention: Interaction Blocked")
                            : pick("⚡ 干預效應：此連線火力強化", "⚡ Intervention: Interaction Boosted")}
                        </strong>
                        {ivState.notes.map((n, i) => (
                          <p key={i}>{n}</p>
                        ))}
                      </div>
                    )}

                    <div className="info-card">
                      <div className="info-card-title">
                        {pick("分子機制（白話解說）", "Molecular Mechanism")}
                      </div>
                      <p className="info-card-text">
                        {isEn ? selectedEdge.mechanismEn : selectedEdge.mechanismZh}
                      </p>
                    </div>

                    <div className="info-card">
                      <div className="info-card-title">
                        {pick("關鍵配體 ↔ 受體分子對", "Ligand ↔ Receptor Pairs")}
                      </div>
                      {selectedEdge.molecules.map((mol, i) => (
                        <div key={i} className="imm-mol-box">
                          <div className="imm-mol-pair">
                            <span>{isEn ? mol.ligandEn : mol.ligand}</span>
                            <ArrowRight size={12} />
                            <span>{isEn ? mol.receptorEn : mol.receptor}</span>
                          </div>
                          <div className="imm-mol-links">
                            {mol.genes.map((g) => (
                              <a
                                key={g}
                                href={`https://www.genecards.org/cgi-bin/carddisp.pl?gene=${encodeURIComponent(g)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="ext-link"
                              >
                                <span>{g} (GeneCards)</span>
                                <ExternalLink size={10} />
                              </a>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="info-card">
                      <div className="info-card-title">
                        {pick("實驗室怎麼量測這條關係？", "Wet-Lab Readout & Assays")}
                      </div>
                      <p className="info-card-text">
                        {isEn ? selectedEdge.labAssayEn : selectedEdge.labAssayZh}
                      </p>
                    </div>

                    <div style={{ display: "flex", gap: 8 }}>
                      {src && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => handleSelectCell(src.id, true)}
                        >
                          {pick(`看 ${cellShort(src)}`, `Inspect ${cellShort(src)}`)}
                        </button>
                      )}
                      {tgt && (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          style={{ flex: 1 }}
                          onClick={() => handleSelectCell(tgt.id, true)}
                        >
                          {pick(`看 ${cellShort(tgt)}`, `Inspect ${cellShort(tgt)}`)}
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          ) : (
            <div className="imm-inspector-stack">
              <div className="imm-detail-hero">
                <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                  <svg viewBox="-34 -34 68 68" className="imm-mini-glyph" aria-hidden="true">
                    {renderCellGlyph(selectedCell.id, selectedCell.color)}
                  </svg>
                  <div style={{ minWidth: 0 }}>
                    <div className="imm-atlas-card-badges">
                      <span
                        className="imm-branch-tag"
                        style={{
                          background: `${selectedCell.color}18`,
                          color: selectedCell.color,
                        }}
                      >
                        {isEn ? selectedCell.branchLabelEn : selectedCell.branchLabelZh}
                      </span>
                      <span className="imm-lineage-tag">
                        {isEn ? selectedCell.lineageLabelEn : selectedCell.lineageLabelZh}
                      </span>
                    </div>
                    <h2 className="imm-cell-title">
                      {isEn ? selectedCell.nameEn : selectedCell.nameZh}
                    </h2>
                    <div className="imm-cell-en">
                      {isEn ? selectedCell.nameZh : selectedCell.nameEn}
                    </div>
                  </div>
                </div>
                <div className="imm-nickname-pill">
                  {pick("定位：", "Role: ")}
                  {isEn ? selectedCell.roleNicknameEn : selectedCell.roleNicknameZh}
                </div>
                <div className="imm-loc-line">
                  {pick("常駐位置：", "Tissue Niche: ")}
                  {isEn ? selectedCell.locationEn : selectedCell.locationZh}
                </div>
              </div>

              <div className="imm-atlas-analogy">
                <strong>{pick("💡 新手白話比喻：", "💡 Intuition / Analogy: ")}</strong>
                {isEn ? selectedCell.beginnerAnalogyEn : selectedCell.beginnerAnalogyZh}
              </div>

              <div className="info-card">
                <div
                  className="info-card-title"
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}
                >
                  <span>
                    {pick("經典表面受體結構圖", "Surface Receptor Schematic")}
                  </span>
                  <button
                    type="button"
                    className="imm-inline-jump"
                    onClick={() => {
                      setAtlasDiagramMode("receptors");
                      setCenterView("atlas");
                    }}
                  >
                    {pick("放大圖解 →", "Expand →")}
                  </button>
                </div>
                <CellReceptorBlueprint cellId={selectedCell.id} compact />
              </div>

              <div className="info-card">
                <div className="info-card-title">
                  {pick("核心功能與運作機制", "Core Function & Mechanism")}
                </div>
                <p className="info-card-text">
                  {isEn ? selectedCell.howItWorksEn : selectedCell.howItWorksZh}
                </p>
              </div>

              <div className="info-card">
                <div className="info-card-title">
                  {pick("流式細胞儀表面標記（FACS Markers）", "Flow Cytometry (FACS) Markers")}
                </div>
                <div className="imm-chip-wrap">
                  {selectedCell.facsMarkers.map((m) => (
                    <span key={m} className="imm-marker-chip">
                      {m}
                    </span>
                  ))}
                </div>
                <div className="info-card-title" style={{ marginTop: 10 }}>
                  {pick("主要分泌物與效應分子", "Secreted Cytokines & Effectors")}
                </div>
                <div className="imm-chip-wrap">
                  {(isEn
                    ? selectedCell.secretedFactorsEn
                    : selectedCell.secretedFactors
                  ).map((f) => (
                    <span key={f} className="imm-secretion-chip">
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              {selectedCell.cellTherapy && (
                <div className="info-card imm-therapy-inspector-card">
                  <div
                    className="info-card-title"
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#0f766e" }}>
                      <FlaskConical size={13} />
                      <span>{pick("細胞治療應用與辨認", "Cell Therapy & Identification")}</span>
                    </span>
                    <button
                      type="button"
                      className="imm-inline-jump"
                      onClick={() => setCenterView("therapy")}
                    >
                      {pick("總覽 →", "All →")}
                    </button>
                  </div>
                  <div className="imm-chip-wrap" style={{ marginBottom: 6 }}>
                    {selectedCell.cellTherapy.modalities.map((m) => (
                      <span key={m} className="imm-modality-pill">
                        {m}
                      </span>
                    ))}
                  </div>
                  <p className="info-card-text" style={{ marginBottom: 8 }}>
                    {isEn
                      ? selectedCell.cellTherapy.canDoEn
                      : selectedCell.cellTherapy.canDoZh}
                  </p>
                  <div className="imm-mini-subhead">
                    {pick("辨認與品管標記（FACS / QC）", "Identification & QC Markers")}
                  </div>
                  <div className="imm-chip-wrap" style={{ marginBottom: 6 }}>
                    {selectedCell.cellTherapy.identifyMarkers.map((mk) => (
                      <span key={mk} className="imm-marker-chip">
                        {mk}
                      </span>
                    ))}
                  </div>
                  <p className="info-card-text" style={{ fontSize: 11.5 }}>
                    <strong>{pick("檢測重點：", "QC Assays: ")}</strong>
                    {isEn
                      ? selectedCell.cellTherapy.qcAssaysEn
                      : selectedCell.cellTherapy.qcAssaysZh}
                  </p>
                </div>
              )}

              {selectedCell.subtypes.length > 0 && (
                <div className="info-card">
                  <div className="info-card-title">
                    {pick("常見亞型分工（Subtypes）", "Major Subtypes")}
                  </div>
                  <div className="imm-subtype-list">
                    {selectedCell.subtypes.map((st) => (
                      <div key={st.name} className="imm-subtype-item">
                        <strong>{isEn ? st.nameEn : st.name}</strong>
                        <span>{isEn ? st.descEn : st.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* OUTGOING */}
              <div className="info-card">
                <div className="info-card-title">
                  {pick(
                    `它去抓誰／找誰／殺誰／管誰（主動輸出 · ${outgoingEdges.length}）`,
                    `Outgoing Actions — Captures / Recruits / Kills (${outgoingEdges.length})`
                  )}
                </div>
                {outgoingEdges.length === 0 ? (
                  <p className="info-card-text">
                    {pick("此細胞主要作為接收訊號或標靶角色。", "Acts primarily as a target or downstream responder.")}
                  </p>
                ) : (
                  <div className="imm-rel-list">
                    {outgoingEdges.map((edge) => {
                      const tgt = IMMUNE_CELL_BY_ID.get(edge.target);
                      const kind = IMMUNE_KIND_BY_ID.get(edge.kind);
                      return (
                        <button
                          key={edge.id}
                          type="button"
                          className="imm-rel-btn"
                          onClick={() => handleSelectEdge(edge)}
                        >
                          <div className="imm-rel-top">
                            {kind && (
                              <span
                                className="imm-rel-kind"
                                style={{ background: kind.bg, color: kind.color }}
                              >
                                {isEn ? kind.shortEn : kind.shortZh}
                              </span>
                            )}
                            <span className="imm-rel-partner">
                              → {cellShort(tgt)}
                            </span>
                          </div>
                          <div className="imm-rel-verb">{edgeVerb(edge)}</div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* INCOMING */}
              <div className="info-card">
                <div className="info-card-title">
                  {pick(
                    `誰找它／影響它／管住它（上游輸入 · ${incomingEdges.length}）`,
                    `Incoming Signals — Recruited / Regulated By (${incomingEdges.length})`
                  )}
                </div>
                {incomingEdges.length === 0 ? (
                  <p className="info-card-text">
                    {pick("屬於最上游啟動者。", "Acts as an upstream initiator.")}
                  </p>
                ) : (
                  <div className="imm-rel-list">
                    {incomingEdges.map((edge) => {
                      const src = IMMUNE_CELL_BY_ID.get(edge.source);
                      const kind = IMMUNE_KIND_BY_ID.get(edge.kind);
                      return (
                        <button
                          key={edge.id}
                          type="button"
                          className="imm-rel-btn"
                          onClick={() => handleSelectEdge(edge)}
                        >
                          <div className="imm-rel-top">
                            {kind && (
                              <span
                                className="imm-rel-kind"
                                style={{ background: kind.bg, color: kind.color }}
                              >
                                {isEn ? kind.shortEn : kind.shortZh}
                              </span>
                            )}
                            <span className="imm-rel-partner">
                              {pick(`來自 ${cellShort(src)}`, `From ${cellShort(src)}`)}
                            </span>
                          </div>
                          <div className="imm-rel-verb">{edgeVerb(edge)}</div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Key Receptors */}
              <div className="info-card">
                <div className="info-card-title">
                  {pick("關鍵分子外部資料庫直連", "Key Molecular Markers (NCBI / GeneCards)")}
                </div>
                <div className="imm-receptor-links">
                  {selectedCell.keyReceptors.map((rec) => (
                    <div key={rec.symbol} className="imm-rec-row">
                      <div>
                        <strong className="imm-rec-sym">{rec.symbol}</strong>
                        <span className="imm-rec-zh">
                          {isEn ? rec.nameEn : rec.nameZh}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <a
                          href={`https://www.ncbi.nlm.nih.gov/gene/?term=${encodeURIComponent(rec.symbol)}[Gene+Name]+AND+Homo+sapiens[Organism]`}
                          target="_blank"
                          rel="noreferrer"
                          className="ext-link"
                        >
                          <span>NCBI</span>
                          <ExternalLink size={10} />
                        </a>
                        <a
                          href={`https://www.genecards.org/cgi-bin/carddisp.pl?gene=${encodeURIComponent(rec.symbol)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="ext-link"
                        >
                          <span>GeneCards</span>
                          <ExternalLink size={10} />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Intracellular Pathway Deep-Dive */}
              <div className="info-card">
                <div className="info-card-title" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <GitBranch size={13} />
                  <span>
                    {pick(
                      "深入看這顆細胞裡面的訊號傳遞路徑",
                      "Dive Into Intracellular Signaling Pathways"
                    )}
                  </span>
                </div>
                <div className="imm-chip-wrap">
                  {selectedCell.linkedPathways.map((pid) => {
                    const entry = ENTRY_NAME_MAP.get(pid);
                    if (!entry) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        className="imm-pathway-jump"
                        onClick={() => onOpenIntracellularPathway(pid, "core")}
                      >
                        <Layers size={11} />
                        <span>
                          {isEn ? entry.shortNameEn ?? entry.shortName : entry.shortName}
                        </span>
                        <ArrowRight size={11} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
