---
schema_version: 2
id: lv-2022-implicit-bias-adversarial-training
title: "Implicit Bias of Adversarial Training for Deep Neural Networks"
summary: "敵対的学習が明示的正則化なしにどの方向の解を選ぶか。 敵対的学習に暗黙的なマージン選択の効果があることを理論的に記述できる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    敵対的学習が明示的正則化なしにどの方向の解を選ぶか。
  insight: |-
    損失を小さくするだけでなく、学習軌道上のパラメータの方向を極限で調べる。
  proposed_method: |-
    深い線形ネットワークおよび非線形同次ネットワークの勾配降下・勾配流を解析する。
  validation: |-
    著者は線形分離可能な線形モデルで重み行列積の方向の最大マージン解への収束、非線形同次モデルでL2/L∞のFGSM、FGM、PGD条件の正規化パラメータ極限点と制約最適化のKKT条件との関係を示す。
  findings: |-
    敵対的学習に暗黙的なマージン選択の効果があることを理論的に記述できる。
  limitations: |-
    KKT条件は一般に大域最適性を保証しない。勾配流の結果を離散的Adamや非同次Sigmoidへ直接移せない。
reviewed_works: [lv2022implicit-adversarial]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@lv2022implicit-adversarial]。敵対的学習が明示的正則化なしにどの方向の解を選ぶか。 損失を小さくするだけでなく、学習軌道上のパラメータの方向を極限で調べる。

## 原理と具体例

同じ分類予測を返すパラメータでもスケールや向きが異なり得る。例えば線形分離データで重みのノルムが増加する場合、重みをそのまま比較せず正規化した方向を比較する。方向の極限と有限学習ステップの実際の頑健性は区別する。

## 検証結果の解釈と関連知識

[Li & Li (2025)](adversarial-training-feature-learning-li-2025.md)とは仮定や観測量が異なる。原著の収束仮定・KKT問題・攻撃定義の照合が必要。

## 根拠・検証範囲

[原典・抄録](https://mlanthology.org/iclr/2022/lv2022iclr-implicit/)。2026-12-12に会議抄録のML Anthology掲載情報を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
