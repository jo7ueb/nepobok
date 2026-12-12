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

## 同じ訓練誤差を持つ解の中で何が選ばれるのか

[@lv2022implicit-adversarial] は敵対的学習における暗黙的バイアスを解析する。明示的な正則化項を加えなくても、損失・モデル・更新則の組み合わせにより特定の方向の解が選ばれることがある。

## 深い線形ネットワークの方向

二値線形分類器 $h(x)=\mathrm{sign}(w^\top x)$ を考える。分離可能なデータでは $w$ を正定数倍しても分類は変わらない。交差エントロピー等ではノルムが増え続ける場合でも、正規化された方向 $w/\|w\|$ を比較できる。L2正規化下の通常マージンは $\min_i y_i w^\top x_i/\|w\|_2$ である。

深い線形ネットワークなら合成写像は重み行列の積になる。原著は線形分離可能な条件で敵対的学習による積の方向が元のデータの最大マージン方向へ収束する結果を示す。これは各層の個別重みが一意の値へ収束する主張ではない。

## 非線形同次モデル

正の定数倍に対して出力が一定次数でスケールする同次ネットワークでは、パラメータの大きさと方向を区別できる。原著はL2/L∞のFGSM・FGM・PGD条件で勾配流の正規化された極限点が敵対的マージンに関する制約最適化のKKT条件と対応することを報告する。

KKTは制約付き最適化での停留条件を含む。非凸問題でKKTを満たすことは大域最適解の保証ではない。また連続時間の勾配流と有限ステップの実際のoptimizerは区別する必要がある。

## 適用範囲

Sigmoidは一般に正の同次性を持たないため、同次性を必要とする結果を直接適用できない。マージン方向の極限に関する理論も、途中のチェックポイントにおける頑健性の獲得・喪失の時間変化を説明するものではない。[Bhattacharjee et al. (2021)](bhattacharjee-2021-robust-linear-sample-complexity.md) の有限標本による制約とは異なる研究問題を扱っている。

原典：[ICLR 2022書誌・抄録](https://mlanthology.org/iclr/2022/lv2022iclr-implicit/)。2026-12-12確認。定理の収束仮定、損失・攻撃の厳密な条件、KKT問題の式、証明本文は未精査。
