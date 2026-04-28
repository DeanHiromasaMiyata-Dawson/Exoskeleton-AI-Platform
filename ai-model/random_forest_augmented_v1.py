import pandas as pd
import numpy as np
import os
import glob
import argparse
from typing import Dict, List
from scipy.signal import find_peaks
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedKFold
from sklearn.metrics import accuracy_score, precision_recall_fscore_support


def extract_windows(file_path: str, window_size_sec: int = 30):
    """Splits one file into multiple 30-second windows to increase sample size."""
    try:
        base_name = os.path.basename(file_path)
        parts = os.path.splitext(base_name)[0].split("_")
        label_map = {"low": 0, "medium": 1, "high": 2}
        label_int = label_map.get(parts[2].lower(), -1)
        if label_int == -1:
            return []

        df = pd.read_csv(file_path)
        # Assuming 4Hz data (standard for wearable sensors)
        total_rows = len(df)
        rows_per_window = 120  # 30 seconds * 4Hz
        step_size = rows_per_window // 2  # 50% overlap

        windowed_features = []

        for start in range(0, total_rows - rows_per_window, step_size):
            window = df.iloc[start : start + rows_per_window]

            # Pylance-proof typing for the feature dictionary
            feat: Dict[str, float] = {"target_level": float(label_int)}

            for col in ["eda", "bvp", "temperature"]:
                if col in window.columns:
                    data = window[col].dropna().values.astype(np.float64)
                    if len(data) > 10:
                        feat[f"{col}_mean"] = float(np.mean(data))
                        feat[f"{col}_std"] = float(np.std(data))
                        # Peak Rate: captures physiological stress frequency
                        peaks, _ = find_peaks(data, prominence=0.01)
                        feat[f"{col}_peak_rate"] = float(len(peaks) / window_size_sec)
                        # Range: captures intensity of the signal swing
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

    if num_samples < 10:
        print(f"samples: {num_samples}\nNot enough windows generated.")
        return

    X = df.drop(columns=["target_level"]).values
    y = df["target_level"].values

    # Stratified 5-Fold Cross-Validation
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

    # Storage for fold metrics
    acc_list = []
    prec_list = []
    rec_list = []
    f1_list = []

    for train_idx, test_idx in skf.split(X, y):
        model = RandomForestClassifier(
            n_estimators=200, max_depth=7, class_weight="balanced", random_state=42
        )
        model.fit(X[train_idx], y[train_idx])

        y_pred = model.predict(X[test_idx])

        # Calculate Accuracy
        acc_list.append(accuracy_score(y[test_idx], y_pred))

        # Calculate Precision, Recall, and F1 (Weighted for class balance)
        p, r, f, _ = precision_recall_fscore_support(
            y[test_idx], y_pred, average="weighted", zero_division=0
        )
        prec_list.append(p)
        rec_list.append(r)
        f1_list.append(f)

    output_text = (
        f"samples: {num_samples} (30s windows)\n"
        f"accuracy: {np.mean(acc_list):.2%}\n"
        f"precision: {np.mean(prec_list):.2%}\n"
        f"recall: {np.mean(rec_list):.2%}\n"
        f"f1-score: {np.mean(f1_list):.2%}\n"
        f"status: Mid-Resolution Temporal Analysis"
    )

    if not os.path.exists(args.output):
        os.makedirs(args.output)

    with open(os.path.join(args.output, "metrics.txt"), "w") as f:
        f.write(output_text)

    print(output_text)


if __name__ == "__main__":
    main()
