from pathlib import Path
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_and_unified_pool_stats():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["architecture"] == "unified_knowledge_graph_pool_v2"
    assert body["pathways_loaded"] == 32
    assert body["pool"]["total_proteins"] >= 320
    assert body["pool"]["shared_hub_proteins"] >= 65

    stats_resp = client.get("/api/pool/stats")
    assert stats_resp.status_code == 200
    assert stats_resp.json()["total_interactions"] >= 480


def test_tgfb_core_vs_full_non_smad_extraction_and_crosstalk():
    core = client.get("/api/pool/subgraph/pathway/tgfb_smad?detail=core").json()
    full = client.get("/api/pool/subgraph/pathway/tgfb_smad?detail=full").json()

    core_syms = {n["symbol"] for n in core["nodes"]}
    full_syms = {n["symbol"] for n in full["nodes"]}

    assert {"TGFB1", "TGFBR2", "TGFBR1", "SMAD2", "SMAD3", "SMAD4", "SMAD7", "SERPINE1"} <= core_syms
    assert "MAP3K7" not in core_syms
    # Full mode dynamically pulls Latent activation + Non-SMAD branches + shared PI3K/AKT/MAPK/NF-kB pool hubs!
    assert {"ITGAV", "LTBP1", "TGFBR3", "BAMBI", "TRAF6", "MAP3K7", "MAPK14", "MAPK8", "RHOA", "ROCK1", "AKT1", "MTOR", "MAPK1", "RELA"} <= full_syms

    # Simulate TGFB1 stimulation in Full mode: should activate BOTH Canonical SMAD AND Non-SMAD/Crosstalk branches!
    sim_resp = client.post(
        "/api/simulate",
        json={"pathway_id": "tgfb_smad", "detail_level": "full", "perturbations": {"TGFB1": 1.8}},
    )
    assert sim_resp.status_code == 200
    nodes = sim_resp.json()["nodes"]
    assert nodes["SMAD3"]["predicted_activity"] > 0.5
    assert nodes["SERPINE1"]["predicted_activity"] > 0.5
    assert nodes["MAP3K7"]["predicted_activity"] > 0.35
    assert nodes["MAPK14"]["predicted_activity"] > 0.3
    assert nodes["ROCK1"]["predicted_activity"] > 0.3
    assert nodes["AKT1"]["predicted_activity"] > 0.3


def test_dynamic_protein_seed_extraction():
    # Purely click TGFB1 or shared hub GSK3B from the protein pool -> dynamically extracts connected pathways!
    r_tgf = client.get("/api/pool/subgraph/protein/TGFB1?include_extended=true")
    assert r_tgf.status_code == 200
    syms = {n["symbol"] for n in r_tgf.json()["nodes"]}
    assert {"TGFB1", "TGFBR1", "SMAD3", "TRAF6", "PIK3CA", "RHOA"} <= syms

    r_gsk = client.get("/api/pool/subgraph/protein/GSK3B")
    assert r_gsk.status_code == 200
    gsk_syms = {n["symbol"] for n in r_gsk.json()["nodes"]}
    # GSK3B bridges PI3K/AKT (AKT1, GYS2) AND Wnt (DVL1, APC, CTNNB1)!
    assert {"AKT1", "GYS2", "DVL1", "CTNNB1"} <= gsk_syms


def test_liver_double_negative_and_kras_bypass():
    r1 = client.post(
        "/api/simulate",
        json={"pathway_id": "pi3k_akt", "perturbations": {"INS": 1.8}},
    )
    assert r1.status_code == 200
    n1 = r1.json()["nodes"]
    assert n1["AKT1"]["predicted_activity"] > 0.5
    assert n1["GSK3B"]["predicted_activity"] < -0.5
    assert n1["GYS2"]["predicted_activity"] > 0.4
    assert n1["PCK1"]["predicted_activity"] < -0.4

    r2 = client.post(
        "/api/simulate",
        json={"pathway_id": "egfr_mapk", "perturbations": {"EGFR": -2.0, "KRAS": 2.0}},
    )
    assert r2.status_code == 200
    n2 = r2.json()["nodes"]
    assert n2["MAPK1"]["predicted_activity"] > 0.7
    assert n2["CCND1"]["predicted_activity"] > 0.7


