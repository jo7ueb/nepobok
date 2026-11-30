---
schema_version: 2
id: model-pruning-sparsity
title: "枝刈りと疎性"
summary: "不要な重み・チャネルを除去する方法と実装上の効率を区別する。"
kind: method
domains: [artificial-intelligence, computer-engineering]
method:
  problem: |-
    不要な重み・チャネルを減らして計算や記憶を縮小する。
  principle: |-
    マスクや構造の削除で疎性を導入し、必要なら再学習する。
  applicability: |-
    疎なカーネルや構造化枝刈り、同一実機・精度での評価。
  limitations: |-
    索引格納、カーネル対応、再学習費用に依存し、疎性比率だけでは速度・頑健性を保証しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

重み $W$ と二値マスク $M$ により $\tilde W=M\odot W$ とする。絶対値の小さい重みを削るMagnitude Pruningは単純な基準である。例えば4つの重み $(0.01,0.5,-0.02,0.8)$ の小さい2個を0にすれば50%の疎性になる。これは出力誤差を直接最小化する基準ではない。学習後の再調整、学習中の疎性誘導などの選択肢がある。

非構造化疎性は個々の重みを除去する。構造化疎性はチャネル、ヘッド、ブロックなどを除去して密な小行列にできる場合がある。値の格納だけを半分にしても添字の情報が必要になり、疎行列の実行は不規則なメモリアクセスを伴う。

Deep Compressionは枝刈り、量子化、符号化を組み合わせた [@han2016compression]。圧縮サイズの削減と復号を含む計算時間の削減を区別する。

## 評価

同じ精度、同じ実機、同じ入力条件で、密行列のベースラインと比較する。疎性比率、非ゼロ値と索引の格納量、カーネルの対応、再学習費用を明示する。頑健性が維持されるかは別に確認する。[量子化](../neural-network-quantization/neural-network-quantization.md)、[計算効率](../efficient-neural-computing/efficient-neural-computing.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
