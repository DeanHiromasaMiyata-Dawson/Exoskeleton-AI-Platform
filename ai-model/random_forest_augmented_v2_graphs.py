import pandas as pd
import numpy as np
import os
import glob
import argparse
import matplotlib.pyplot as plt
import seaborn as sns
from typing import Dict, List
from scipy.signal import find_peaks
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedKFold
from sklearn.metrics import (
    accuracy_score,
    precision_recall_fscore_support,
    confusion_matrix,
    precision_recall_curve,
    auc,
)
from sklearn.preprocessing import label_binarize


def extract_windows(file_path: str, window_size_sec: int = 10):
    try:
        base_name = os.path.basename(file_path)
        parts = os.path.splitext(base_name)[0].split("_")
        label_map = {"low": 0, "medium": 1, "high": 2}
        label_int = label_map.get(parts[2].lower(), -1)
        if label_int == -1:
            return []

        df = pd.read_csv(file_path)
        rows_per_window = 40
        step_size = 20
        total_rows = len(df)
        windowed_features = []

        for start in range(0, total_rows - rows_per_window, step_size):
            window = df.iloc[start : start + rows_per_window]
            feat: Dict[str, float] = {"target_level": float(label_int)}

            for col in ["eda", "bvp", "temperature"]:
                if col in window.columns:
                    data = window[col].dropna().values.astype(np.float64)
                    if len(data) > 5:
                        feat[f"{col}_mean"] = float(np.mean(data))
                        feat[f"{col}_std"] = float(np.std(data))
                        feat[f"{col}_velocity"] = float(np.mean(np.abs(np.diff(data))))
                        peaks, _ = find_peaks(data, prominence=0.005)
                        feat[f"{col}_peak_count"] = float(len(peaks))
                        feat[f"{col}_range"] = float(np.max(data) - np.min(data))
            windowed_features.append(feat)
        return windowed_features
    except Exception:
        return []


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()

    files = glob.glob(os.path.join(args.input, "*.csv"))
    all_data = []
    for f in files:
        all_data.extend(extract_windows(f))

    df = pd.DataFrame(all_data).fillna(0.0)
    num_samples = len(df)

    X = df.drop(columns=["target_level"])
    y = df["target_level"].values
    feature_names = X.columns
    X = X.values

    # Setup CV
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

    # Storage for visuals
    all_y_true = []
    all_y_pred = []
    all_y_probs = []
    acc_list, prec_list, rec_list, f1_list = [], [], [], []

    for train_idx, test_idx in skf.split(X, y):
        model = RandomForestClassifier(
            n_estimators=250, max_depth=8, class_weight="balanced", random_state=42
        )
        model.fit(X[train_idx], y[train_idx])

        probs = model.predict_proba(X[test_idx])
        preds = model.predict(X[test_idx])

        all_y_true.extend(y[test_idx])
        all_y_pred.extend(preds)
        all_y_probs.extend(probs)

        acc_list.append(accuracy_score(y[test_idx], preds))
        p, r, f, _ = precision_recall_fscore_support(
            y[test_idx], preds, average="weighted", zero_division=0
        )
        prec_list.append(p)
        rec_list.append(r)
        f1_list.append(f)

    if not os.path.exists(args.output):
        os.makedirs(args.output)

    # 1. Confusion Matrix
    cm = confusion_matrix(all_y_true, all_y_pred)
    fig, ax = plt.subplots(figsize=(8, 6))
    sns.heatmap(
        cm,
        annot=True,
        fmt="d",
        cmap="Blues",
        xticklabels=["Low", "Med", "High"],
        yticklabels=["Low", "Med", "High"],
        ax=ax,
    )
    ax.set_title("Confusion Matrix: Physical Stress Prediction")
    ax.set_ylabel("Actual Level")
    ax.set_xlabel("Predicted Level")
    plt.savefig(os.path.join(args.output, "confusion_matrix.png"))
    plt.close()

    # 2. Feature Importance (Trained on full set)
    full_model = RandomForestClassifier(
        n_estimators=250, max_depth=8, class_weight="balanced", random_state=42
    )
    full_model.fit(X, y)
    importances = pd.Series(
        full_model.feature_importances_, index=feature_names
    ).sort_values(ascending=True)

    fig, ax = plt.subplots(figsize=(10, 8))
    importances.tail(15).plot(kind="barh", ax=ax, color="teal")
    ax.set_title("Top Physiological Features (Random Forest)")
    ax.set_xlabel("Importance Score")
    plt.tight_layout()
    plt.savefig(os.path.join(args.output, "feature_importance.png"))
    plt.close()

    # 3. Precision-Recall Curve (One-vs-Rest)
    y_true_bin = label_binarize(all_y_true, classes=[0, 1, 2])
    y_probs_arr = np.array(all_y_probs)
    fig, ax = plt.subplots(figsize=(8, 6))
    colors = ["navy", "turquoise", "darkorange"]
    labels = ["Low", "Medium", "High"]

    for i in range(3):
        prec, rec, _ = precision_recall_curve(y_true_bin[:, i], y_probs_arr[:, i])
        ax.plot(
            rec, prec, color=colors[i], label=f"{labels[i]} (AUC={auc(rec, prec):.2f})"
        )

    ax.set_title("Precision-Recall Curves by Stress Level")
    ax.set_xlabel("Recall")
    ax.set_ylabel("Precision")
    ax.legend()
    plt.savefig(os.path.join(args.output, "precision_recall_curve.png"))
    plt.close()

    # Text Metrics
    output_text = (
        f"samples: {num_samples} (10s windows)\n"
        f"accuracy: {np.mean(acc_list):.2%}\n"
        f"precision: {np.mean(prec_list):.2%}\n"
        f"recall: {np.mean(rec_list):.2%}\n"
        f"f1-score: {np.mean(f1_list):.2%}\n"
        f"outputs: Visuals saved to {args.output}"
    )
    with open(os.path.join(args.output, "metrics.txt"), "w") as f:
        f.write(output_text)
    print(output_text)


if __name__ == "__main__":
    main()
