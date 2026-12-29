# Owner review list

This note lists source ambiguities and conflicts. The Markdown catalogue was left unchanged. Parser mistakes found after the first atlas release are not listed here; they were corrected in the follow-up pull request.

## Catalogue shape

- TABLE has 54 rows, including a repeated COLLECT row. LIST has 52 entries, including a repeated COLLECT entry.
- After matching and deduplication the atlas holds **53 datasets**.
- TABLE-only: COde (Casangels) and the multi-physician Figshare clinical dataset. Both are kept.
- Dual-labeled dataset: TABLE and LIST use different names, and both recorded URLs are placeholders rather than working links.

## Conflicts between TABLE and LIST

- Multimodal Dental Dataset (2024): TABLE records 8 panoramic images and 329 CBCT plus 16,203 periapical images. LIST records 1 panoramic image, 329 CBCT images, and 16,203 periapical radiographs. The card uses the richer LIST text, so the summed count uses 1 panoramic image. Please confirm the panoramic count.
- Several early TABLE links are labels, not URLs. LIST usually supplies the working URL.
- Bitewing LIST notes include sentences that appear to belong to the histopathology oral-cancer entry. Clinical-area tags follow the recorded text, including those notes.
- Year, licence, and image-text wording differ for many later records because LIST is more detailed. The card keeps the richer wording and does not invent a third value.
- DOLCHID year text says the article was published in 2026 and the authors’ repository cites the dataset as 2025. The atlas uses the first year it can read from the richer LIST text.

## Image counts

- The 16 datasets from the 2024 study mostly record resolution only. Their image counts stay unknown. Counts from the paper were not copied in.
- COLLECT: 40 baseline images and 600 images including counterfactuals. The atlas uses 40 baseline images.
- DentFilm: 630 photographs are recorded, with conflicting statements about which stages were released.
- AIRC-LABDEN: 10,450 images are recorded, but augmentation is also described, so the original-image count needs checking.
- AlphaDent: LIST records 1,320 high-resolution images and also 135 test images with withheld labels. It is unclear whether the 135 are included in the 1,320.
- Preclinical tooth preparations: 3,849 separate-view images and 1,283 composites. The atlas counts the separate views and does not add the composites.
- Romania panoramic dataset: 1,628 training images and a separate external validation set of 180 radiographs. The atlas uses 1,628 and does not add the 180.
- ORCHID is counted in patches, Vident-real in frames, DOLCHID in cases, and ACTA-DIRECT in teeth. These units are not the same as photographs.
- The multi-physician dataset records 463 adult cases and 443 paired panoramic radiographs. The atlas uses 443 radiographs.

## Countries

- TK_Tooth_Number_Code, the dual-labeled dataset, and ORAL CANCER DATASET (zaidpy) have no usable country. The Kaggle oral-cancer record does not document provenance, and the uploader name was not used to infer a country.
- DentUnity names the UAE as the authors’ location and says the upstream clinical sources are undocumented.
- Pulp Exposure and 3DTeethSeg are multi-country. Each country page lists the dataset in full. Global totals count it once. Image maps add the full count to each listed country because the Markdown does not split images by country.

## Licences

- DentFilm, the preclinical preparation set, and AIRC-LABDEN say the dataset licence needs repository verification. Article licences were not copied onto the datasets.
- MD-OPG says the publication licence should not be treated as the dataset licence.
- DOLCHID reports CC BY in Figshare metadata, with the exact version unverified.
- GingivitisSeg is described as publicly released; the CC BY-NC-SA label belongs to the paper or preprint.
- The multi-physician record says CC BY 4.0 was verified for Figshare v2, and that the v3 licence was not inspected.
- Romania’s CC BY 4.0 record also has a non-commercial database agreement.
- CODE (oral mucosa) records CC BY 4.0 for dataset version 5.0. The article’s CC BY-NC label is not used as the dataset licence.
- Several older records say only “Creative Commons” or “Open access”. Those stay in unspecified families.

## Links and names

- Vident-real’s recorded dataset URL is not a usable web address. The DOI link in the Markdown is also malformed (`http://10.34808/vjnh-9c35`).
- ORCHID’s recorded dataset URL is a label, and the only DOI is the publication DOI.
- Dental Periapical X-ray Dataset and IPCTI record a Mendeley URL that stops at `/datasets` or `/datasets/`.
- CODE and COde are different datasets and must not be merged.
- Some TABLE DOIs are publication DOIs rather than dataset DOIs.

Please correct the Markdown where a value is wrong. The atlas will pick up the change on the next page load after GitHub Pages republishes `main`.
