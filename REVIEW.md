# Owner review list

This note lists mappings and conflicts that the atlas resolved conservatively. The Markdown catalogue was left unchanged.

## Catalogue shape

- TABLE has 53 rows, including a repeated COLLECT row. LIST has 51 entries, including a repeated COLLECT entry.
- After matching and deduplication the atlas holds **52 datasets**.
- TABLE-only: COde (Casangels) and the multi-physician Figshare clinical dataset. Both are kept.
- Dual-labeled dataset: TABLE and LIST use different names, and both recorded URLs are placeholders rather than working links.

## Conflicts between TABLE and LIST

- Multimodal Dental Dataset (2024): TABLE records 8 panoramic images; LIST records 1 panoramic image. The atlas sums the LIST modality counts only when a single source is used for the card text, and flags the conflict. Please confirm the panoramic count.
- Several early TABLE links are labels, not URLs. LIST usually supplies the working URL.
- Bitewing LIST notes include sentences that appear to belong to the histopathology oral-cancer entry.
- Year, licence, and image-text wording differ for many later records because LIST is more detailed. The card keeps the richer wording and does not invent a third value.

## Image counts

- The 16 datasets from the 2024 study mostly record resolution only. Their image counts stay unknown. Counts from the paper were not copied in.
- COLLECT: 40 baseline images and 600 images including counterfactuals. The atlas uses 40 baseline images and marks the choice for review.
- DentFilm: 630 photographs are recorded, with conflicting statements about which stages were released.
- AIRC-LABDEN: 10,450 images are recorded, but augmentation is also described, so the original-image count needs checking.
- Preclinical tooth preparations: 3,849 separate-view images and 1,283 composites. The atlas counts the separate views and does not add the composites.
- Romania panoramic dataset: 1,628 training images are counted; 180 external-validation images are recorded separately and were not added automatically.
- ORCHID is counted in patches, Vident-real in frames, DOLCHID and the multi-physician set in cases. These units are not the same as photographs.

## Countries

- TK_Tooth_Number_Code and the dual-labeled dataset have no usable country.
- DentUnity names the UAE as the authors’ location and says the upstream clinical sources are undocumented.
- Pulp Exposure and 3DTeethSeg are multi-country. Each country page lists the dataset in full. Global totals count it once. Image maps add the full count to each listed country because the Markdown does not split images by country.

## Licences

- DentFilm, the preclinical preparation set, and AIRC-LABDEN say the dataset licence needs repository verification. Article licences were not copied onto the datasets.
- MD-OPG says the publication licence should not be treated as the dataset licence.
- DOLCHID reports CC BY in Figshare metadata, with the exact version unverified.
- GingivitisSeg is described as publicly released; the CC BY-NC-SA label belongs to the preprint.
- Romania’s CC BY 4.0 record also has a non-commercial database agreement, so the atlas treats it as restricted.
- CODE (oral mucosa) records CC BY 4.0 for dataset version 5.0. The article’s CC BY-NC label is not used as the dataset licence.
- Several older records say only “Creative Commons” or “Open access”. Those stay in unspecified families.

## Links and names

- Vident-real’s recorded URL is not a usable web address.
- ORCHID’s recorded URL is a label, not a repository link.
- CODE and COde are different datasets and must not be merged.
- Some TABLE DOIs are publication DOIs rather than dataset DOIs.

Please correct the Markdown where a value is wrong. The atlas will pick up the change on the next page load after GitHub Pages republishes `main`.
