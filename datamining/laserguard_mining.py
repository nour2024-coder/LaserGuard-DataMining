from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from sklearn.cluster import KMeans
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    silhouette_score,
)
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler


def generate_laserguard_data(
    n_events: int = 300,
    seed: int = 42,
    csv_path: Path = Path("laserguard_events.csv"),
) -> pd.DataFrame:
    """Generate a reproducible timestamped laser-only intrusion dataset (no PIR)."""
    rng = np.random.default_rng(seed)
    start_ts = pd.Timestamp("2026-12-07 00:00:00")

    rows = []
    current_ts = start_ts

    for _ in range(n_events):
        step_minutes = float(rng.exponential(scale=35.0))
        step_minutes = np.clip(step_minutes, 0.2, 240.0)
        current_ts = current_ts + pd.Timedelta(minutes=step_minutes)

        hour = current_ts.hour
        dow = current_ts.dayofweek  # 0=Mon .. 6=Sun
        is_night = int((hour < 6) or (hour >= 23))
        is_weekend = int(dow >= 5)

        roll = rng.random()
        if is_night and roll < 0.55:
            event_type = "sustained_intrusion"
            duration = float(rng.uniform(4.0, 25.0))
            is_intrusion = 1
        elif roll < 0.20:
            event_type = "brief_flicker"
            duration = float(rng.uniform(0.05, 0.45))
            is_intrusion = 0
        elif roll < 0.82:
            event_type = "normal_passage"
            duration = float(rng.uniform(0.5, 3.2))
            is_intrusion = 0
        else:
            event_type = "sustained_intrusion"
            duration = float(rng.uniform(3.5, 20.0))
            is_intrusion = 1

        rows.append(
            {
                "timestamp": current_ts.isoformat(sep=" "),
                "hour_of_day": hour,
                "day_of_week": dow,
                "is_night": is_night,
                "is_weekend": is_weekend,
                "laser_broken": 1,
                "duration_sec": round(duration, 3),
                "event_type": event_type,
                "is_intrusion": is_intrusion,
            }
        )

    df = pd.DataFrame(rows)
    ts_series = pd.to_datetime(df["timestamp"])
    df["time_since_last_event_sec"] = (
        ts_series.diff().dt.total_seconds().fillna(0.0).round(2)
    )

    df.to_csv(csv_path, index=False)
    return df


def run_correlation_and_timestamp_analysis(df: pd.DataFrame, out_dir: Path) -> None:
    """Compute descriptive statistics, timestamp patterns, and Pearson correlation."""
    cols = [
        "hour_of_day",
        "day_of_week",
        "is_night",
        "is_weekend",
        "duration_sec",
        "time_since_last_event_sec",
        "is_intrusion",
    ]
    corr = df[cols].corr(method="pearson")
    print("\n=== Correlation Matrix (Pearson) ===")
    print(corr.round(3))
    corr.to_csv(out_dir / "correlation_matrix.csv")

    print("\n=== Intrusion Rate: Day vs Night (from Timestamps) ===")
    print(df.groupby("is_night")[["duration_sec", "is_intrusion"]].agg(["count", "mean"]).round(3))

    fig, ax = plt.subplots(figsize=(8, 6))
    cax = ax.imshow(corr, cmap="coolwarm", vmin=-1, vmax=1)
    fig.colorbar(cax)
    ax.set_xticks(range(len(cols)))
    ax.set_yticks(range(len(cols)))
    ax.set_xticklabels(cols, rotation=45, ha="right")
    ax.set_yticklabels(cols)
    for i in range(len(cols)):
        for j in range(len(cols)):
            ax.text(j, i, f"{corr.iloc[i, j]:.2f}", ha="center", va="center", color="black", fontsize=8)
    ax.set_title("LaserGuard - Matrice de Correlation (Variables & Horodatages)")
    plt.tight_layout()
    plt.savefig(out_dir / "correlation_matrix.png", dpi=150)
    plt.close()


