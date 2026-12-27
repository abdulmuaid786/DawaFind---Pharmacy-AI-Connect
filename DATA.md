# Data notes

## Medicine references

Data provided by the [US Food and Drug Administration](https://open.fda.gov/data/drugsfda/) via the [Drugs@FDA download](https://open.fda.gov/apis/drug/drugsfda/download/). The included reference snapshot reports a last update of 25 December 2026. See the [openFDA license](https://open.fda.gov/license/) and [terms](https://open.fda.gov/terms/). No FDA endorsement is implied. Trademarks remain with their owners.

The sample contains 1,000 unique US product names representing 996 distinct ingredient strings. Four additional brand names share ingredients with other entries. Each record carries its own application and product number. The US status breakdown is 945 prescription and 55 over-the-counter references. The source fields include name, ingredient, strength, form, route and status. Display capitalization has been normalized. Paracetamol is a [search alias for acetaminophen](https://www.fda.gov/drugs/safe-use-over-counter-pain-relievers-and-fever-reducers/acetaminophen).

Products were sampled from single-active-ingredient records with a prescription or over-the-counter marketing status, using selected forms and routes. The script favors distinct ingredients and includes some common brand searches. See scripts/import.py for exact filters. This sample is neither comprehensive nor a formal regulatory screening. Search does not imply interchangeability. Product drawings are generic illustrations.

To recreate the reference file, download the same snapshot and run the following from the project root with Python 3.

```sh
python scripts/import.py path/to/drug-drugsfda-0001-of-0001.json.zip
npm test
npm run build
```

A newer snapshot may change selected products, counts by status and test fixtures. Review the diff before deployment. Normal builds use the included data and make no external data requests.

## Simulated fields

The branch names refer to Islamabad areas for illustration. The catalog assigns synthetic prices in PKR and simulated inventory to each listing. Neither comes from the FDA or a pharmacy. The 60 other products are fictional examples. A displayed amount is a demo price per listing, with no real pack-size or market-price claim.

This is a software demonstration. It does not establish Pakistani registration, provide clinical advice, or sell or reserve medicines. No dosing instructions, symptom matching, substitutions or treatment suggestions are included. Ask a licensed pharmacist about any medical decision.
