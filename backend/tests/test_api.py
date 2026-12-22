from pathlib import Path
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_and_pathways():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["pathways_loaded"] == 6

    p_resp = client.get("/api/pathways")
    assert p_resp.status_code == 200
    ids = {p["id"] for p in p_resp.json()["pathways"]}
    assert ids == {
        "canonical_tgfb_smad",
        "canonical_tnf_nfkb",
        "canonical_wnt_betacatenin",
        "liver_insulin_pi3k_akt",
        "lung_ifn_jak_stat",
        "epithelium_egfr_mapk",
    }


def test_tgfb_smad_cascade_and_smad4_loss():
    r1 = client.post(
        "/api/simulate",
        json={"pathway_id": "canonical_tgfb_smad", "perturbations": {"TGFB1": 1.8}},
    )
    assert r1.status_code == 200
    n1 = r1.json()["nodes"]
    assert n1["SMAD3"]["predicted_activity"] > 0.6
    assert n1["SERPINE1"]["predicted_activity"] > 0.5
    assert n1["SMAD7"]["predicted_activity"] > 0.4

    # SMAD4 knockout blocks transcriptional output despite upstream SMAD3 phosphorylation
    r2 = client.post(
        "/api/simulate",
        json={
            "pathway_id": "canonical_tgfb_smad",
            "perturbations": {"TGFB1": 1.8, "SMAD4": -2.0},
        },
    )
    assert r2.status_code == 200
    n2 = r2.json()["nodes"]
    assert n2["SMAD3"]["predicted_activity"] > 0.6
    assert n2["SERPINE1"]["predicted_activity"] < -0.8


def test_liver_double_negative_signaling():
    # Insulin stimulation should activate AKT1, inhibit GSK3B, activate GYS2, and suppress PCK1
    resp = client.post(
        "/api/simulate",
        json={"pathway_id": "liver_insulin_pi3k_akt", "perturbations": {"INS": 1.8}},
    )
    assert resp.status_code == 200
    nodes = resp.json()["nodes"]
    assert nodes["AKT1"]["predicted_activity"] > 0.5
    assert nodes["GSK3B"]["predicted_activity"] < -0.5
    assert nodes["GYS2"]["predicted_activity"] > 0.4
    assert nodes["FOXO1"]["predicted_activity"] < -0.5
    assert nodes["PCK1"]["predicted_activity"] < -0.4
    assert nodes["MTOR"]["predicted_activity"] > 0.4


def test_epithelium_kras_bypass_and_mek_blockade():
    # KRAS constitutive activation bypasses EGFR inhibition
    r1 = client.post(
        "/api/simulate",
        json={
            "pathway_id": "epithelium_egfr_mapk",
            "perturbations": {"EGFR": -2.0, "KRAS": 2.0},
        },
    )
    assert r1.status_code == 200
    n1 = r1.json()["nodes"]
    assert n1["EGFR"]["predicted_activity"] == -2.0
    assert n1["MAPK1"]["predicted_activity"] > 0.7
    assert n1["CCND1"]["predicted_activity"] > 0.7

    # Adding MEK1 inhibitor cuts off ERK and CCND1 downstream of KRAS
    r2 = client.post(
        "/api/simulate",
        json={
            "pathway_id": "epithelium_egfr_mapk",
            "perturbations": {"KRAS": 2.0, "MAP2K1": -2.0},
        },
    )
    assert r2.status_code == 200
    n2 = r2.json()["nodes"]
    assert n2["RAF1"]["predicted_activity"] > 0.8
    assert n2["MAPK1"]["predicted_activity"] < -0.8
    assert n2["CCND1"]["predicted_activity"] < -0.7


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
                "pathway_id": "liver_insulin_pi3k_akt",
                "perturbations_json": '{"INS": 1.5, "INSR": -1.6}',
                "dataset_name": "Liver IR Test",
            },
            files={"file": ("liver_ir.csv", f, "text/csv")},
        )
    assert resp.status_code == 200
    data = resp.json()
    assert data["matched_genes"] == 13
    assert data["concordant_genes"] >= 8
    # MTOR is up in real dataset despite INSR block (nutrient bypass discrepancy!)
    mtor_row = next(r for r in data["rows"] if r["gene"] == "MTOR")
    assert mtor_row["status"] == "discordant"
