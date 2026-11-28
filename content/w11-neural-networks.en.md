---
title: "Neural Networks and Deep Learning"
week: 11
type: lecture
date: 2026-10-30
tags: [neural-networks, deep-learning, gradient-descent]
---
> Based on Lecture 11, An Introduction to Neural Networks, and the G2 transcript from 30 October 2026. Page references count from the first PDF page.

## 01 The perceptron and class boundaries

A perceptron computes the weighted sum `z = w·x + b` and applies an activation function to produce an output. Here `w` contains the weights and `b` is the bias. In the slides’ AND-gate example, the output is 1 when both inputs are 1.

A single perceptron uses a linear boundary and works with **linearly separable** classes. AND can be separated by one line, while XOR requires a more complex boundary (PDF pp. 6–7, 23–39).

## 02 From one neuron to multiple layers

The **input layer** receives features, **hidden layers** form intermediate representations, and the **output layer** produces predictions. Each layer computes `h = f(Wx + b)`, where `f` is an activation such as sigmoid, tanh, or ReLU. Composing linear transformations and biases alone still gives a single affine transformation. **Nonlinear activations** let the model learn more complex boundaries (pp. 39–52).

## 03 How models learn

1. The **forward pass** computes the prediction from the input through the layers.
2. The **loss** measures discrepancy between the prediction and the target.
3. **Backpropagation** computes gradients of the loss backward through the layers.
4. **Gradient descent** uses the gradients to update parameters, e.g. `w_new = w_old − η × gradient`, where `η` is the learning rate.

![Neural network training loop from prediction and loss to gradients and weight updates](./assets/w11-neural-networks/w11-training-loop.svg)

The learning rate sets the scale of the step. A very small step can slow training, while a very large one can overshoot a low-loss region. The class discusses SGD, and the slides compare updates based on subsets of the training data (pp. 54–63).

## 04 Match architectures to tasks

| Architecture | Idea and example from the slides |
|---|---|
| MLP | Feedforward layers for input–output relationships such as predicting house prices |
| CNN | Learns kernels for local patterns, such as distinguishing cats from dogs in images |
| RNN | Reuses state across steps in sequential data |
| Autoencoder | Encodes an input into a representation and reconstructs it, as in image compression |

## 05 Read training curves

- **Underfitting** occurs when the model fits the training data poorly and training loss remains high.
- **Overfitting** is suggested by low training loss with much higher validation loss, or by validation loss rising as training loss continues to fall.
- Inspect the values and trends across epochs. The gap alone is insufficient to diagnose the model (pp. 78–84).

## 06 Exam review

| Question | Key idea |
|---|---|
| Can a single perceptron separate XOR? | No single linear boundary separates it |
| Why use nonlinear activation in hidden layers? | To represent more complex relationships |
| What does backpropagation do? | Computes gradients |
| What does gradient descent do? | Uses gradients to update weights |
| Training loss falls while validation loss rises | A sign of overfitting |
