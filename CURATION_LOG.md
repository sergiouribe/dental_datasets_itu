# Curation log

This log records catalogue values filled or corrected from primary sources. When a paper and a repository disagreed, the repository value was kept. Article licences were not copied onto datasets. Country was not inferred from an uploader name.

Baseline before this pass, from the parser on the previous `main`: 53 datasets; 36 with an image count; 50 with a working dataset URL; 45 with a DOI; 37 with a specified licence family; 50 with a mapped country.

## Structural corrections

| Dataset | Change | Source |
| --- | --- | --- |
| COLLECT | Removed the duplicate TABLE row and the shorter duplicate LIST entry. Kept the later LIST entry, which also cites the paper DOI. | Catalogue comparison; https://doi.org/10.5683/SP3/KXYCNY |
| COde: Casangels Oro-dental Dataset | Added a LIST entry matching the existing TABLE row. | Existing TABLE row |
| Multi-physician dental clinical dataset | Added a LIST entry matching the existing TABLE row. Figshare v3 description confirms 463 cases. | https://api.figshare.com/v2/articles/32219928 |
| Dental caries in bitewing radiographs | Removed histopathology sentences that belonged to the oral-cancer histology entry. | Catalogue LIST notes |
| Iraqi Dental CBCT Dataset (ID-CBCT) | Removed the TABLE row and LIST entry. The record has 7 CBCT examinations and no annotations, so it does not meet the inclusion criteria in the README. | Contributor entry from PR #11; Zenodo record not inspected |
| 3DTeethSeg22, Panoramic-Paraguay, PhysioNet Multimodal | Annotator counts 50, 60, and 56 were the 2024 paper's female-percentage column, not annotator counts. Paraguay and 3DTeethSeg annotators are now Not specified. PhysioNet annotators are 13, as stated on the repository page. | https://pmc.ncbi.nlm.nih.gov/articles/PMC11633071/ Table 1; https://doi.org/10.17605/OSF.IO/A5PFE; https://physionet.org/content/multimodal-dental-dataset/1.0.0/ |

## Links and identifiers

| Dataset | Filled or corrected value | Source |
| --- | --- | --- |
| 2024-study datasets whose TABLE links were labels | Working repository URLs | 2024 paper Table 1 and the matching LIST URLs |
| Vident-real | Dataset URL and DOI `10.34808/vjnh-9c35` | https://doi.org/10.34808/vjnh-9c35 |
| ORCHID | Dataset URL https://zenodo.org/records/12636426; validation/test DOI 10.5281/zenodo.12646943 | https://www.nature.com/articles/s41597-024-03836-6; https://zenodo.org/records/12646943 |
| Dual-labeled dataset | https://www.kaggle.com/datasets/zwbzwb12341234/a-dual-labeled-dataset; paper DOI 10.1186/s12903-024-04984-2 | Kaggle API; https://pmc.ncbi.nlm.nih.gov/articles/PMC11465503/ |
| IPCTI | https://data.mendeley.com/datasets/bjxgd4nyfg/2; dataset DOI 10.17632/bjxgd4nyfg.2 | Mendeley API; https://pmc.ncbi.nlm.nih.gov/articles/PMC12495079/ |
| Dental Periapical X-ray Dataset | https://data.mendeley.com/datasets/8ys8jssm9k/1; dataset DOI 10.17632/8ys8jssm9k.1 | Crossref relation for 10.1016/j.dib.2024.110539; Mendeley API |
| DENTEX, Paraguay, mandibles, Tunisia panoramic set, and several later Mendeley records | Dataset DOIs added beside publication DOIs | Zenodo and Mendeley APIs |

## Image counts, equipment, and provenance

