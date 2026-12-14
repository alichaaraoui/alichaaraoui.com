---
title: Credit Risk
year: 2026
category: software
blurb: a loan-default model that watches itself
order: 0.25
href: /credit-risk/
hero: 00-card.png
card: 00-card.png
role: Data pipeline, tests, deployment, drift monitoring
stack: Python, scikit-learn, MLflow, FastAPI, Cloud Run, Cloud Build
status: ITAI 4153, Fall 2026
collaborators: Timothy Lin, Addison, Alexis Arenas-Villalba
---

**A lender has to decide on every application before it knows who will
repay.** We built a model that estimates the chance of trouble, deployed it
as a live service, and made it check its own inputs every hour. You can
[try the model](/credit-risk/): it runs in your browser on four sample
applicants, shows the decision for each and the Shapley values behind it,
and lets you change their inputs.

## What it does for a lender

On 1,000 past applicants the model never saw:

- **57 of the 81** people who later had trouble repaying were sent to a
  person for review instead of being approved.
- Among the loans it approved, the rate of trouble fell from **8.1% to
  4.0%**, roughly half.
- The price is that **39%** of applicants go to a reviewer. The usual 0.5
  cutoff would have approved every single one.

The review line sits at 7.5% because approving someone who defaults was
costed at ten times turning away someone who would have repaid. The model
supports a reviewer; it doesn't reject anyone on its own.

## The model

Gradient boosting on five inputs, chosen from 164 built out of the Kaggle
Home Credit tables: three outside credit scores, time in the current job,
and the age of the applicant's car. Calibration makes its scores read as
real chances.

![the five inputs and how much each one moves the score](02-shap.png)

![predicted against observed rates of trouble, before and after calibration](03-calibration.png)

## In production

A FastAPI service on Google Cloud Run answers in 76 ms at the 95th
percentile. Every merge runs the unit, data and model tests in Cloud Build
before anything ships.

## Watching for drift

Every hour a scheduled job reads the last hour of predictions and compares
each input with the training data. An input that drifts too far raises an
alert and starts a retrain. The new model only goes live if it passes our
gate.

![one data source went quiet; the score barely moved](00-hero.png)

That chart is the lesson I keep. In one batch of live traffic, a data
source stopped sending one of the credit scores: it went missing for 54% of
applicants instead of 20%. The model's own scores barely moved. Watching
only the outputs, we would have said everything was fine.

![each input in live traffic, against the training data](01-drift.png)