def test_deg_csv_comparison_and_discordance():
    sample_csv = (
        Path(__file__).resolve().parents[2]
        / "data"
        / "sample_experiments"
        / "liver_insulin_resistance_deg.csv"
    )
    with sample_csv.open("rb") as f:
        resp = client.post(
            "/api/compare/deg",
            data={
                "pathway_id": "pi3k_akt",
                "perturbations_json": '{"INS": 1.5, "INSR": -1.6}',
                "dataset_name": "Liver IR Test",
            },
            files={"file": ("liver_ir.csv", f, "text/csv")},
        )
    assert resp.status_code == 200
    data = resp.json()
    assert data["matched_genes"] == 13
    mtor_row = next(r for r in data["rows"] if r["gene"] == "MTOR")
    assert mtor_row["status"] == "discordant"


def test_four_new_canonical_pathways():
    # 1. Notch: DLL1 activates HES1/MYC; DAPT (PSEN1=-2) shuts it down
    n_on = client.post("/api/simulate", json={"pathway_id": "notch", "perturbations": {"DLL1": 1.8}}).json()["nodes"]
    assert n_on["HES1"]["predicted_activity"] > 0.4
    assert n_on["MYC"]["predicted_activity"] > 0.35
    n_dapt = client.post("/api/simulate", json={"pathway_id": "notch", "perturbations": {"DLL1": 1.8, "PSEN1": -2.0}}).json()["nodes"]
    assert n_dapt["HES1"]["predicted_activity"] < -0.4

    # 2. Hippo/YAP-TAZ: High RhoA tension inhibits LATS1 -> releases YAP1 -> activates CTGF (CCN2)
    h_stiff = client.post("/api/simulate", json={"pathway_id": "hippo_yap", "perturbations": {"RHOA": 1.9}}).json()["nodes"]
    assert h_stiff["LATS1"]["predicted_activity"] < -0.5
    assert h_stiff["YAP1"]["predicted_activity"] > 0.4
    assert h_stiff["CCN2"]["predicted_activity"] > 0.25

    # 3. GPCR/cAMP-PKA: Glucagon stimulates PKA -> inhibits GYS2 and activates CREB1 -> PCK1
    g_on = client.post("/api/simulate", json={"pathway_id": "gpcr_camp", "perturbations": {"GCG": 1.8}}).json()["nodes"]
    assert g_on["PRKACA"]["predicted_activity"] > 0.4
    assert g_on["GYS2"]["predicted_activity"] < -0.35
    assert g_on["PCK1"]["predicted_activity"] > 0.3

    # 4. p53 / Mitochondrial Apoptosis: Venetoclax (BCL2=-2) + TP53 triggers BAX -> CYCS -> CASP3 -> PARP1
    a_on = client.post("/api/simulate", json={"pathway_id": "apoptosis", "perturbations": {"TP53": 1.5, "BCL2": -2.0}}).json()["nodes"]
    assert a_on["BAX"]["predicted_activity"] > 0.7
    assert a_on["CASP3"]["predicted_activity"] > 0.4
    assert a_on["PARP1"]["predicted_activity"] > 0.35


