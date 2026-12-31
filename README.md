# Dental Group AI4H ITU/WIPO/WHO Global Initiative Review Results

This repository contains an editable version of the results of the ITU/WHO Global Initiative Oral Health (TG-OH) Group's review of public datasets for dental imaging AI.

The public atlas is published at [https://sergiouribe.github.io/dental_datasets_itu/](https://sergiouribe.github.io/dental_datasets_itu/).

We welcome contributions and feedback from the community. Please open an issue or submit a pull request if you have any suggestions or comments.

## Inclusion criteria

The catalogue lists datasets that support AI research in dental and oral imaging. A dataset enters the catalogue when it meets all of the following:

1. **Dental or oral imaging.** The data are radiographs, CBCT, intraoral or extraoral photographs, scans or related images of the teeth, jaws or oral tissues.
2. **Public access.** A download link or a documented access route exists. A data use agreement or an application is acceptable.
3. **Labels or a stated AI task.** The dataset has annotations, diagnoses, masks, landmarks or another reference standard, or the authors release it for a named AI task. Raw images with no labels and no AI task are not listed.
4. **Reported size.** The entry states the number of images or volumes. A dataset with fewer than 50 units needs a stated reason, for example paired or counterfactual images.
5. **Source information.** The entry gives the source, modality, country, licence and annotators where the record states them. Mark any field that no source states as `Not specified`.
6. **Citable record.** The dataset has a DOI, a repository record or a publication.

Pull requests that do not meet these criteria are declined with a reason. A declined dataset can return after its authors add labels or documentation.

**Note**: This repository is intended for _**collaborative**_ editing and review.

## Maintaining the atlas

`AI_Dental_Datasets_List.md` is the source of truth. Edit that file only. Do not hand-edit generated website numbers.

The atlas reads the Markdown in the browser. After a change reaches `main`, GitHub Pages republishes the file and the next page load shows the new or revised datasets.

GitHub Pages currently publishes from the `main` branch, root folder. This repository includes `.nojekyll` and `404.html` so the atlas can replace the previous homepage without changing Pages settings.

To check the catalogue locally:

```bash
npm test
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173/`. The atlas is a single page. Older links such as `/dataset/...`, `/country/...`, `/methods`, `/cite`, `/downloads`, and `/compare` land on that page through the included `404.html` fallback on GitHub Pages.

Ambiguous mappings are listed in [REVIEW.md](REVIEW.md). 


### Keywords
- Artificial Intelligence
- Big Data
- Deep Learning/Machine Learning
- Digital Imaging/Radiology

[See protocol](https://osf.io/mf897/)



<p align="center">
  <a href="https://github.com/sergiouribe/dental_datasets_itu/blob/main/AI_Dental_Datasets_List.md">
    <img src="https://img.shields.io/badge/-Access%20the%20List%20of%20Datasets-blue" alt="Access the List of Datasets" style="transform: scale(1.5);">
  </a>
</p>




# CITATION
If you use this repository in your research, please cite it as follows:
## Repository
### Bibtex
```bibtex
@article{Uribe2026,
  title={Publicly Available Dental Image Datasets for Artificial Intelligence},
  author={Sergio E. Uribe, Julien Issa, Fatemeh Sohrabniya and Falk Schwendicke},
  year={2026},
  url={https://github.com/sergiouribe/dental_datasets_itu}
}

```

### Harvard
Uribe, S.E., Issa, J., Sohrabniya, F. & Schwendicke, F., 2026. *Publicly Available Dental Image Datasets for Artificial Intelligence*. Available at: <https://github.com/sergiouribe/dental_datasets_itu> [Accessed dd/mm/yyyy].

### Vancouver
Uribe SE, Issa J, Sohrabniya F, Schwendicke F. Publicly Available Dental Image Datasets for Artificial Intelligence [Internet]. 2026 [cited YYYY/MM/DD]. Available from: https://github.com/sergiouribe/dental_datasets_itu

## Published paper
```@article{doi:10.1177/00220345241272052,
  author = {S.E. Uribe and J. Issa and F. Sohrabniya and A. Denny and N.N. Kim and A.F. Dayo and A. Chaurasia and A. Sofi-Mahmudi and M. Büttner and F. Schwendicke},
  title = {Publicly Available Dental Image Datasets for Artificial Intelligence},
  journal = {Journal of Dental Research},
  volume = {103},
  number = {13},
  pages = {1365-1374},
  year = {2024},
  doi = {10.1177/00220345241272052},
  note = {PMID: 39422586},
  url = {https://doi.org/10.1177/00220345241272052}
}

```

### Harvard

Uribe SE, Issa J, Sohrabniya F, et al. Publicly Available Dental Image Datasets for Artificial Intelligence. _Journal of Dental Research._ 2024;103(13):1365-1374. doi:10.1177/00220345241272052
  


## License

This repository is licensed under the Creative Commons Attribution 4.0 International License. See the [LICENSE](https://creativecommons.org/licenses/by/4.0/) file for more details.

![Creative Commons License](https://i.creativecommons.org/l/by/4.0/88x31.png)

This work is licensed under a [Creative Commons Attribution 4.0 International License](https://creativecommons.org/licenses/by/4.0/)
