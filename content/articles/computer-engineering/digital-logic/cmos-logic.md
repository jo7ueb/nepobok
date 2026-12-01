---
schema_version: 2
id: cmos-logic
title: "スイッチからCMOS論理ゲートへ"
summary: "電気的なスイッチの接続がブール演算となる原理と、CMOSの消費電力を理解する。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [CMOS, MOSFET, logic gate]
prerequisites: [digital-representation]
concept:
  definition: "相補型MOS回路はnMOSとpMOSによるプルダウン・プルアップ網で論理値を生成する。"
  significance: "抽象的な論理演算を物理回路として構築し、速度・電力・面積の設計に接続する。"
  scope: "静的CMOSの理想スイッチモデルを中心とし、実際の素子特性と負荷を別途考慮する。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 導通条件と論理

通常開（NO、a接点）の理想スイッチは操作時に導通する。2個を直列に置くと両方が閉じた場合だけ導通するのでAND、並列なら少なくとも一方が閉じれば導通するのでORとなる。通常閉（NC、b接点）を使えば操作に対する導通条件を反転できる。リレーは電気信号で接点を操作できるため、回路出力を次段の入力に利用できる。接点の導通条件と出力電圧の極性は別に決める必要がある。

バイポーラトランジスタを使う抵抗負荷のNPNインバータでは、入力がLowならトランジスタが遮断して出力が抵抗を介してHighとなる。十分なベース電流を与えると出力がLowに近づく。実際のLowは厳密な0 Vではなく、電流・飽和電圧・負荷で決まる。

## CMOSによる構成

静的CMOSのインバータは上側のpMOSを電源 $V_{DD}$、下側のnMOSを接地へ接続し、ゲート入力と出力節点を共有する。

| 入力 | pMOS | nMOS | 出力 |
| --- | --- | --- | --- |
| Low | 導通 | 遮断 | High |
| High | 遮断 | 導通 | Low |

2入力NANDのプルダウンはnMOSを直列、プルアップはpMOSを並列に構成する。両入力がHighの場合だけ接地に導通する。NORはこれを逆にしてnMOS並列、pMOS直列とする [@ward-cmos, ch. 6]。NANDを同じ入力に接続すればNOT、NANDの出力を反転すればAND、入力を反転してNANDに入れればORとなる。このためNANDだけで任意のブール関数を構成できる。NORについても同様である。

## なぜ電力が小さくなるか

有効な論理レベルに安定した理想CMOSでは電源から接地への直流経路が遮断される。一方、切替時には負荷容量を充放電する。容量 $C$ を0から $V_{DD}$ に充電する際、電源からのエネルギーは $CV_{DD}^2$ である。平均の0→1遷移回数をクロック周期あたり $\alpha$、周波数を $f$ とすれば、充放電による平均動的電力は概算で

$$
P_{\mathrm{dyn}}\approx\alpha CV_{DD}^2 f
$$

となる。$\alpha$ は対象節点の活動率。実際には短絡電流や漏れ電流もあり、容量・配線・動作条件・電圧によって異なる。電圧低下は電力を抑え得るが、遅延や信頼性の制約もある [@ward-cmos, ch. 6]。

## 関連知識

[ビットとディジタル表現](../data-representation/digital-representation.md)が電圧を論理値へ抽象化し、[加減算器](binary-adder.md)が論理演算を数値計算へ組み上げる。[効率的ニューラル計算](../../artificial-intelligence/efficient-computing/efficient-neural-computing.md)では、演算回数だけでなく実装・データ移動の電力を考慮する。
