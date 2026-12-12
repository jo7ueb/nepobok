---
schema_version: 2
id: jin-2023-clustering-effect-robustness
title: "Explaining Adversarial Robustness of Neural Networks from Clustering Effect Perspective"
summary: "出力損失を標的とする敵対的学習済みモデルが、中間層を標的とする攻撃に弱い場合があるのはなぜか。 内部表現の構造と攻撃で使う損失の関係を考える必要がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    出力損失を標的とする敵対的学習済みモデルが、中間層を標的とする攻撃に弱い場合があるのはなぜか。
  insight: |-
    同一クラスの中間表現がまとまる性質をClustering Effectとして捉える。
  proposed_method: |-
    中間層攻撃と出力層攻撃を比較し、情報ボトルネック理論との対応と探索範囲を拡張するSATを提案する。
  validation: |-
    著者は中間層攻撃が頑健モデルのクラスタリングを崩すこと、SATが両種類の攻撃への耐性を改善することを報告する。理論的境界も提案する。
  findings: |-
    内部表現の構造と攻撃で使う損失の関係を考える必要がある。
  limitations: |-
    クラスタリング精度の定義に表記上の疑義があり、情報ボトルネックの仮定・証明範囲・攻撃制約・数値は未精査。特徴距離だけで頑健性は保証されない。
reviewed_works: [jin2023clustering-effect]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 中間層の表現に着目した攻撃と防御

[@jin2023clustering-effect] は最終出力の損失を用いる攻撃（OLA）と中間層を標的にする攻撃（ILA）で、敵対的学習済みモデルの挙動が異なることに注目する。中間層の表現が分類に必要な情報へ整理される過程をクラスタリング効果として測定し、学習に組み込む。

## Clustering accuracyは何を測るか

第 $l$ 層の特徴を $F_l(x)$、クラス $i$ の訓練集合を $D_i$ とする。クラス中心を $\mu_i^l=|D_i|^{-1}\sum_{x\in D_i}F_l(x)$ と推定し、テスト標本の特徴に最も近い中心のラベルと正解が一致する割合を測る。これは最終分類器を使わない最近傍中心による評価である。

原著§3.2の文章はargminを用いるが、公開PDFの式2の抽出テキストにはargmaxと表示されている。最大距離と最小距離では指標の意味が逆になるため、PDF原本と実装の照合が必要である。本稿の説明は文章に従う最近傍中心の定義であり、式の表記を無条件に正しいとみなさない。

例えばクラス中心が0と2で、標本の特徴が0.8から1.2へ変化すると最近傍ラベルが変わる。一方、実際の出力分類器の境界が1.5なら、出力の予測は変わらない。中間層のクラスタリング精度と最終分類精度が異なることを示す説明例である。

## クラスタリング効果を学習に利用する

原著図2はPGD-AT、TRADES、MARTの学習済みモデルで後段の層ほどクラスタリング精度が最終分類精度へ近づく観測を報告する。ILAではこの傾向が崩れる場合がある。提案手法SATは特徴と対応するクラス中心との距離に関係する正則化を交差エントロピーに加え、中間層を含む頑健化を目指す。

情報ボトルネックとの理論的関係も示されるが、決定論的な連続表現の相互情報量・エントロピーを扱う際の仮定を確認せず、一般的な等価性として引用すべきではない。

## 解釈の限界

クラス中心に近いことは、任意の摂動後も中心に近いことや、実際の分類境界が遠いことを保証しない。さらに[Cagatan et al. (2025)](cagatan-2025-discriminative-ssl-robustness.md) は別のモデル・評価設定でクラス内外距離と頑健性の差を説明する有意味な相関が得られなかったと報告している。直接の反証ではないが、表現の距離尺度だけで一般的な頑健性を説明することには注意が必要である。

原典：[ICCV 2023公開論文](https://openaccess.thecvf.com/content/ICCV2023/html/Jin_Explaining_Adversarial_Robustness_of_Neural_Networks_from_Clustering_Effect_Perspective_ICCV_2023_paper.html) §3.2–3.3、式2–4、図2の公開抜粋。2026-12-12確認。PDF式2の表示、SATの厳密な目的・証明、全評価表は未精査。
