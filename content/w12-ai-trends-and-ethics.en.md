---
title: "AI Trends, Generative AI, and AI Ethics"
week: 12
type: lecture
date: 2026-11-06
tags: [generative-ai, responsible-ai, ethics]
---
> Based on Lecture 12, AI Trends & AI Ethics, the Intro to Generative AI supplement, and the G2 transcript from 6 November 2026. Page references count from the first page of the main slides.

## 01 From deep learning to generative AI

The class reviews neural networks with a simulator and connects DNNs and CNNs to generative AI, LLMs, and agentic AI (PDF pp. 5–11). The slides use video generation and speech recognition to illustrate progress on different AI tasks.

| Term | What it describes |
|---|---|
| CNN | An architecture that learns local patterns, for example in images |
| Generative AI | Systems that generate content such as text, images, or video |
| LLM | A large language model that processes and generates text in context |
| Agentic AI | Systems that pursue a goal through multiple steps and may use tools |

To classify a task, identify its **input and output**. Speech recognition produces text from existing speech, while video generation from a prompt produces new video content.

**Trends in the lecture slides (pp. 3–4).** The reported AI performance increased while costs fell, and the performance gaps between leading models narrowed. These are observations from the examples referenced in class.

![Three reported AI trends: higher performance, lower cost, and narrower gaps among leading models](./assets/w12-ai-trends-and-ethics/w12-trend-directions.svg)

## 02 AI ethics and responsible AI

**AI ethics** examines how developing and using a system affects people, including who benefits, who may be harmed, and whether outcomes are fair. **Responsible AI** applies these questions to design, data selection, evaluation, and the roles of people involved (pp. 12–22, 28–42).

The slides discuss responsibility in three places. Consider societal effects **in the design process**, incorporate ethical reasoning **in system behavior**, and define responsibilities **for designers and institutions**. Written principles are a starting point. Processes and outcomes show how they are put into practice.

## 03 ART and explanations for users

| Principle | Distinguishing question |
|---|---|
| Accountability | How is a decision explained and justified? How can a user contest or correct it? |
| Responsibility | Who decides, oversees the system, or responds when something goes wrong? |
| Transparency | What relevant data, processes, algorithms, or limitations are disclosed? |

The slides emphasize tailoring explanations to the audience and context. An explanation can cover both an individual decision and the system’s overall capabilities and limits (pp. 43–49).

## 04 Analyze bias, fairness, and privacy

- **Bias** can arise in data selection, labels, modeling choices, or reporting. The class mentions reporting that omits groups and trying only one modeling approach.
- **Fairness** calls for checking how outcomes and errors are distributed across relevant groups. An aggregate score can conceal group differences.
- **Privacy** concerns why data is collected, who can access it, and how it is used. Consider these questions when deciding what data the system needs.

The slides pose a tradeoff between accuracy and explainability. Compare a more accurate system that cannot explain its decisions with a less accurate one that can. Consider who bears the consequences of errors and what they need an explanation to do.

## 05 Exam review

| Situation | Relevant idea |
|---|---|
| New text or video is produced from a prompt | Generative AI |
| A system plans multiple steps and calls tools | Agentic AI |
| A decision has to be explained and justified | Accountability |
| Someone must respond when the system fails | Responsibility |
| Data sources and limitations should be disclosed | Transparency |
| Aggregate scores are good but errors are high for one group | Check bias and fairness across groups |
