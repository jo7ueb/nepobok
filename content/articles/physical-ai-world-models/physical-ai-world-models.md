---
schema_version: 2
id: physical-ai-world-models
title: フィジカルAI・世界モデル・Sim2Real・VLA
summary: 環境との閉ループ相互作用、潜在動力学、実機への転移、視覚言語行動モデルを整理する。
kind: survey
domains: [artificial-intelligence]
tags: [Physical AI, World Model, Sim2Real, VLA]
survey:
  question: |-
    物理環境での観測・予測・行動をどう接続するか。
  scope: |-
    閉ループ制御、世界モデル、Sim2Real、模倣学習・VLA。
  organizing_principle: |-
    潜在動力学、行動選択、実機転移、リアルタイム性、安全性を区別する。
  synthesis: |-
    認識や生成品質だけでは制御の安全性を保証せず、各学習法は相補的である。
  limitations: |-
    予測誤差の蓄積、未知物体・接触・環境変化に依存する。
  open_questions: |-
    少量の実機データへの適応、長期予測、リアルタイム制約と検証可能な安全性。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

フィジカルAIは物理環境を観測し、行動によって環境を変え、次の観測を得る閉ループの知能を扱う。世界モデルは環境の変化を予測する。Sim2Realはシミュレーションと現実の差を扱い、VLA（Vision-Language-Action）は画像・指示とロボットの行動を接続する。高い認識精度や生成品質だけでは制御の安全性を保証できない。

## 原理

### 世界モデルと計画

真の環境状態 $s_t$、行動 $a_t$、観測 $o_t$ を考える。観測から潜在状態 $z_t$ を推定し、動力学モデル $p_\theta(z_{t+1}\mid z_t,a_t)$ と報酬モデルを学ぶと、実環境を直接試さず将来の候補行動を評価できる場合がある。World Modelsは圧縮された空間・時間表現と小さな制御器の組合せを評価した [@ha2018worldmodels]。

モデル予測制御（MPC）の概念例では、予測状態 $\hat s_{t+k}$ と目標状態 $s^*$ の差を最小化する。

$$
\min_{a_t,\ldots,a_{t+H-1}}\sum_{k=1}^H\|\hat s_{t+k}-s^*\|_2^2
$$

$H$ は予測区間である。実際は行動のコストや制約を含め、最初の行動を実行して再観測・再計画する。予測が正確でない場合や観測が不足する場合には計画の信頼性が落ちる。

### Sim2Real

シミュレータの質量、摩擦、遅延などを $\xi$ とし、方策 $\pi$ の収益を $J(\pi;\xi)$ とする。Domain Randomizationの一般的な目的は

$$
\max_\pi \mathbb E_{\xi\sim q}[J(\pi;\xi)]
$$

であり、環境パラメータの分布 $q$ から様々な条件を標本化する。Pengらは動力学のランダム化によるロボット制御の実機転移を報告した [@peng2018simreal]。平均収益の最大化は最悪条件の安全性保証ではない。現実の条件が訓練分布に十分含まれるかも問題になる。

### VLA

VLAではカメラ画像や文章の指示を条件に行動を予測する。例えば模倣学習では、実演データの行動 $a_t^*$ を使って $-\log p_\theta(a_t^*\mid o_t,\ell)$ を最小化する。$\ell$ は言語指示である。連続行動を離散トークン化する方法も、連続値として生成する方法もある。OpenVLAは実ロボットの実演データを利用した視覚言語行動モデルを報告した [@kim2024openvla]。

実機ではモデルの出力を関節指令に変換する制御系、行動範囲、非常停止、通信遅延を扱う必要がある。実演時と実行時で状態分布が異なることによる誤りの蓄積にも注意する。

2026年のLaST₀は、言語による中間推論の生成遅延や物理状態の言語化の限界に対して、将来の観測・空間構造・ロボット状態を潜在表現で扱う方法を提案している [@liu2026last]。潜在推論の採用による実機の安全性や遅延保証は別途評価を要する。

## 系譜・限界・未解決課題

深層RL、モデルベースRL、模倣学習、マルチモーダル事前学習は相補的である。世界モデルの長期予測誤差、未知物体への転移、リアルタイム性、接触力学、少量の実機データによる適応、検証可能な安全制約が研究課題である。物理環境の変更に対する性能を、学習時の分布と条件を明確にして比較する必要がある。

## 詳細記事への入口

- [世界モデル・Dreamer](../world-models-dreamer/world-models-dreamer.md)
- [Sim2Real・Domain Randomization](../sim-to-real-domain-randomization/sim-to-real-domain-randomization.md)
- [模倣学習・DAgger](../imitation-learning-dagger/imitation-learning-dagger.md)
- [VLA・RT-2・OpenVLA](../vision-language-action-models/vision-language-action-models.md)
- [Diffusion Policy](../diffusion-policy/diffusion-policy.md)

## 関連知識

- [強化学習](../reinforcement-learning-value-policy/reinforcement-learning-value-policy.md)
- [マルチモーダル学習](../multimodal-learning/multimodal-learning.md)
- [AIエージェント](../reasoning-agents-test-time-compute/reasoning-agents-test-time-compute.md)
- [状態空間モデル](../recurrent-state-space-models/recurrent-state-space-models.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