def test_additional_four_pathways_v4():
    # 5. Hedgehog: SHH triple-negative activates GLI1; Vismodegib (SMO=-2) blocks it
    hh_on = client.post("/api/simulate", json={"pathway_id": "hedgehog", "perturbations": {"SHH": 1.8}}).json()["nodes"]
    assert hh_on["PTCH1"]["predicted_activity"] < -0.4
    assert hh_on["SMO"]["predicted_activity"] > 0.35
    assert hh_on["GLI1"]["predicted_activity"] > 0.3
    hh_vis = client.post("/api/simulate", json={"pathway_id": "hedgehog", "perturbations": {"SHH": 1.8, "SMO": -2.0}}).json()["nodes"]
    assert hh_vis["GLI1"]["predicted_activity"] < -0.4

    # 6. AMPK / Autophagy: Metformin (PRKAA1=+1.8) suppresses MTOR, activates LC3B, clears p62 (SQSTM1 < 0)
    am_on = client.post("/api/simulate", json={"pathway_id": "ampk_autophagy", "perturbations": {"PRKAA1": 1.8}}).json()["nodes"]
    assert am_on["MTOR"]["predicted_activity"] < -0.5
    assert am_on["MAP1LC3B"]["predicted_activity"] > 0.45
    assert am_on["SQSTM1"]["predicted_activity"] < -0.35

    # 7. Integrin / FAK: FN1 adhesion activates PTK2/SRC/RAC1 and (in full mode) AKT1 + MAPK1 crosstalk
    fk_full = client.post("/api/simulate", json={"pathway_id": "integrin_fak", "detail_level": "full", "perturbations": {"FN1": 1.8}}).json()["nodes"]
    assert fk_full["PTK2"]["predicted_activity"] > 0.5
    assert fk_full["RAC1"]["predicted_activity"] > 0.35
    assert fk_full["AKT1"]["predicted_activity"] > 0.3

    # 8. ER Stress / UPR: BiP depletion (HSPA5=-1.8) releases IRE1/XBP1 and PERK/CHOP -> represses BCL2 & activates PUMA
    er_on = client.post("/api/simulate", json={"pathway_id": "er_stress_upr", "perturbations": {"HSPA5": -1.8}}).json()["nodes"]
    assert er_on["XBP1"]["predicted_activity"] > 0.5
    assert er_on["DDIT3"]["predicted_activity"] > 0.4
    assert er_on["BCL2"]["predicted_activity"] < -0.35
    assert er_on["BBC3"]["predicted_activity"] > 0.35


def test_immunology_branch_atlas_and_integrity():
    resp = client.get("/api/immunology/atlas")
    assert resp.status_code == 200
    atlas = resp.json()
    cells = atlas["cells"]
    interactions = atlas["interactions"]
    scenarios = atlas["scenarios"]
    interventions = atlas["interventions"]

    assert len(cells) == 12
    assert len(interactions) == 28
    assert len(scenarios) == 7
    assert len(interventions) == 7
    cell_therapies = atlas.get("cellTherapies", [])
    assert len(cell_therapies) == 7

    cell_ids = {c["id"] for c in cells}
    kind_ids = {k["id"] for k in atlas["interactionKinds"]}
    scen_ids = {s["id"] for s in scenarios}
    intv_ids = {iv["id"] for iv in interventions}
    pathway_ids = {p["id"] for p in client.get("/api/pathways").json()["pathways"]}

    for cell in cells:
        assert cell["facsMarkers"]
        assert "cellTherapy" in cell and cell["cellTherapy"]["identifyMarkers"]
        for pw in cell["linkedPathways"]:
            assert pw in pathway_ids

    for ct in cell_therapies:
        assert ct["baseCellId"] in cell_ids
        assert ct["identifyGating"]
        for pw in ct["linkedPathways"]:
            assert pw in pathway_ids

    for edge in interactions:
        assert edge["source"] in cell_ids
        assert edge["target"] in cell_ids
        assert edge["kind"] in kind_ids
        for sc in edge["scenarios"]:
            assert sc in scen_ids
        for iv in edge.get("interventionEffects", {}):
            assert iv in intv_ids

    dc_resp = client.get("/api/immunology/cell/dc")
    assert dc_resp.status_code == 200
    dc = dc_resp.json()
    assert dc["cell"]["id"] == "dc"
    assert any(e["target"] == "cd4_t" for e in dc["outgoing"])
    assert any(e["target"] == "cd8_t" for e in dc["outgoing"])

    # Verify tumor escape MHC-I loss toggles NK boost + CD8 block
    nk_kill = next(e for e in interactions if e["id"] == "im_nk_target_kill")
    cd8_kill = next(e for e in interactions if e["id"] == "im_cd8_target_kill")
    assert nk_kill["interventionEffects"]["mhc1_loss"]["status"] == "boosted"
    assert cd8_kill["interventionEffects"]["mhc1_loss"]["status"] == "blocked"
    # Verify CAR-T infusion boosts CD8 killing & antigen loss rescues via NK
    assert cd8_kill["interventionEffects"]["car_t_infusion"]["status"] == "boosted"
    assert cd8_kill["interventionEffects"]["antigen_loss"]["status"] == "blocked"
    assert nk_kill["interventionEffects"]["antigen_loss"]["status"] == "boosted"


