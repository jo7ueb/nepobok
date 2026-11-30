---
schema_version: 2
id: reasoning-agents-test-time-compute
title: 推論・AIエージェント・推論時の計算資源
summary: 中間推論、探索、検証、外部行動を分け、計算予算と信頼性の関係を整理する。
kind: survey
domains: [artificial-intelligence]
tags: [Chain-of-Thought, ReAct, Test-time Compute, エージェント]
survey:
  question: |-
    中間推論・候補探索・外部行動に推論時計算をどう使うか。
  scope: |-
    CoT、ReAct、探索、検証、推論の強化学習、計算予算。
  organizing_principle: |-
    候補生成と評価、環境との相互作用、内部反復と外部呼出しを区別する。
  synthesis: |-
    推論時の追加計算は一回の予測と異なるが、評価器・課題・候補相関によって利得が変わる。
  limitations: |-
    中間文章は内部因果過程を忠実に表すとは限らず、長い手順・外部入力の誤りに注意。
  open_questions: |-
    計算予算配分、検証器の信頼性、長期行動の誤り、推論過程の忠実性。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

学習済みモデルを一度評価して予測するだけでなく、複数の候補を生成・評価したり、外部環境から情報を取得して次の行動を決定したりする方法がある。Chain-of-Thought、ReAct、推論時計算の配分、強化学習による推論の改善は異なる問題を扱う。

## 原理

### 中間推論と探索

Chain-of-Thought（CoT）は最終回答だけでなく、中間的な解答過程を含む例をプロンプトで示す方法である。Weiらは複数の推論課題での改善を報告した [@wei2022cot]。文章として出力された推論過程がモデル内部の原因を忠実に表すとは限らない。

モデルから独立に候補を $k$ 回生成し、1回で正答を得る確率を $p$ と仮定すると、少なくとも一つの正答を得る確率は $1-(1-p)^k$ となる。例えば $p=0.3,k=4$ なら約0.760である。ただしこれは正答の存在確率であり、検証器が正しい候補を選べるとは限らない。生成の相関があれば独立性の仮定も崩れる。

Snellらは候補生成や検証を含む推論時の計算配分とモデル規模の関係を評価した [@snell2024testtime]。推論に使うトークン数、モデル呼出し回数、総演算量、実時間は別の指標である。DeepSeek-R1は強化学習を用いた推論能力の改善を報告している [@deepseek2025r1]。どの課題にも同様の改善が生じるとは限らない。

### 外部環境との相互作用

エージェントの簡略化した処理を

$$
a_t\sim\pi_\theta(\cdot\mid h_t),\quad
o_{t+1}\sim P(\cdot\mid h_t,a_t),\quad
h_{t+1}=(h_t,a_t,o_{t+1})
$$

と表す。$h_t$ は観測と行動の履歴、$a_t$ は行動、$o_{t+1}$ は新しい観測である。$P$ は外部環境の応答を表す。ReActは推論記述と外部行動を組み合わせる枠組みを評価した [@yao2023react]。

例えば資料を検索する場合、まず問いを分解し、検索結果を観測し、情報の不足があれば検索条件を変え、根拠を示して回答する。外部行動には検索だけでなく更新・実行など不可逆な操作もある。モデルの予測とは別に、権限管理、入力検証、実行前確認、監査記録、停止条件を設計する必要がある。

## 系譜・限界・未解決課題

古典的な探索・計画・強化学習と、言語モデルの候補生成が接続している。反復計算は単一モデルの層共有でも、複数回の外部呼出しでも実現できるが同じ方式ではない。探索の効果は評価器、課題難度、候補間の相関に依存する。長い手順での誤り蓄積、外部入力による指示の攪乱、推論過程の忠実性、計算予算の割当てが研究課題となる。現代のLooped Transformerの実証比較は別途本文精査する。

## 詳細記事への入口

- [CoT・Self-Consistency・探索・検証器](../reasoning-search-verification/reasoning-search-verification.md)
- [GRPO・推論モデル](../grpo-reasoning-reinforcement-learning/grpo-reasoning-reinforcement-learning.md)
- [潜在推論・Coconut](../latent-reasoning/latent-reasoning.md)
- [Looped Transformer・適応的計算深度](../looped-transformer/looped-transformer.md)
- [Tool Use・ReAct](../tool-use-agents/tool-use-agents.md)

## 関連知識

- [言語モデル](../language-foundation-models/language-foundation-models.md)
- [Attentionと反復計算](../attention-transformer/attention-transformer.md)
- [強化学習](../reinforcement-learning-value-policy/reinforcement-learning-value-policy.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
