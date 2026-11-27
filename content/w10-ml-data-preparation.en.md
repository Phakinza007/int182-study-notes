---
title: "Machine Learning and Data Preparation"
week: 10
type: lecture
date: 2026-10-16
tags: [machine-learning, data-preparation, validation]
---
> Based on the G2 class on 16 October 2026, the University of Toronto Intro ML slides, Andrew Ng’s two supplements, and the Lecture 10 Data Prep for ML Training exercise.

## 01 Start with the prediction target

In **supervised learning**, training examples pair inputs with labels. The model learns a relationship it can apply to new inputs. The same dataset can support different kinds of tasks depending on the output.

| Task | Output | Example |
|---|---|---|
| Classification | A class or category | Whether an email is spam |
| Regression | A numerical quantity | Estimated house price |

Class labels encoded as 0 and 1 still represent categories. **Features** are model inputs, and the **label** gives the answer used for training.

## 02 Prepare the data before training

- Decide what each row represents, which columns are inputs, and which column holds the target.
- Inspect missing values and label quality in context. For example, a blank cell may mean a value was never recorded. Replacing it immediately with zero can change its meaning.
- Check that the training data includes situations the model is likely to encounter. More data alone cannot fix incorrect labels or examples that do not match the task.
- The supplement describes manual labeling and collection from user behavior. Be able to explain where a label comes from and how it reflects the outcome you want to measure.

## 03 Train, validation, and test

| Split | When | Purpose |
|---|---|---|
| Training | During training | Learn model parameters |
| Validation | During development | Compare options and select the model or settings |
| Test | After selection | Evaluate on held-out data |

Selecting among candidates by test score turns that set into a validation set. Its score may overstate performance on new data. See [Week 7 on evaluation](w07-classification-performance-metrics.en.md).

## 04 The ML project workflow

Define the task and acceptance criteria → collect and organize data → train a model → examine errors and iterate → evaluate before use. The supplements use defect detection to illustrate setting acceptance criteria and speech recognition to illustrate iterations on data and models.

Use a **baseline** for comparison and consider which errors matter in practice. The target and the chosen criteria both inform model selection. Review [ML foundations and k-NN in Week 9](w09-introduction-to-ml-and-nearest-neighbors.en.md).

## 05 Exam review

| If the question asks about | Think of |
|---|---|
| Predicting a class, even with numeric labels | Classification |
| Predicting a quantity such as price | Regression |
| A blank value | Check its meaning before handling it |
| Comparing and selecting models | Validation |
| Measuring performance after model selection | Test |