def test_batch1_drive_pathways_v5():
    # 1. Ferroptosis: Erastin (SLC7A11 KO) drops GPX4 and surges ALOX15 lipid peroxidation
    fer = client.post("/api/simulate", json={"pathway_id": "ferroptosis", "perturbations": {"SLC7A11": -1.8}}).json()["nodes"]
    assert fer["GPX4"]["predicted_activity"] < -0.5
    assert fer["ALOX15"]["predicted_activity"] > 0.30

    # 2. Necroptosis & Pyroptosis: TNF + CASP8 KO activates MLKL; NLRP3 activates GSDMD + IL1B
    nec = client.post("/api/simulate", json={"pathway_id": "necroptosis", "perturbations": {"TNF": 1.8, "CASP8": -1.8}}).json()["nodes"]
    assert nec["RIPK3"]["predicted_activity"] > 0.6
    assert nec["MLKL"]["predicted_activity"] > 0.5
    pyro = client.post("/api/simulate", json={"pathway_id": "necroptosis", "perturbations": {"TLR4": 1.6, "NLRP3": 1.8}}).json()["nodes"]
    assert pyro["GSDMD"]["predicted_activity"] > 0.6
    assert pyro["IL1B"]["predicted_activity"] > 0.6

    # 3. Senescence: ATM activation arrests E2F1 and drives SASP IL6/CXCL10
    sen = client.post("/api/simulate", json={"pathway_id": "senescence", "perturbations": {"ATM": 1.8}}).json()["nodes"]
    assert sen["CDKN1A"]["predicted_activity"] > 0.5
    assert sen["E2F1"]["predicted_activity"] < -0.25
    assert sen["IL6"]["predicted_activity"] > 0.4

    # 4. DDR: ATM activates RAD51 HR repair and arrests CDK2
    ddr = client.post("/api/simulate", json={"pathway_id": "dna_damage", "perturbations": {"ATM": 1.8}}).json()["nodes"]
    assert ddr["RAD51"]["predicted_activity"] > 0.4
    assert ddr["CDK2"]["predicted_activity"] < -0.25


def test_batch2_drive_pathways_v51():
    # 1. Tumor Angiogenesis: VHL loss drives HIF1A -> VEGFA -> KDR -> NOS3 & MAPK1
    ang = client.post("/api/simulate", json={"pathway_id": "angiogenesis", "perturbations": {"VHL": -1.8}}).json()["nodes"]
    assert ang["HIF1A"]["predicted_activity"] > 0.7
    assert ang["VEGFA"]["predicted_activity"] > 0.5
    assert ang["KDR"]["predicted_activity"] > 0.4
    assert ang["NOS3"]["predicted_activity"] > 0.25

    # 2. EMT: TGFB1 + HGF activates SNAI1/ZEB1, represses CDH1, and elevates VIM + MMP9
    emt = client.post("/api/simulate", json={"pathway_id": "emt", "perturbations": {"TGFB1": 1.8, "HGF": 1.5}}).json()["nodes"]
    assert emt["SNAI1"]["predicted_activity"] > 0.5
    assert emt["CDH1"]["predicted_activity"] < -0.5
    assert emt["VIM"]["predicted_activity"] > 0.45
    assert emt["MMP9"]["predicted_activity"] > 0.35

    # 3. Adherens Junction: EGFR/SRC activation disrupts CDH1 & CTNNB1 junctional complex
    aj = client.post("/api/simulate", json={"pathway_id": "adherens_junction", "perturbations": {"EGFR": 1.8, "SRC": 1.6}}).json()["nodes"]
    assert aj["CDH1"]["predicted_activity"] < -0.4
    assert aj["CTNNA1"]["predicted_activity"] < -0.3

    # 4. Fibrosis: TGFB1 + PDGFB drives myofibroblast ACTA2, COL1A1, and CCN2
    fib = client.post("/api/simulate", json={"pathway_id": "fibrosis", "perturbations": {"TGFB1": 1.8, "PDGFB": 1.5}}).json()["nodes"]
    assert fib["ACTA2"]["predicted_activity"] > 0.5
    assert fib["COL1A1"]["predicted_activity"] > 0.5
    assert fib["CCN2"]["predicted_activity"] > 0.4


