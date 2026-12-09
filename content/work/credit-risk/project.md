---
title: Credit Risk
year: 2026
category: software
blurb: a loan-default model that watches itself
order: 0.25
hero: 00-hero.png
role: Data pipeline, tests, deployment, drift monitoring
stack: Python, scikit-learn, MLflow, FastAPI, Cloud Run, Cloud Build
status: ITAI 4153, Fall 2026
collaborators: Timothy Lin, Addison, Alexis Arenas-Villalba
---

**A lender has to decide on every application before it knows who will
repay.** We built a model that estimates the chance of default, deployed it
as a live service, and made it check its own inputs every hour, retraining
itself when the data drifts.

## The model

Gradient boosting on five features, chosen from 164 built out of the Kaggle
Home Credit tables, with isotonic calibration so its scores read as
probabilities. Validation ROC-AUC is 0.72.

![the five features and how much each one moves the score](02-shap.png)

Approving someone who defaults costs far more than turning away someone who
would have repaid. We set that ratio at 10 to 1 and picked the threshold
that costs least. At 0.075, it cuts expected cost by 29% compared with
the usual 0.5 cutoff.

![predicted against observed default rates, before and after calibration](03-calibration.png)

## In production

A FastAPI service on Google Cloud Run answers in 76 ms at the 95th
percentile. Every merge runs the unit, data and model tests in Cloud Build
before anything ships.

## Watching for drift

Every hour a scheduled function reads the last hour of predictions and
compares each input with the training data using the population stability
index (PSI). An input that drifts past 0.25 raises an alert and starts a
retrain. The new model is only promoted if it passes our gate.

![live traffic in two batches, against the training data](01-drift.png)

The lesson I keep: in one batch, a data source stopped sending one of the
credit scores. Its missing share jumped from 20% to 54%, while the drift on
the model's own scores stayed at 0.008. Watching only the outputs, we would
have said everything was fine.
