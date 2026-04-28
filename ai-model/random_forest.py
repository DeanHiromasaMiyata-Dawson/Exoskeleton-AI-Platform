import pandas as pd
import numpy as np
import os
import glob
import argparse
from typing import Dict
from scipy.signal import find_peaks
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedKFold
from sklearn.metrics import accuracy_score, precision_recall_fscore_support


def extract_features(file_path: str):
    try:
        # 1. Label Extraction
        base_name = os.path.basename(file_path)
        name_parts = os.path.splitext(base_name)[0].split("_")
        if len(name_parts) < 3:
            return None

        label_map = {"low": 0, "medium": 1, "high": 2}
        label_int = label_map.get(name_parts[2].lower(), -1)
        if label_int == -1:
            return None

        # 2. Pylance-Proof Dictionary (Explicit float typing)
        features: Dict[str, float] = {}
        features["target_level"] = float(label_int)

        # 3. Data Loading
        df = pd.read_csv(file_path)

        # 4. Feature Extraction Suite
        for col in ["eda", "bvp", "temperature"]:
            if col in df.columns:
                data = df[col].dropna().values.astype(np.float64)

                if len(data) > 10:
                    # Basic Stats
                    features[f"{col}_min"] = float(np.min(data))
                    features[f"{col}_max"] = float(np.max(data))
                    features[f"{col}_mean"] = float(np.mean(data))
                    features[f"{col}_std"] = float(np.std(data))

                    # Dynamics: Velocity (Rate of change)
                    features[f"{col}_velocity"] = float(np.mean(np.abs(np.diff(data))))

                    # Physiological Peaks (Stress events)
                    peaks, _ = find_peaks(data, prominence=0.01)
                    features[f"{col}_peaks"] = float(len(peaks))

                    # Slope (Trend during the task)
                    features[f"{col}_slope"] = float((data[-1] - data[0]) / len(data))

        return features
    except Exception:
        return None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()

    # Load and process files
    files = glob.glob(os.path.join(args.input, "*.csv"))
    data_points = [f for f in [extract_features(f) for f in files] if f is not None]

    df = pd.DataFrame(data_points).fillna(0.0)
    num_samples = len(df)

    if num_samples < 5:
        print(f"samples: {num_samples}\nInsufficient data for 5-fold CV.")
        return

    X = df.drop(columns=["target_level"]).values
    y = df["target_level"].values

    # 5. Stratified 5-Fold Cross-Validation (Back to 20% Test Split)
    # This splits the 17 samples into groups where ~3-4 files are tested at a time.
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

    acc_list, prec_list, rec_list, f1_list = [], [], [], []

    for train_idx, test_idx in skf.split(X, y):
        X_train, X_test = X[train_idx], X[test_idx]
        y_train, y_test = y[train_idx], y[test_idx]

        # 6. Balanced Random Forest
        model = RandomForestClassifier(
            n_estimators=150,
            max_depth=5,
            criterion="entropy",
            class_weight="balanced",
            random_state=42,
        )
        model.fit(X_train, y_train)

        y_pred = model.predict(X_test)

        # Aggregate Metrics
        acc_list.append(accuracy_score(y_test, y_pred))
        p, r, f, _ = precision_recall_fscore_support(
            y_test, y_pred, average="weighted", zero_division=0
        )
        prec_list.append(p)
        rec_list.append(r)
        f1_list.append(f)

    # 7. Final Output
    output_text = (
        f"samples: {num_samples}\n"
        f"accuracy: {np.mean(acc_list):.2%}\n"
        f"precision: {np.mean(prec_list):.2%}\n"
        f"recall: {np.mean(rec_list):.2%}\n"
        f"f1-score: {np.mean(f1_list):.2%}"
    )

    if not os.path.exists(args.output):
        os.makedirs(args.output)

    with open(os.path.join(args.output, "metrics.txt"), "w") as f:
        f.write(output_text)

    print(output_text)


if __name__ == "__main__":
    main()