def test_batch3_drive_pathways_v52():
    # 1. Cell Cycle: CCND1 + CCNB1 drives E2F1, CDK1, PLK1, and Separase (ESPL1); Palbociclib (CDK4 KO) arrests E2F1
    cc_on = client.post("/api/simulate", json={"pathway_id": "cell_cycle", "perturbations": {"CCND1": 1.8, "CCNB1": 1.6}}).json()["nodes"]
    assert cc_on["E2F1"]["predicted_activity"] > 0.45
    assert cc_on["CDK1"]["predicted_activity"] > 0.35
    assert cc_on["ESPL1"]["predicted_activity"] > 0.25
    cc_palbo = client.post("/api/simulate", json={"pathway_id": "cell_cycle", "perturbations": {"CCND1": 1.5, "CDK4": -2.0}}).json()["nodes"]
    assert cc_palbo["E2F1"]["predicted_activity"] < -0.45

    # 2. Nuclear Receptor: Dexamethasone (NR3C1 OE) induces GILZ & transrepresses NF-kB (RELA); Enzalutamide (AR KO) drops PSA (KLK3)
    nr_dex = client.post("/api/simulate", json={"pathway_id": "nuclear_receptor", "perturbations": {"NR3C1": 1.9}}).json()["nodes"]
    assert nr_dex["TSC22D3"]["predicted_activity"] > 0.6
    assert nr_dex["RELA"]["predicted_activity"] < -0.6
    nr_enz = client.post("/api/simulate", json={"pathway_id": "nuclear_receptor", "perturbations": {"AR": -1.8}}).json()["nodes"]
    assert nr_enz["KLK3"]["predicted_activity"] < -0.6

    # 3. Cytoskeleton: RAC1 + CDC42 drives ARP2/3 -> ACTB & suppresses STMN1; GSK3B OE collapses MAPT -> TUBA1A -> KIF5B
    cy_mig = client.post("/api/simulate", json={"pathway_id": "cytoskeleton", "perturbations": {"RAC1": 1.8, "CDC42": 1.6}}).json()["nodes"]
    assert cy_mig["ACTR2"]["predicted_activity"] > 0.6
    assert cy_mig["ACTB"]["predicted_activity"] > 0.5
    cy_tau = client.post("/api/simulate", json={"pathway_id": "cytoskeleton", "perturbations": {"GSK3B": 1.9}}).json()["nodes"]
    assert cy_tau["MAPT"]["predicted_activity"] < -0.6
    assert cy_tau["TUBA1A"]["predicted_activity"] < -0.4
    assert cy_tau["KIF5B"]["predicted_activity"] < -0.3

    # 4. Epigenetics: BETi (BRD4 KO) + HDACi (HDAC1 KO) drops MYC and reactivates CDKN1A; EZH2i reactivates CDKN2A
    ep_tx = client.post("/api/simulate", json={"pathway_id": "epigenetics", "perturbations": {"BRD4": -1.9, "HDAC1": -1.7}}).json()["nodes"]
    assert ep_tx["MYC"]["predicted_activity"] < -0.6
    assert ep_tx["CDKN1A"]["predicted_activity"] > 0.4
    ep_ezh = client.post("/api/simulate", json={"pathway_id": "epigenetics", "perturbations": {"EZH2": -2.0}}).json()["nodes"]
    assert ep_ezh["CDKN2A"]["predicted_activity"] > 0.6

    # 5. ESC Pluripotency: 2i+LIF boosts NANOG & represses GATA6; OCT4 KO + FGF2 + BMP4 KO unleashes GATA6 & PAX6
    pl_2i = client.post("/api/simulate", json={"pathway_id": "pluripotency", "perturbations": {"LIF": 1.8, "GSK3B": -1.8, "MAPK1": -1.8}}).json()["nodes"]
    assert pl_2i["NANOG"]["predicted_activity"] > 0.45
    assert pl_2i["GATA6"]["predicted_activity"] < -0.5
    pl_diff = client.post("/api/simulate", json={"pathway_id": "pluripotency", "perturbations": {"POU5F1": -1.8, "FGF2": 1.6, "BMP4": -1.6}}).json()["nodes"]
    assert pl_diff["GATA6"]["predicted_activity"] > 0.4
    assert pl_diff["PAX6"]["predicted_activity"] > 0.5


