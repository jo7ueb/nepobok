---
schema_version: 2
id: certified-robustness
title: "認証付き頑健性とRandomized Smoothing"
summary: "指定された摂動集合における保証と経験的な攻撃評価を区別する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    攻撃探索の失敗でなく、許容摂動全体での分類維持を保証する。
  principle: |-
    Gaussian noise下の多数決分類器のクラス確率差からL2認証半径を求める。
  applicability: |-
    Randomized Smoothingの分類器、指定L2脅威モデル、確率下限の統計推定。
  limitations: |-
    有限標本の認証コスト・棄権・通常精度との関係があり、物理的変換への保証ではない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 問題：攻撃が失敗したことは保証ではない

攻撃による評価は誤分類する入力を探索する。一方、認証は許容される全摂動で分類が維持されることを証明する。この違いは[敵対的頑健性](../adversarial-robustness/adversarial-robustness.md)の評価の議論を参照。本稿ではCohenらのRandomized SmoothingがなぜGaussian noiseからL2の最悪時保証を得られるかに注目する。

## 原理：基礎分類器と保証対象の区別

入力 $x\in\mathbb R^d$ をクラスに写す基礎分類器 $f$、標準偏差 $\sigma>0$ の等方Gaussian noise $\epsilon\sim\mathcal N(0,\sigma^2 I)$ を考える。$I$ は $d$ 次元単位行列である。平滑化分類器は

$$
g(x)=\arg\max_c\Pr[f(x+\epsilon)=c]
$$

で定義される。単一の乱数で得た予測ではなく、ノイズの分布全体で最も確率の高いクラスを選ぶ別の分類器である。

Cohenらの定理1では、クラス $A$ の確率の下限 $p_A$ と、その他すべてのクラスの確率の上限 $p_B$ が $1\ge p_A>p_B\ge0$ を満たすとき、

$$
R=\frac{\sigma}{2}\left(\Phi^{-1}(p_A)-\Phi^{-1}(p_B)\right)
$$

について $\|\delta\|_2<R$ の全ての摂動 $\delta$ で $g(x+\delta)=A$ が成り立つ。$\Phi$ は標準正規分布の累積分布関数である。端点の逆関数値は極限で解釈する。保証は基礎分類器 $f$ の正しさやラベルの意味的同一性ではない [@cohen2019smoothing, theorem 1]。

## なぜGaussian noiseから最悪時保証が得られるか

二値分類に限って考えると $p_B=1-p_A$ とでき、$p_A>1/2$ のとき $R=\sigma\Phi^{-1}(p_A)$ に簡約される。原著第3.1節の証明概略を理解するため、二つのGaussian分布 $P=\mathcal N(x,\sigma^2I)$、$Q=\mathcal N(x+\delta,\sigma^2I)$ を比較する。$z$ を観測点とすると、密度の比の対数は

$$
\log\frac{q(z)}{p(z)}
=\frac{\delta^\top(z-x)}{\sigma^2}
-\frac{\|\delta\|_2^2}{2\sigma^2}.
$$

ここで $p,q$ は各分布の確率密度である。比は摂動方向への射影で単調に増える。$P$ のもとで確率 $p_A$ 以上を占めるクラスAの領域のうち、$Q$ で最も確率を失う領域はこの比が小さい側の半空間になる（Neyman–Pearson型の比較）。$\delta\ne0$ とし、その単位方向を $u=\delta/\|\delta\|_2$ とすると、最悪の半空間は $u^\top(z-x)\le\sigma\Phi^{-1}(p_A)$ である。$Q$ のもとでこの射影は平均 $\|\delta\|_2$、分散 $\sigma^2$ の正規分布に従うため、クラスAの確率の下限は

$$
\Phi\left(\Phi^{-1}(p_A)-\frac{\|\delta\|_2}{\sigma}\right)
$$

となる。この値が $1/2$ より大きければ二値分類のクラスが変わらない。よって $\|\delta\|_2<\sigma\Phi^{-1}(p_A)$ が得られる。多クラスの場合は競合クラスの確率の上限も比較する。方向を問わず半径だけで評価できる理由は、Gaussian分布の共分散が等方的だからである。

