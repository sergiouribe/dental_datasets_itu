# Owner review list

This note lists what is still unresolved after the curation pass. Filled and corrected values, with source URLs, are in [CURATION_LOG.md](CURATION_LOG.md).

## Catalogue shape

- TABLE has 53 rows and LIST has 53 entries. The duplicate COLLECT row and the shorter duplicate LIST entry were removed.
- The atlas holds **53 datasets**.
- COde and the multi-physician dataset now have LIST entries as well as TABLE rows.
- CODE and COde remain separate datasets.

## Counts that still need a source

- ORCHID: the paper describes 512 x 512 patches from 150 patients. The retrieved paper text does not state a total patch count, so the count stays unknown. The previous 300,000 figure and 300 x 300 size were not supported by that text.
- Dual-labeled dataset: Kaggle says 500 images and labels are uploaded, and that the described set contains 2,000 radiographs. The atlas uses the uploaded count of 500. The remaining files are described as available from the author.
- PhysioNet multimodal records include periapical radiographs that the repository says were generated from CBCT. The atlas sums the repository's CBCT, panoramic, and generated periapical counts.
- COLLECT still has 40 baseline images and 600 images including counterfactuals. The atlas uses 40 baseline images.
- Romania still uses 1,628 training images and does not add the separate 180-image validation set.
- The multi-physician record still uses 443 paired panoramic radiographs rather than 463 cases.
- ORCHID, Vident-real, DOLCHID, and ACTA-DIRECT are counted in patches, frames, cases, and teeth. Those units are not photographs.

## Countries

- TK_Tooth_Number_Code and ORAL CANCER DATASET (zaidpy) still have no usable country. Uploader names were not used.
- DentUnity names the UAE as the authors' location and says the upstream clinical sources are undocumented.
- Pulp Exposure and 3DTeethSeg remain multi-country.

## Licences and access

- Dual-labeled dataset: Kaggle reports the licence as Unknown.
- CL Detection, Panoramic-Caries-Segmentation, TK_Tooth_Number_Code, tooth-marked-tongue, Tufts, and v7labs still have no dataset licence in the 2024 study extraction, and no later repository licence was confirmed in this pass.
- Multi-physician Figshare version 3 returned an empty licence field. The earlier note that CC BY 4.0 was verified for version 2 was kept.
- BRAR, CODE oral mucosa, ToothPix, PRAD-10K, AKUDENTAL, ACTA-DIRECT, and the multi-center panoramic set keep their existing licence wording because a clearer repository licence was not retrieved.
- Romania's CC BY 4.0 record still includes a non-commercial database agreement.
- CTooth files are released under a data-use agreement even though the Kaggle page states CC BY-NC 4.0.

## Links and names

- Some TABLE DOIs remain publication DOIs where no dataset DOI was confirmed.
- The multi-physician archive and file extensions were not inspected.
- Vident-real annotators remain unstated on the repository record used here.

Please correct the Markdown where a value is wrong. The atlas will pick up the change on the next page load after GitHub Pages republishes `main`.
