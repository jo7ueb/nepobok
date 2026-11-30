---
schema_version: 2
id: language-foundation-models
title: 言語モデル・基盤モデル・事後学習
summary: 事前学習、文脈内学習、スケーリング、指示追従、選好最適化、検索拡張の原理を整理する。
kind: survey
domains: [artificial-intelligence]
tags: [LLM, BERT, GPT, RLHF, DPO, RAG]
survey:
  question: |-
    言語モデルが多様な課題に再利用される仕組みは何か。
  scope: |-
    事前学習、文脈内学習、スケーリング、指示・選好学習、検索拡張。
  organizing_principle: |-
    学習段階、データ・計算配分、推論時の情報利用を区別する。
  synthesis: |-
    事前学習・事後学習・検索は相互に補完するが、規模だけで事実性や指示適合は保証されない。
  limitations: |-
    データ汚染・権利、評価過適合、長文脈などの制約があり、機序の精査は今後の対象。
  open_questions: |-
    知識更新、事実性、少数言語、事後学習の効果と評価方法。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

大規模言語モデル（LLM）は、言語の確率モデルを大規模なデータから学び、同じモデルを多様な課題に再利用する。事前学習、事後学習、推論時の外部情報利用は役割が異なる。モデルの規模を増やすだけでは、事実性や指示への適合を保証しない。

## 原理

### 事前学習

トークン列 $x_1,\ldots,x_n$ について、自己回帰モデルは

$$
L(\theta)=-\sum_{t=1}^n\log p_\theta(x_t\mid x_{<t})
$$

を最小化する。$\theta$ はパラメータ、$x_{<t}$ はそれ以前のトークンである。正解トークンの確率を高める目的であり、文全体の真偽を直接最適化するわけではない。確率0.8と0.2の予測ではそれぞれ損失は約0.223と1.609になる。

BERTは入力の一部をマスクし、両側の文脈から復元する事前学習によって言語理解に利用できる表現を獲得した [@devlin2019bert]。GPT-3は自己回帰型モデルを用いて、パラメータ更新なしで文脈中の指示・例から課題を実行する能力を評価した [@brown2020language]。文脈内学習と重みの更新によるfine-tuningは別である。

### スケーリングと計算予算

モデル規模 $N$、学習トークン数 $D$ に対して損失を $L(N,D)\approx E+A N^{-\alpha}+B D^{-\beta}$ と近似する経験則を考える。$E$ は近似上の下限、$A,B,\alpha,\beta$ は観測データから推定する係数である。特定の条件でモデルとデータを増やすと損失がどう変わるかを表すもので、普遍的な法則ではない。

Hoffmannらは固定した計算予算の下でモデルと学習データの配分を再検討し、同じ計算量でも大きなモデルに少量のデータを与える設計が最適とは限らないことを報告した [@hoffmann2022compute]。学習計算量、データ品質、推論時コスト、課題性能は分けて比較する。

### 指示追従と選好

教師ありfine-tuning（SFT）では、指示と望ましい応答の例を用いて条件付き生成を学ぶ。RLHF（Reinforcement Learning from Human Feedback）では、人間が比較した応答から報酬モデルを学び、その報酬に従って言語モデルを最適化する。InstructGPTはこの組合せを評価した [@ouyang2022training]。

DPO（Direct Preference Optimization）は選好ペアから方策を直接最適化する [@rafailov2023dpo]。指示 $x$、選好された応答 $y_w$、選好されなかった応答 $y_l$、固定参照方策 $\pi_{\rm ref}$ に対する例ごとの損失は

$$
-\log \sigma\left(\beta\left[
\log\frac{\pi_\theta(y_w\mid x)}{\pi_{\rm ref}(y_w\mid x)}
-\log\frac{\pi_\theta(y_l\mid x)}{\pi_{\rm ref}(y_l\mid x)}
\right]\right)
$$

である。$\sigma$ はSigmoid、$\beta>0$ は尺度である。参照方策に対して好ましい応答の相対確率を増やす。これは真実を直接判定する目的ではない。

### 外部知識とRAG

Retrieval-Augmented Generation（RAG）は入力 $x$ に関連する文書 $z$ を検索し、文書を条件に応答 $y$ を生成する。簡略化した確率表現は

$$
p(y\mid x)=\sum_z p(z\mid x)p_\theta(y\mid x,z)
$$

である。検索器と生成器は責務が異なる [@lewis2020rag]。文書を渡しても、検索漏れ・誤った文書・根拠の誤読は起こり得る。検索結果の更新とモデル重みの更新も区別する。

## 系譜・限界・未解決課題

2018年頃の言語表現の事前学習、2020年頃の大規模自己回帰と文脈内学習、2022年以降の計算配分・選好学習は相互に補完する。データの重複と評価汚染、長文脈での情報利用、少数言語の能力、学習データの権利、知識更新、事実性が研究課題である。事後学習で観測される能力改善の機序や評価への過適合も今後の精査対象とする。

## 詳細記事への入口

- [Word2Vec・語表現](../word-embeddings/word-embeddings.md)
- [Subword Tokenization・BPE](../subword-tokenization/subword-tokenization.md)
- [BERT](../bert-masked-language-model/bert-masked-language-model.md)
- [自己回帰言語モデル・GPT](../autoregressive-language-model/autoregressive-language-model.md)
- [Scaling Law・計算最適性](../language-model-scaling-laws/language-model-scaling-laws.md)
- [学習データの選別・重複除去・混合比](../training-data-curation/training-data-curation.md)
- [LoRA](../lora-parameter-efficient-finetuning/lora-parameter-efficient-finetuning.md)
- [RLHF・選好報酬](../rlhf-reward-model/rlhf-reward-model.md)
- [DPO](../direct-preference-optimization/direct-preference-optimization.md)
- [RAG](../retrieval-augmented-generation/retrieval-augmented-generation.md)

## 関連知識

- [評価データ汚染](../benchmark-contamination/benchmark-contamination.md)
- [自己回帰と確率密度](../generative-model-density/generative-model-density.md)
- [AttentionとTransformer](../attention-transformer/attention-transformer.md)
- [強化学習](../reinforcement-learning-value-policy/reinforcement-learning-value-policy.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