## 線形分類器の境界距離と一致する例

基礎分類器 $f(x)=\operatorname{sign}(w^\top x+b)$ を考える。$w\ne0$ で $w^\top x+b=m>0$ とする。ノイズ後のスコアは平均 $m$、分散 $\sigma^2\|w\|_2^2$ の正規分布に従う。したがってクラスAが正符号である確率は

$$
p_A=\Phi\left(\frac{m}{\sigma\|w\|_2}\right).
$$

厳密な確率が既知なら二値の場合の認証半径は $R=m/\|w\|_2$ となる。これは[発生原理](../adversarial-example-origins/adversarial-example-origins.md)で導いたL2境界距離と一致する。Gaussian noiseの大きさを増やすだけで元の境界距離を超える保証を得られるわけではない。原著付録Bにも線形分類器に対する一致が示される。

## 認証の統計的コスト

実際には $p_A$ を有限標本で推定する。単純な標本比率を下限として扱うと過大な半径を認証する危険がある。原著第3.2節ではクラス候補の選択と確率下限の推定に独立のサンプルを用い、一側信頼区間で下限を求める。下限が $1/2$ 以下なら認証を棄権する。信頼水準 $1-\alpha$ は認証手続きの乱数に関するものであり、半径内のランダムな摂動だけに正しいという意味ではない。

独立な試行 $n$ 回が全てクラスAを返した最も有利な場合でも、二項モデルの厳密な一側下限は $p_A=\alpha^{1/n}$ である。例えば $\alpha=0.001$、$n=1000$ なら下限は約0.9931、半径は約 $2.46\sigma$ である。$n=10000$ でも下限は約0.99931、半径は約 $3.20\sigma$ となる。全試行が成功しても有限標本では無限の半径を証明できない。この例は独自計算であり、原著の実測値ではない。

## 実証条件・比較の注意

原著第4節では、Gaussianデータ拡張で学習した基礎分類器を用い、CIFAR-10とImageNetでノイズ水準別の認証精度を比較した（図6）。報告しているのは、有限標本のCERTIFYが正解クラスを返し指定半径以上を認証した標本の割合である。厳密な母集団頑健精度でも、基礎分類器に対する攻撃成功率でもない [@cohen2019smoothing, sec. 3–4]。認証可能な半径と通常精度の関係を比較する際には同じ入力正規化、半径、ノイズ水準、信頼水準、標本数、棄権の扱いを揃える必要がある。

| アプローチ | 保証・評価の対象 | 注意点 |
| --- | --- | --- |
| 攻撃による経験的評価 | 探索で発見された反例 | 反例がないことを証明しない |
| 形式検証・緩和による認証 | 指定された元のモデル | 計算量、緩和の保守性、検証不能と反例の区別 |
| Randomized Smoothing | ノイズ分布で定義された別の分類器 | ノルム・信頼水準・推論コスト・棄権 |

保証された正解率は脅威モデルが同じ場合にのみ比較できる。認証半径が大きくても、そもそもの予測が誤っていれば正しい分類を保証しない。$\sigma$ の増加は半径の係数を大きくするが、クラス確率の差を縮めることもある。L2保証は物理的変換や分布外入力への一般的な保証ではない。

## 調査範囲

CohenらのICML 2019原著の第3–4節、定理1・2、図5・6の対応箇所を確認した。付録の証明全体、後続の認証研究の網羅、実験の独立再現は未実施。上記の密度比の導出・数値例は原著の考え方に基づく独自解説である。

## 関連知識

- [形式検証](../neural-network-formal-verification/neural-network-formal-verification.md)
- [敵対的頑健性](../adversarial-robustness/adversarial-robustness.md)
- [敵対的サンプルの発生原理](../adversarial-example-origins/adversarial-example-origins.md)
- [感度と不変性のトレードオフ（Tramèrら）](../tramer2020-invariance-sensitivity/tramer2020-invariance-sensitivity.md)：元ラベルの維持の認証と摂動後の意味的な正しさの違い。
