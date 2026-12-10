# N5 vocabulary source notice

The file `n5-vocabulary.seed.json` contains an adapted, 75-item subset of the N5 vocabulary data in
[`stephenmk/yomitan-jlpt-vocab`](https://github.com/stephenmk/yomitan-jlpt-vocab), pinned to commit
`b062d4e38c4bdd0950ae1d4ec55f04b176182e03`.

That repository identifies the original JLPT lists as Jonathan Waller's Tanos data, shared under a
Creative Commons Attribution licence. The repository and this adapted data subset are distributed
under the [Creative Commons Attribution-ShareAlike 4.0 International
licence](https://creativecommons.org/licenses/by-sa/4.0/).

The list is unofficial and must not be represented as an official JLPT vocabulary list. sensAI
preserves the label basis as `waller-unofficial`.

The `jmdict_seq` identifiers refer to the
[JMdict/EDICT Dictionary Project](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project)
by Jim Breen and the Electronic Dictionary Research and Development Group (EDRDG). JMdict is
licensed under [CC BY-SA 4.0](https://www.edrdg.org/edrdg/licence.html).

Selection: duplicate `jmdict_seq` values were removed, remaining records were ordered by numeric
`jmdict_seq`, and 75 evenly spaced records were selected. Original `kana`, `kanji`, and
`waller_definition` values were preserved as `kana`, `kanji`, and `meaning`.

Attribution:

- Jonathan Waller / Tanos JLPT vocabulary lists
- stephenmk / `yomitan-jlpt-vocab`
- Jim Breen, EDRDG, and JMdict contributors