| Dataset | Filled or corrected value | Source |
| --- | --- | --- |
| DENTEX | 2,332 panoramic images; dataset DOI; licence CC BY 4.0 | 2024 paper Table 1, used because the Zenodo record does not restate a count; https://zenodo.org/api/records/7812323 |
| CTooth | 168 CBCT volumes: 22 annotated and 146 unlabeled | https://www.kaggle.com/api/v1/datasets/view/weiweicui/ctooth-dataset |
| Segmented mandibles | 232 images from 116 patients; source Noor Medical Imaging Center, Qom; dataset DOI | 2024 paper Table 1 for the image count; Mendeley description for patient count and source |
| Dental Radiography | 1,269 JPEG images | Kaggle public file listing. The 2024 study recorded 1,272; the repository file listing wins. |
| Panoramic-Caries-Segmentation | 75 images | 2024 paper Table 1; GitHub README does not restate a count |
| TK_Tooth_Number_Code | 188 images | 2024 paper Table 1 |
| CL Detection | 600 images | 2024 paper Table 1 |
| Tufts Panoramic Dataset | 1,000 images | 2024 paper Table 1 |
| 3DTeethSeg22 | 1,800 scans from 900 patients | 2024 paper Table 1 |
| v7labs | 117 images | 2024 paper Table 1 |
| tooth-marked-tongue | 1,250 images | Kaggle public file listing, matching the 2024 paper |
| Oral Cancer (Lips and Tongue) | 131 images; ENT hospitals in Ahmedabad; digital camera | Kaggle file listing and dataset description; OSF study extraction for equipment |
| Pulp Exposure | 50 images; deposited-file licence CC BY 4.0 | 2024 paper Table 1; https://api.figshare.com/v2/articles/23930368 |
| Panoramic-Paraguay | 598 radiographs; Owandy I-max Touch; CC BY 4.0; dataset DOI | https://zenodo.org/api/records/4457648. The 2024 study recorded 135; the repository wins. |
| Panoramic Dental Xray Dataset | 221 images in three parts; Orthoralix 9200 and Dentio III; current version URL | https://data.mendeley.com/public-api/datasets/73n3kz2k4k. The 2024 study recorded 180; the current repository description wins. |
| PhysioNet Multimodal v1.0.0 | 574 CBCT files, 13 panoramic radiographs, 29,199 generated periapical radiographs, 389 patients, 13 annotators | https://physionet.org/content/multimodal-dental-dataset/1.0.0/. The 2024 study recorded smaller counts; the repository wins. |
| Multimodal Dental Dataset v1.1.0 | 8 panoramic radiographs | https://physionet.org/content/multimodal-dental-dataset/. LIST had recorded 1 panoramic image. |
| Dual-labeled dataset | Country China; equipment for the self-collected subset; 500 images currently uploaded | Paper names the Chinese hospitals; Kaggle description says 500 images and labels are uploaded and the described set is 2,000. The public upload count is the count used. |
| IPCTI | 2,648 images from 662 patients; JPEG, CSV, JSON | Mendeley description; Data in Brief paper |
| ORCHID | Patch size corrected to 512 x 512; unsupported 300,000 and 300 x 300 removed; count left unknown | https://www.nature.com/articles/s41597-024-03836-6 |

## Licences confirmed on the dataset repository

| Dataset | Licence now recorded | Source |
| --- | --- | --- |
| DENTEX, Panoramic-Paraguay, OPG numbering dataset, MD-OPG, DentFilm, annotated intraoral caries set, GingivitisSeg, ORCHID | CC BY 4.0 | Zenodo API `license.id` |
| Annotated oral-cavity cancer images | CC BY-NC-ND 4.0, restricted | https://zenodo.org/api/records/10664056 |
| Annotated clinical oral-lesion images | CC BY 4.0, restricted access | https://zenodo.org/api/records/14571990 |
| DOLCHID | CC BY 4.0 | Figshare API licence URL |
| Dental OPG six-class set, apical periodontitis set, varying-views set, preclinical preparations, AIRC-LABDEN, IPCTI, periapical set | CC BY 4.0 | Mendeley `data_licence` |
| Bitewing caries set | CC BY-NC 3.0 | Mendeley `data_licence` |
| ExAn-MTM | CC BY-NC-ND 4.0 | Mendeley `data_licence` |
| Pulp Exposure deposited file | CC BY 4.0 | Figshare API |

## Left unknown

- ORCHID total patch count: the retrieved paper describes 512 x 512 patches and 150 patients, but the fetched text does not state a total patch count.
- Dual-labeled dataset licence: Kaggle reports Unknown.
- TK_Tooth_Number_Code and ORAL CANCER DATASET (zaidpy) country: no source states a country. Uploader names were not used.
- Several equipment, annotator, and DOI fields remain unknown where the repository, paper, and 2024 study extraction do not state them.
- Multi-physician Figshare v3 licence: the API licence field was empty, so the earlier v2 note was kept.
- BRAR, CODE oral mucosa, ToothPix, PRAD-10K, AKUDENTAL, ACTA-DIRECT, and the multi-center panoramic set: no clearer repository licence was retrieved than the existing catalogue text.
- CTooth download remains subject to the repository agreement; the volume count is from the public Kaggle description.
