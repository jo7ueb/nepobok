---
schema_version: 2
id: computing-abstraction-layers
title: "計算機の抽象化階層とAI計算"
summary: "物理状態から論理、演算、命令、AIモデルまでの階層間の関係と、それぞれが隠す制約を整理する。"
kind: concept
domains: [computer-engineering, computer-science, artificial-intelligence, embedded-systems]
prerequisites: [processor-isa, floating-point, sampling-quantization]
concept:
  definition: "計算機の抽象化は、下位層の具体的実装を隠し、上位層に利用可能な機能と制約を提供する階層化である。"
  significance: "同じ計算を異なる物理実装で実現できる理由と、精度・速度・電力の制約が階層を越えて現れる理由を理解する。"
  scope: "典型的なディジタル計算機を中心とした比較の枠組みであり、すべての計算機に同じ境界が存在するとは限らない。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 抽象化の契約

物理量を論理値として扱い、論理値から機能を合成し、さらにプログラムでその機能を利用する。各層では下位層の詳細を知らなくても扱える仕様を定める。ただし仕様の成立条件まで消えるわけではない [@ward-digital-abstraction; @ward-isa]。

| 層 | 上位へ提供するもの | 隠されるが残る制約 |
| --- | --- | --- |
| [物理・論理ゲート](../digital-logic/cmos-logic/cmos-logic.md) | 論理演算 | 電圧、容量、遅延、電力 |
| [ビットと符号](../data-representation/digital-representation.md) | 離散的な値 | 表現容量、符号の解釈 |
| [演算器](../digital-logic/binary-adder.md) | 数値演算 | ビット幅、キャリー遅延 |
| [記憶階層](memory-hierarchy.md) | データ保持とアクセス | 容量、帯域、アクセス時間 |
| [命令セット](processor-isa/processor-isa.md) | プログラムから見える状態更新 | 命令形式、資源制約 |
| AIモデル | 推論・学習の数学的演算 | 数値精度、実装効率、入力品質 |

## 具体例：AIモデルの積和演算

行列積は積と和の列として定義される。しかし実機で実行するには、数値を[固定幅整数](../data-representation/binary-integers.md)または[浮動小数点](../data-representation/floating-point.md)で表現し、演算器に入力し、結果を保持する。量子化によって必要な記憶容量や演算幅を減らせる場合がある一方、丸めや飽和の誤差、蓄積器の幅を管理する必要がある。[ニューラルネットワークの量子化](../../artificial-intelligence/efficient-computing/neural-network-quantization.md)を参照。

同じ演算数でも記憶階層間の転送が多ければ実行時間と消費エネルギーは増え得る。[AIアクセラレータとデータフロー](../../artificial-intelligence/efficient-computing/ai-accelerator-architecture.md)および[AttentionのメモリI/O](../../artificial-intelligence/efficient-computing/attention-memory-io.md)は、数学的な演算とそのデータ移動の実現方法を区別する例である。

## 分野を横断する概念の比較

観測信号の[標本化と量子化](../data-representation/sampling-quantization.md)とAIモデルの量子化はともに連続値や高精度の値を離散的な表現へ対応付けるが、観測段階と計算段階という異なる制約を扱う。[文字符号化](../data-representation/character-encoding.md)と[サブワードトークン化](../../artificial-intelligence/foundation-models/language/subword-tokenization.md)も、同じ「符号化」という言葉で呼ばれても文字の交換形式とモデルの入力単位という役割が異なる。

この比較は設計上の着眼点であり、抽象化階層を設ければ自動的に性能や学習能力が改善するという主張ではない。各層の実際の効果は仕様・入力・実装条件を固定して測定する必要がある。
