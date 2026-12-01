---
schema_version: 2
id: memory-hierarchy
title: "記憶素子とメモリ階層"
summary: "記憶の物理方式とアクセス特性から階層化の必要性を理解する。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [memory hierarchy, DRAM, SRAM, flash, cache]
prerequisites: [digital-representation]
concept:
  definition: "異なる速度・容量・保持特性を持つ記憶装置を組み合わせてデータを管理する構成。"
  significance: "データ移動が計算性能・エネルギーを支配する条件を理解する。"
  scope: "記憶装置の特性は具体的な製品・アクセスパターン・構成によって異なる。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 記憶方式

| 方式 | 保持の原理 | 特性・主な用途 |
| --- | --- | --- |
| SRAM | 双安定回路 | 揮発性、キャッシュ等 |
| DRAM | 容量に蓄えた電荷を検出 | 揮発性、リフレッシュが必要、主記憶等 |
| フラッシュ | 電荷状態に応じたトランジスタのしきい値変化 | 不揮発性、SSD等 |
| 磁気記憶 | 磁化状態の違い | 不揮発性、HDD等 |

DRAMの代表的な1T1Cセルはアクセス用トランジスタとコンデンサを用いる。微小な電荷をセンスアンプで読み取り、読み出しに伴う状態変化を復元する。時間経過による電荷漏れにも対応する必要がある。フラッシュでは複数のしきい値範囲で1セルに複数ビットを格納する方式もある。書込みと消去は同一の操作ではなく、消去単位や寿命は方式ごとに異なる。NANDのセルあたりビット数による製品分類と用途はメーカー資料を参照できる [@micron-nand-choosing]。DRAMの構造は [Computation Structures 第8章4節](https://computationstructures.org/notes/sequential_logic/notes.html) を参照。詳細な個別製品の定格はここでは扱わない。

## 階層を作る理由

CPU近傍に小容量・低遅延の記憶を置き、下位に大容量の主記憶やストレージを置く。キャッシュは時間的局所性（同じ位置を再度使う傾向）と空間的局所性（近傍の位置を使う傾向）を利用する [@ward-memory-hierarchy]。

1段キャッシュの単純な逐次アクセスモデルでは、

$$
T_{\mathrm{avg}}=t_{\mathrm{hit}}+r_{\mathrm{miss}}t_{\mathrm{penalty}}
$$

となる。$t_{\mathrm{hit}}$ はキャッシュ参照時間、$r_{\mathrm{miss}}$ はミス率、$t_{\mathrm{penalty}}$ はミス時の追加時間である。例えば1 ns、5%、80 nsなら平均は5 ns。並列アクセスや書込み、プリフェッチ、競合を含む実機の性能をこの式だけで表せるわけではない。

## AIとの接続

データの使用順序を変え、オンチップメモリで再利用できれば外部帯域の消費を抑えられる。[AttentionのメモリI/O](../../artificial-intelligence/efficient-computing/attention-memory-io.md)や[AIアクセラレータとデータフロー](../../artificial-intelligence/efficient-computing/ai-accelerator-architecture.md)は、この階層とデータ移動に着目する例である。キャッシュとAIの明示的なタイル化・スクラッチパッドは目的が近くても管理主体や制御方法が異なる。
