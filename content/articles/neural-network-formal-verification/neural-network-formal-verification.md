---
schema_version: 2
id: neural-network-formal-verification
title: "ニューラルネットワークの形式検証"
summary: "反例探索と普遍的な性質の証明、ReLU制約の扱いを理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    指定入力集合でネットワークの出力性質が普遍的に成り立つかを検証する。
  principle: |-
    性質の否定を制約充足問題として解き、反例または充足不能の証明を得る。
  applicability: |-
    入力集合・出力仕様、ReLU等の制約、健全な解法を明示する。
  limitations: |-
    タイムアウトは反証でなく、近似の完全性・実数と浮動小数点・仕様妥当性の制約がある。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

入力集合 $X$ と出力性質 $P$ を定義し、$\forall x\in X:P(f(x))$ が成立するか調べる。その否定 $\exists x\in X:\neg P(f(x))$ の充足性を解く方法がある。反例が見つかれば性質を破る入力が存在する。充足不能を証明できれば定式化の範囲内で保証が得られる。

ReLU $y=\max(0,z)$ は $(z\ge0,y=z)$ または $(z\le0,y=0)$ という分岐で表せる。例えば $x\in[0,1]$、$f(x)=\max(0,2x-1)$ なら $0\le f(x)\le1$ が手計算で確認できる。大規模ネットワークでは活性化パターンの組合せが増えるため、制約伝播や分枝等の工夫を要する。ReluplexはReLU制約を扱うSMT解法を提案した [@katz2017reluplex]。

## 限界

タイムアウトは証明失敗であり性質が偽であることを意味しない。近似境界では健全性と完全性を区別する。実数演算で証明した性質と浮動小数点実装の性質は異なる場合がある。入力集合の妥当性、仕様の妥当性、実機全体の安全性は別に検討する。[敵対的頑健性](../adversarial-robustness/adversarial-robustness.md)、[認証付き頑健性](../certified-robustness/certified-robustness.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