def test_batch4_drive_pathways_v60():
    # 1. p38 / JNK Stress MAPK: TNF + IL1B elevates MK2 -> HSPB1 and c-Jun -> PTGS2 (COX-2)
    sm = client.post("/api/simulate", json={"pathway_id": "stress_mapk", "perturbations": {"TNF": 1.8, "IL1B": 1.6}}).json()["nodes"]
    assert sm["MAPKAPK2"]["predicted_activity"] > 0.4
    assert sm["PTGS2"]["predicted_activity"] > 0.4

    # 2. Translation & Stress Granules: PKR/GCN2 drives G3BP1/ATF4; mTOR drives MYC
    tr_sg = client.post("/api/simulate", json={"pathway_id": "translation_stress", "perturbations": {"EIF2AK2": 1.8, "EIF2AK4": 1.5}}).json()["nodes"]
    assert tr_sg["G3BP1"]["predicted_activity"] > 0.4
    assert tr_sg["ATF4"]["predicted_activity"] > 0.4
    tr_m = client.post("/api/simulate", json={"pathway_id": "translation_stress", "perturbations": {"MTOR": 1.8}}).json()["nodes"]
    assert tr_m["MYC"]["predicted_activity"] > 0.35

    # 3. RNA & m6A: METTL3 OE boosts YTHDF1 -> MYC; DROSHA -> AGO2 -> XRN1
    rn = client.post("/api/simulate", json={"pathway_id": "rna_m6a", "perturbations": {"METTL3": 1.8, "METTL14": 1.5}}).json()["nodes"]
    assert rn["YTHDF1"]["predicted_activity"] > 0.4
    assert rn["MYC"]["predicted_activity"] > 0.35

    # 4. Vesicle Trafficking: CLTC + RAB5A activates LAMP1 & CD63 exosomes
    vs = client.post("/api/simulate", json={"pathway_id": "vesicle_trafficking", "perturbations": {"CLTC": 1.8, "RAB5A": 1.5}}).json()["nodes"]
    assert vs["LAMP1"]["predicted_activity"] > 0.25
    assert vs["CD63"]["predicted_activity"] > 0.25

    # 5. Phosphoinositide & Ca2+: PTEN + SHIP1 loss surges AKT1; PLCG1 activates CALM1
    lp = client.post("/api/simulate", json={"pathway_id": "lipid_phosphoinositide", "perturbations": {"PIK3CA": 1.4, "PTEN": -1.8, "INPP5D": -1.8}}).json()["nodes"]
    assert lp["AKT1"]["predicted_activity"] > 0.6


def test_whole_cell_cross_pathway_simulation():
    resp = client.post(
        "/api/simulate/whole-cell",
        json={"perturbations": {"AKT1": 1.8}},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["totalAffectedProteins"] >= 10
    assert body["totalPathwaysImpacted"] >= 5
    ranked_ids = [r["pathwayId"] for r in body["pathwayRanking"]]
    assert "pi3k_akt" in ranked_ids