def run_kmeans_clustering(df: pd.DataFrame, out_dir: Path, k: int = 3) -> pd.DataFrame:
    features = ["hour_of_day", "is_night", "duration_sec", "time_since_last_event_sec"]
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(df[features])

    model = KMeans(n_clusters=k, random_state=42, n_init=10)
    clusters = model.fit_predict(X_scaled)
    df["kmeans_cluster"] = clusters

    sil = silhouette_score(X_scaled, clusters)
    print(f"\n=== K-Means Clustering (k={k}) ===")
    print(f"Silhouette Score: {sil:.4f}")
    summary = df.groupby("kmeans_cluster")[
        ["hour_of_day", "is_night", "duration_sec", "time_since_last_event_sec", "is_intrusion"]
    ].agg(["count", "mean"])
    print(summary.round(2))

    plt.figure(figsize=(8, 5))
    scatter = plt.scatter(
        df["hour_of_day"],
        df["duration_sec"],
        c=df["kmeans_cluster"],
        cmap="viridis",
        alpha=0.75,
    )
    plt.title("LaserGuard - K-Means Clusters (Hour vs. Beam Break Duration)")
    plt.xlabel("Hour of Day (0-23)")
    plt.ylabel("Laser Broken Duration (sec)")
    plt.colorbar(scatter, label="Cluster")
    plt.tight_layout()
    plt.savefig(out_dir / "kmeans_clusters.png", dpi=150)
    plt.close()
    return df


def run_isolation_forest(df: pd.DataFrame, out_dir: Path) -> pd.DataFrame:
    features = ["hour_of_day", "is_night", "duration_sec", "time_since_last_event_sec"]
    iso = IsolationForest(contamination=0.15, random_state=42)
    preds = iso.fit_predict(df[features])
    df["iso_anomaly"] = (preds == -1).astype(int)

    print("\n=== Isolation Forest Anomaly Detection ===")
    print(f"Detected anomalies: {df['iso_anomaly'].sum()} / {len(df)}")
    print(
        pd.crosstab(
            df["iso_anomaly"],
            df["is_intrusion"],
            rownames=["IsoForest_Anomaly"],
            colnames=["True_Intrusion"],
        )
    )

    plt.figure(figsize=(8, 5))
    normal_pts = df[df["iso_anomaly"] == 0]
    anom_pts = df[df["iso_anomaly"] == 1]
    plt.scatter(normal_pts["hour_of_day"], normal_pts["duration_sec"], c="steelblue", alpha=0.6, label="Normal (0)")
    plt.scatter(anom_pts["hour_of_day"], anom_pts["duration_sec"], c="crimson", alpha=0.85, marker="x", label="Anomaly (1)")
    plt.title("LaserGuard - Isolation Forest Anomalies")
    plt.xlabel("Hour of Day (0-23)")
    plt.ylabel("Laser Broken Duration (sec)")
    plt.legend()
    plt.tight_layout()
    plt.savefig(out_dir / "isolation_forest.png", dpi=150)
    plt.close()
    return df


def run_classifier(df: pd.DataFrame, out_dir: Path) -> None:
    features = [
        "hour_of_day",
        "day_of_week",
        "is_night",
        "is_weekend",
        "laser_broken",
        "duration_sec",
        "time_since_last_event_sec",
    ]
    X = df[features]
    y = df["is_intrusion"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X_train, y_train)
    y_pred = clf.predict(X_test)

    acc = accuracy_score(y_test, y_pred)
    print("\n=== Random Forest Intrusion Classifier ===")
    print(f"Test Accuracy: {acc:.4f}")
    print("Confusion Matrix:\n", confusion_matrix(y_test, y_pred))
    print(classification_report(y_test, y_pred, digits=3))

    importances = pd.Series(clf.feature_importances_, index=features).sort_values(ascending=True)
    plt.figure(figsize=(7, 4))
    importances.plot(kind="barh", color="teal")
    plt.title("LaserGuard - Random Forest Feature Importance")
    plt.xlabel("Importance")
    plt.tight_layout()
    plt.savefig(out_dir / "feature_importance.png", dpi=150)
    plt.close()


def main() -> None:
    base_dir = Path(__file__).resolve().parent
    out_dir = base_dir / "outputs"
    out_dir.mkdir(exist_ok=True)

    csv_path = base_dir / "laserguard_events.csv"
    df = generate_laserguard_data(n_events=300, seed=42, csv_path=csv_path)
    run_correlation_and_timestamp_analysis(df, out_dir=out_dir)
    df = run_kmeans_clustering(df, out_dir=out_dir, k=3)
    df = run_isolation_forest(df, out_dir=out_dir)
    run_classifier(df, out_dir=out_dir)

    df.to_csv(out_dir / "laserguard_analyzed.csv", index=False)
    print(f"\nDone. Saved CSVs and charts to: {out_dir}")


if __name__ == "__main__":
    main()