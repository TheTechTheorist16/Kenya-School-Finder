# Kenya School Finder Database Audit

**Audit date:** 2026-12-26  
**Database:** `backend/schools.db` (16,384,000 bytes)  
**Method:** SQLite opened with `mode=ro`; no database writes, migrations, or record changes were made.

## Executive summary

The database contains **9,211 schools**, **418 subject-combination definitions**, and **65,055 school-to-combination links**. The links are stored in a separate relationship table, so a combination definition is stored once and connected to each offering school. There are no duplicate combination codes or duplicate school/combination pairs in the current data. **28 combination definitions have no school link**, so they exist in the catalog but are not currently offered by any recorded school.

The data passes SQLite integrity and foreign-key consistency checks. Data completeness is weaker: school region, sub-county, KNEC code, institution type, and disability type are blank for every school; the careers tables are empty. County aliases, duplicated school-name records, and school-level/relationship-level classification differences need review.

## Database structure and relationships

| Table | Rows | Purpose / relationship |
|---|---:|---|
| `schools` | 9,211 | School identity and general school attributes; `school_id` is unique. |
| `subject_combinations` | 418 | Combination catalog; `government_id` is unique and code is currently unique in data. |
| `school_combinations` | 65,055 | Association of one school and one catalog combination, with relationship-level cluster/category/gender/accommodation. |
| `careers` | 0 | Career records. |
| `career_skills` | 0 | Skill records linked to careers. |

Foreign keys connect `school_combinations.school_id` to `schools.school_id`, `school_combinations.government_id` to `subject_combinations.government_id`, and `career_skills.career_id` to `careers.id`. `PRAGMA foreign_key_check` returned no violations and `PRAGMA integrity_check` returned `ok`. SQLite reported `PRAGMA foreign_keys=0` on the read-only connection: the schema declares foreign keys, but SQLite enforcement is not enabled for that connection by default.

`school_id` and `government_id` have unique indexes. There is no unique database constraint on `(school_id, government_id)` or on `combination_code`; those pairs/codes are unique in the present records but could be duplicated by a future import unless ingestion checks them.

## Current statistics

### Schools by county

County labels were normalized for this summary only: `HOMABAY` was grouped with `HOMA BAY`, and `MURANGA` with `MURANG'A`. The database contains 49 raw county strings representing 47 normalized counties.

| County | Schools | County | Schools | County | Schools |
|---|---:|---|---:|---|---:|
| BARINGO | 198 | BOMET | 261 | BUNGOMA | 357 |
| BUSIA | 157 | ELGEYO MARAKWET | 138 | EMBU | 172 |
| GARISSA | 50 | HOMA BAY | 327 | ISIOLO | 38 |
| KAJIADO | 131 | KAKAMEGA | 411 | KERICHO | 233 |
| KIAMBU | 279 | KILIFI | 159 | KIRINYAGA | 127 |
| KISII | 342 | KISUMU | 222 | KITUI | 440 |
| KWALE | 118 | LAIKIPIA | 122 | LAMU | 29 |
| MACHAKOS | 351 | MAKUENI | 335 | MANDERA | 82 |
| MARSABIT | 56 | MERU | 376 | MIGORI | 270 |
| MOMBASA | 57 | MURANG'A | 285 | NAIROBI | 155 |
| NAKURU | 423 | NANDI | 239 | NAROK | 204 |
| NYAMIRA | 171 | NYANDARUA | 158 | NYERI | 200 |
| SAMBURU | 41 | SIAYA | 234 | TAITA TAVETA | 79 |
| TANA RIVER | 45 | THARAKA NITHI | 160 | TRANS NZOIA | 246 |
| TURKANA | 70 | UASIN GISHU | 217 | VIHIGA | 169 |
| WAJIR | 94 | WEST POKOT | 183 |  |  |

### Schools by school-level cluster

| Cluster | Schools | | Cluster | Schools |
|---|---:|---|---:|
| C1 | 285 | C2 | 677 |
| C3 | 1376 | C4 | 6462 |
| PR | 411 |  |  |

### Pathways and tracks

| Pathway | Track | Defined combinations | Schools represented |
|---|---|---:|---:|
| ARTS & SPORTS SCIENCES | ARTS | 26 | 884 |
| ARTS & SPORTS SCIENCES | SPORTS | 25 | 2,042 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | 105 | 7,848 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | 76 | 2,238 |
| STEM | APPLIED SCIENCES | 80 | 7,709 |
| STEM | PURE SCIENCES | 7 | 3,544 |
| STEM | TECHNICAL STUDIES | 99 | 1,737 |

| Pathway | Definitions | Offered by at least one school | No school link | Relationship rows | Schools represented |
|---|---:|---:|---:|---:|---:|
| ARTS & SPORTS SCIENCES | 51 | 50 | 1 | 4,754 | 2,386 |
| SOCIAL SCIENCES | 181 | 155 | 26 | 26,246 | 8,230 |
| STEM | 186 | 185 | 1 | 34,055 | 8,263 |

School representation overlaps across pathways, so pathway school counts should not be summed to get a total. School-level cluster counts are `C1 285`, `C2 677`, `C3 1,376`, `C4 6,462`, `PR 411`. Relationship-level cluster counts are `C1 5,570`, `C2 10,233`, `C3 11,769`, `C4 35,697`, `PR 1,786` relationship rows.

## Combination catalog: all 418 codes

This inventory is read directly from `subject_combinations`; `schools offering` counts distinct `school_id` values in `school_combinations`. A zero means the catalog record exists but has no recorded school offer.

| Pathway | Track | Code | Combination name (stored) | Schools offering |
|---|---|---|---|---:|
| ARTS & SPORTS SCIENCES | ARTS | AS1001 | Arabic,Fine Arts,Theatre & Film | 3 |
| ARTS & SPORTS SCIENCES | ARTS | AS1004 | Computer Studies,Fine Arts,Theatre & Film | 43 |
| ARTS & SPORTS SCIENCES | ARTS | AS1005 | Christian Religious Education,Fine Arts,Theatre & Film | 93 |
| ARTS & SPORTS SCIENCES | ARTS | AS1006 | Fine Arts,Islamic Religious Education,Theatre & Film | 2 |
| ARTS & SPORTS SCIENCES | ARTS | AS1007 | Fine Arts,Hindu Religious Education,Theatre & Film | 1 |
| ARTS & SPORTS SCIENCES | ARTS | AS1008 | Fasihi ya Kiswahili,Fine Arts,Theatre & Film | 51 |
| ARTS & SPORTS SCIENCES | ARTS | AS1009 | Fine Arts,French,Theatre & Film | 45 |
| ARTS & SPORTS SCIENCES | ARTS | AS1010 | Fine Arts,General Science,Theatre & Film | 14 |
| ARTS & SPORTS SCIENCES | ARTS | AS1012 | Fine Arts,German,Theatre & Film | 13 |
| ARTS & SPORTS SCIENCES | ARTS | AS1013 | Fine Arts,History & Citizenship,Theatre & Film | 22 |
| ARTS & SPORTS SCIENCES | ARTS | AS1014 | Fine Arts,Literature in English,Theatre & Film | 43 |
| ARTS & SPORTS SCIENCES | ARTS | AS1015 | Fine Arts,Mandarine Chinese,Theatre & Film | 2 |
| ARTS & SPORTS SCIENCES | ARTS | AS1018 | Arabic,Fine Arts,Music & Dance | 5 |
| ARTS & SPORTS SCIENCES | ARTS | AS1020 | Business Studies,Fine Arts,Music & Dance | 63 |
| ARTS & SPORTS SCIENCES | ARTS | AS1021 | Computer Studies,Fine Arts,Music & Dance | 236 |
| ARTS & SPORTS SCIENCES | ARTS | AS1022 | Christian Religious Education,Fine Arts,Music & Dance | 110 |
| ARTS & SPORTS SCIENCES | ARTS | AS1023 | Fine Arts,Islamic Religious Education,Music & Dance | 4 |
| ARTS & SPORTS SCIENCES | ARTS | AS1024 | Fine Arts,Hindu Religious Education,Music & Dance | 0 |
| ARTS & SPORTS SCIENCES | ARTS | AS1025 | Fasihi ya Kiswahili,Fine Arts,Music & Dance | 71 |
| ARTS & SPORTS SCIENCES | ARTS | AS1026 | Fine Arts,French,Music & Dance | 51 |
| ARTS & SPORTS SCIENCES | ARTS | AS1027 | Fine Arts,General Science,Music & Dance | 62 |
| ARTS & SPORTS SCIENCES | ARTS | AS1029 | Fine Arts,German,Music & Dance | 14 |
| ARTS & SPORTS SCIENCES | ARTS | AS1030 | Fine Arts,History & Citizenship,Music & Dance | 99 |
| ARTS & SPORTS SCIENCES | ARTS | AS1031 | Fine Arts,Literature in English,Music & Dance | 89 |
| ARTS & SPORTS SCIENCES | ARTS | AS1032 | Fine Arts,Mandarine Chinese,Music & Dance | 7 |
| ARTS & SPORTS SCIENCES | ARTS | AS1053 | Literature in English,Sports & Recreation,Theatre & Film | 254 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2031 | Fasihi ya Kiswahili,Sports & Recreation,Theatre & Film | 267 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2032 | Arabic,Sports & Recreation,Theatre & Film | 10 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2033 | Mandarine Chinese,Sports & Recreation,Theatre & Film | 3 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2034 | French,Sports & Recreation,Theatre & Film | 48 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2035 | German,Sports & Recreation,Theatre & Film | 13 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2036 | Media Technology,Sports & Recreation,Theatre & Film | 58 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2037 | Marine & Fisheries,Sports & Recreation,Theatre & Film | 7 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2038 | General Science,Sports & Recreation,Theatre & Film | 1,048 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2039 | Computer Studies,Fine Arts,Sports & Recreation | 122 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2040 | Fine Arts,Marine & Fisheries,Sports & Recreation | 1 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2041 | Fine Arts,Geography,Sports & Recreation | 82 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2042 | Fine Arts,History & Citizenship,Sports & Recreation | 80 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2043 | Business Studies,Fine Arts,Sports & Recreation | 134 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2044 | Fine Arts,General Science,Sports & Recreation | 49 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2045 | Fine Arts,Home Science,Sports & Recreation | 61 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2046 | General Science,Music & Dance,Sports & Recreation | 179 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2047 | Literature in English,Music & Dance,Sports & Recreation | 390 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2048 | Fasihi ya Kiswahili,Music & Dance,Sports & Recreation | 351 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2049 | Arabic,Music & Dance,Sports & Recreation | 5 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2050 | Mandarine Chinese,Music & Dance,Sports & Recreation | 1 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2051 | French,Music & Dance,Sports & Recreation | 93 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2052 | German,Music & Dance,Sports & Recreation | 28 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2053 | Media Technology,Music & Dance,Sports & Recreation | 61 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2054 | Marine & Fisheries,Music & Dance,Sports & Recreation | 7 |
| ARTS & SPORTS SCIENCES | SPORTS | AS2055 | Home Science,Music & Dance,Sports & Recreation | 259 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2001 | Business Studies,Christian Religious Education,Geography | 806 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2002 | Business Studies,German,Hindu Religious Education | 2 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2003 | Business Studies,German,Islamic Religious Education | 4 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2004 | Geography,History & Citizenship,Literature in English | 1,027 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2005 | Business Studies,Christian Religious Education,German | 54 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2006 | Business Studies,Hindu Religious Education,History & Citizenship | 2 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2007 | Business Studies,History & Citizenship,Islamic Religious Education | 115 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2008 | Business Studies,Christian Religious Education,History & Citizenship | 1,025 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2009 | Business Studies,Christian Religious Education,Literature in English | 482 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2010 | Geography,German,History & Citizenship | 57 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2011 | Business Studies,Islamic Religious Education,Literature in English | 39 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2012 | Business Studies,Hindu Religious Education,Literature in English | 4 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2013 | General Science,Geography,History & Citizenship | 532 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2014 | Business Studies,Hindu Religious Education,Mandarine Chinese | 0 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2015 | Business Studies,Islamic Religious Education,Mandarine Chinese | 0 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2016 | French,Geography,History & Citizenship | 128 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2017 | Business Studies,Christian Religious Education,Mandarine Chinese | 10 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2018 | Fasihi ya Kiswahili,Geography,History & Citizenship | 1,021 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2019 | Christian Religious Education,Geography,History & Citizenship | 1,040 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2020 | Geography,Hindu Religious Education,History & Citizenship | 1 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2022 | Geography,History & Citizenship,Islamic Religious Education | 82 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2024 | Computer Studies,Geography,History & Citizenship | 1,032 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2025 | Business Studies,Geography,History & Citizenship | 1,035 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2026 | Arabic,Geography,History & Citizenship | 44 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2029 | Arabic,Christian Religious Education,Geography | 5 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2030 | Arabic,Geography,Islamic Religious Education | 37 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2031 | Arabic,Geography,Hindu Religious Education | 0 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2032 | Computer Studies,Geography,Hindu Religious Education | 0 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2033 | Computer Studies,Geography,Islamic Religious Education | 134 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2034 | Christian Religious Education,Computer Studies,Geography | 430 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2035 | Christian Religious Education,Fasihi ya Kiswahili,Geography | 954 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2036 | Fasihi ya Kiswahili,Geography,Islamic Religious Education | 50 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2037 | Fasihi ya Kiswahili,Geography,Hindu Religious Education | 1 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2038 | French,Geography,Hindu Religious Education | 1 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2039 | French,Geography,Islamic Religious Education | 13 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2040 | Christian Religious Education,French,Geography | 107 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2041 | General Science,Geography,Hindu Religious Education | 3 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2042 | General Science,Geography,Islamic Religious Education | 36 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2043 | Christian Religious Education,General Science,Geography | 173 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2044 | Geography,German,Hindu Religious Education | 2 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2045 | Geography,German,Islamic Religious Education | 0 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2046 | Christian Religious Education,Geography,German | 22 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2047 | Christian Religious Education,Geography,Literature in English | 1,023 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2048 | Geography,Islamic Religious Education,Literature in English | 46 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2049 | Geography,Hindu Religious Education,Literature in English | 1 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2050 | Christian Religious Education,Geography,Mandarine Chinese | 109 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2051 | Geography,Islamic Religious Education,Mandarine Chinese | 3 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2052 | Geography,Hindu Religious Education,Mandarine Chinese | 0 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2057 | Arabic,Christian Religious Education,History & Citizenship | 34 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2058 | Arabic,History & Citizenship,Islamic Religious Education | 130 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2059 | Arabic,Hindu Religious Education,History & Citizenship | 0 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2060 | Business Studies,Geography,Mandarine Chinese | 3 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2061 | Business Studies,Geography,Literature in English | 1,030 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2062 | Computer Studies,Hindu Religious Education,History & Citizenship | 2 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2063 | Computer Studies,History & Citizenship,Islamic Religious Education | 68 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2064 | Christian Religious Education,Computer Studies,History & Citizenship | 995 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2065 | Business Studies,Geography,Indigenous Language | 33 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2066 | Business Studies,Geography,German | 26 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2067 | Business Studies,General Science,Geography | 204 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2068 | Business Studies,French,Geography | 123 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2069 | Christian Religious Education,Fasihi ya Kiswahili,History & Citizenship | 1,018 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2070 | Fasihi ya Kiswahili,History & Citizenship,Islamic Religious Education | 110 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2071 | Fasihi ya Kiswahili,Hindu Religious Education,History & Citizenship | 34 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2072 | French,Hindu Religious Education,History & Citizenship | 1 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2073 | Business Studies,Fasihi ya Kiswahili,Geography | 503 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2074 | French,History & Citizenship,Islamic Religious Education | 13 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2075 | Christian Religious Education,French,History & Citizenship | 150 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2076 | Christian Religious Education,General Science,History & Citizenship | 292 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2077 | General Science,History & Citizenship,Islamic Religious Education | 34 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2078 | General Science,Hindu Religious Education,History & Citizenship | 2 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2079 | Christian Religious Education,German,History & Citizenship | 35 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2080 | German,History & Citizenship,Islamic Religious Education | 2 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2081 | German,Hindu Religious Education,History & Citizenship | 1 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2082 | Christian Religious Education,History & Citizenship,Literature in English | 1,022 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2083 | History & Citizenship,Islamic Religious Education,Literature in English | 135 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2084 | Arabic,Business Studies,Geography | 28 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2085 | Hindu Religious Education,History & Citizenship,Literature in English | 1 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2086 | Hindu Religious Education,History & Citizenship,Mandarine Chinese | 1 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2087 | History & Citizenship,Islamic Religious Education,Mandarine Chinese | 5 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2088 | Christian Religious Education,History & Citizenship,Mandarine Chinese | 11 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2092 | Geography,History & Citizenship,Mandarine Chinese | 32 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2094 | Arabic,Business Studies,History & Citizenship | 87 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2095 | Business Studies,Computer Studies,History & Citizenship | 585 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2096 | Business Studies,Fasihi ya Kiswahili,History & Citizenship | 676 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2097 | Business Studies,French,History & Citizenship | 202 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2098 | Business Studies,General Science,History & Citizenship | 252 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2099 | Business Studies,German,History & Citizenship | 118 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2100 | Business Studies,History & Citizenship,Literature in English | 1,028 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2101 | Business Studies,History & Citizenship,Mandarine Chinese | 20 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2103 | Arabic,Business Studies,Christian Religious Education | 14 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2104 | Arabic,Business Studies,Islamic Religious Education | 62 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2105 | Arabic,Business Studies,Hindu Religious Education | 0 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2106 | Business Studies,Christian Religious Education,Computer Studies | 327 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2107 | Business Studies,Computer Studies,Islamic Religious Education | 21 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2108 | Business Studies,Computer Studies,Hindu Religious Education | 0 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2109 | Business Studies,Christian Religious Education,Fasihi ya Kiswahili | 1,025 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2110 | Business Studies,Fasihi ya Kiswahili,Islamic Religious Education | 200 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2111 | Business Studies,Fasihi ya Kiswahili,Hindu Religious Education | 10 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2112 | Business Studies,Christian Religious Education,French | 442 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2113 | Business Studies,French,Islamic Religious Education | 1 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2114 | Business Studies,French,Hindu Religious Education | 0 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2115 | Business Studies,Christian Religious Education,General Science | 516 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2116 | Business Studies,General Science,Islamic Religious Education | 14 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2117 | Business Studies,General Science,Hindu Religious Education | 2 |
| SOCIAL SCIENCES | HUMANITIES & BUSINESS STUDIES | SS2119 | Business Studies,Geography,Sign Language skills | 40 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1001 | French,Indigenous Language,Literature in English | 15 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1002 | Fasihi ya Kiswahili,Indigenous Language,Literature in English | 88 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1003 | Christian Religious Education,Indigenous Language,Literature in English | 17 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1004 | Arabic,Business Studies,French | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1005 | Hindu Religious Education,Indigenous Language,Literature in English | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1006 | Arabic,Computer Studies,French | 11 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1007 | Indigenous Language,Islamic Religious Education,Literature in English | 1 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1008 | Arabic,Christian Religious Education,French | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1009 | Arabic,French,Islamic Religious Education | 5 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1010 | Computer Studies,Indigenous Language,Literature in English | 15 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1011 | Arabic,French,Hindu Religious Education | 2 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1012 | Business Studies,Indigenous Language,Literature in English | 8 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1013 | Arabic,Indigenous Language,Literature in English | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1014 | Arabic,French,General Science | 3 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1015 | Arabic,French,Geography | 1 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1016 | Arabic,French,History & Citizenship | 1 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1022 | Fasihi ya Kiswahili,Indigenous Language,Mandarine Chinese | 4 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1024 | Fasihi ya Kiswahili,History & Citizenship,Indigenous Language | 39 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1025 | Fasihi ya Kiswahili,German,Indigenous Language | 3 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1027 | Fasihi ya Kiswahili,Geography,Indigenous Language | 11 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1029 | Fasihi ya Kiswahili,General Science,Indigenous Language | 23 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1032 | Fasihi ya Kiswahili,French,Indigenous Language | 4 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1034 | Christian Religious Education,Fasihi ya Kiswahili,Indigenous Language | 42 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1036 | Fasihi ya Kiswahili,Hindu Religious Education,Indigenous Language | 2 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1038 | Fasihi ya Kiswahili,Indigenous Language,Islamic Religious Education | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1040 | Computer Studies,Fasihi ya Kiswahili,Indigenous Language | 151 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1042 | Business Studies,Fasihi ya Kiswahili,Indigenous Language | 12 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1043 | Arabic,Fasihi ya Kiswahili,Indigenous Language | 5 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1045 | Business Studies,French,German | 8 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1047 | Computer Studies,French,German | 14 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1048 | Christian Religious Education,French,German | 19 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1049 | French,German,History & Citizenship | 16 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1050 | French,German,Islamic Religious Education | 1 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1051 | French,Geography,German | 28 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1052 | French,German,Hindu Religious Education | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1053 | French,General Science,German | 5 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1054 | French,General Science,Mandarine Chinese | 1 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1055 | French,Geography,Mandarine Chinese | 4 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1056 | French,History & Citizenship,Mandarine Chinese | 1 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1060 | General Science,Indigenous Language,Literature in English | 63 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1061 | Geography,Indigenous Language,Literature in English | 9 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1065 | German,Indigenous Language,Literature in English | 3 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1067 | History & Citizenship,Indigenous Language,Literature in English | 24 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1068 | Indigenous Language,Literature in English,Mandarine Chinese | 1 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1075 | Business Studies,French,Mandarine Chinese | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1076 | Computer Studies,French,Mandarine Chinese | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1077 | Christian Religious Education,French,Mandarine Chinese | 4 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1078 | French,Islamic Religious Education,Mandarine Chinese | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1079 | French,Hindu Religious Education,Mandarine Chinese | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1080 | Business Studies,Fasihi ya Kiswahili,Literature in English | 946 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1081 | Fasihi ya Kiswahili,History & Citizenship,Literature in English | 887 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1082 | Fasihi ya Kiswahili,Literature in English,Mandarine Chinese | 20 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1085 | Arabic,Christian Religious Education,Sign Language skills | 2 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1086 | Fasihi ya Kiswahili,General Science,Sign Language skills | 11 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1087 | Fasihi ya Kiswahili,Indigenous Language,Sign Language skills | 5 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1088 | Fasihi ya Kiswahili,Hindu Religious Education,Sign Language skills | 1 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1089 | Fasihi ya Kiswahili,Mandarine Chinese,Sign Language skills | 3 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1090 | Fasihi ya Kiswahili,Islamic Religious Education,Sign Language skills | 6 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1091 | Arabic,Business Studies,Sign Language skills | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1092 | Business Studies,Fasihi ya Kiswahili,Sign Language skills | 25 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1093 | Christian Religious Education,Fasihi ya Kiswahili,Sign Language skills | 53 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1094 | Arabic,Geography,Sign Language skills | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1095 | Fasihi ya Kiswahili,History & Citizenship,Sign Language skills | 48 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1096 | Fasihi ya Kiswahili,Geography,Sign Language skills | 17 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1097 | Indigenous Language,Literature in English,Sign Language skills | 10 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1098 | Arabic,Islamic Religious Education,Sign Language skills | 5 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1099 | Arabic,General Science,Sign Language skills | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1100 | Computer Studies,Fasihi ya Kiswahili,Sign Language skills | 34 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1101 | Arabic,History & Citizenship,Sign Language skills | 1 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1102 | Fasihi ya Kiswahili,French,Sign Language skills | 17 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1103 | Arabic,Fasihi ya Kiswahili,Sign Language skills | 5 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1104 | Arabic,Hindu Religious Education,Sign Language skills | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1105 | Arabic,Mandarine Chinese,Sign Language skills | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1106 | Arabic,Computer Studies,Sign Language skills | 0 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1107 | Arabic,French,Sign Language skills | 1 |
| SOCIAL SCIENCES | LANGUAGES & LITERATURE | SS1108 | Fasihi ya Kiswahili,Literature in English,Sign Language skills | 73 |
| STEM | APPLIED SCIENCES | ST2001 | Business Studies,Computer Studies,Electricity | 179 |
| STEM | APPLIED SCIENCES | ST2002 | Business Studies,Computer Studies,General Science | 117 |
| STEM | APPLIED SCIENCES | ST2003 | Business Studies,Computer Studies,Geography | 357 |
| STEM | APPLIED SCIENCES | ST2004 | Business Studies,Computer Studies,Marine & Fisheries | 13 |
| STEM | APPLIED SCIENCES | ST2006 | Business Studies,Computer Studies,Metal Work | 11 |
| STEM | APPLIED SCIENCES | ST2007 | Business Studies,Computer Studies,Physics | 1,055 |
| STEM | APPLIED SCIENCES | ST2009 | Business Studies,Computer Studies,Wood Work | 56 |
| STEM | APPLIED SCIENCES | ST2010 | Aviation,Computer Studies,Geography | 30 |
| STEM | APPLIED SCIENCES | ST2011 | Biology,Computer Studies,Geography | 854 |
| STEM | APPLIED SCIENCES | ST2012 | Building & Construction,Computer Studies,Geography | 98 |
| STEM | APPLIED SCIENCES | ST2013 | Chemistry,Computer Studies,Geography | 530 |
| STEM | APPLIED SCIENCES | ST2014 | Computer Studies,General Science,Geography | 215 |
| STEM | APPLIED SCIENCES | ST2015 | Computer Studies,Geography,Marine & Fisheries | 12 |
| STEM | APPLIED SCIENCES | ST2017 | Computer Studies,Geography,Metal Work | 44 |
| STEM | APPLIED SCIENCES | ST2018 | Computer Studies,Geography,Physics | 886 |
| STEM | APPLIED SCIENCES | ST2019 | Computer Studies,Home Science,Wood Work | 135 |
| STEM | APPLIED SCIENCES | ST2020 | Aviation,Computer Studies,Home Science | 12 |
| STEM | APPLIED SCIENCES | ST2022 | Building & Construction,Computer Studies,Home Science | 57 |
| STEM | APPLIED SCIENCES | ST2023 | Business Studies,Computer Studies,Home Science | 235 |
| STEM | APPLIED SCIENCES | ST2024 | Chemistry,Computer Studies,Home Science | 826 |
| STEM | APPLIED SCIENCES | ST2025 | Computer Studies,Electricity,Home Science | 106 |
| STEM | APPLIED SCIENCES | ST2026 | Computer Studies,General Science,Home Science | 141 |
| STEM | APPLIED SCIENCES | ST2027 | Computer Studies,Geography,Home Science | 251 |
| STEM | APPLIED SCIENCES | ST2028 | Computer Studies,Home Science,Marine & Fisheries | 14 |
| STEM | APPLIED SCIENCES | ST2030 | Computer Studies,Home Science,Metal Work | 8 |
| STEM | APPLIED SCIENCES | ST2031 | Computer Studies,Home Science,Physics | 298 |
| STEM | APPLIED SCIENCES | ST2032 | Computer Studies,Home Science,Power Mechanics | 6 |
| STEM | APPLIED SCIENCES | ST2043 | Agriculture,Aviation,Business Studies | 4 |
| STEM | APPLIED SCIENCES | ST2044 | Agriculture,Biology,Business Studies | 1,025 |
| STEM | APPLIED SCIENCES | ST2045 | Agriculture,Building & Construction,Business Studies | 351 |
| STEM | APPLIED SCIENCES | ST2046 | Agriculture,Business Studies,Chemistry | 1,025 |
| STEM | APPLIED SCIENCES | ST2047 | Agriculture,Business Studies,Computer Studies | 845 |
| STEM | APPLIED SCIENCES | ST2048 | Agriculture,Business Studies,Electricity | 471 |
| STEM | APPLIED SCIENCES | ST2049 | Agriculture,Business Studies,General Science | 833 |
| STEM | APPLIED SCIENCES | ST2050 | Agriculture,Business Studies,Geography | 940 |
| STEM | APPLIED SCIENCES | ST2051 | Agriculture,Business Studies,Marine & Fisheries | 9 |
| STEM | APPLIED SCIENCES | ST2052 | Agriculture,Business Studies,Metal Work | 11 |
| STEM | APPLIED SCIENCES | ST2053 | Agriculture,Business Studies,Physics | 1,033 |
| STEM | APPLIED SCIENCES | ST2054 | Agriculture,Business Studies,Power Mechanics | 11 |
| STEM | APPLIED SCIENCES | ST2055 | Agriculture,Business Studies,Wood Work | 51 |
| STEM | APPLIED SCIENCES | ST2056 | Agriculture,Aviation,Computer Studies | 19 |
| STEM | APPLIED SCIENCES | ST2057 | Agriculture,Biology,Computer Studies | 792 |
| STEM | APPLIED SCIENCES | ST2058 | Agriculture,Building & Construction,Computer Studies | 210 |
| STEM | APPLIED SCIENCES | ST2059 | Agriculture,Chemistry,Computer Studies | 1,027 |
| STEM | APPLIED SCIENCES | ST2060 | Agriculture,Computer Studies,Electricity | 260 |
| STEM | APPLIED SCIENCES | ST2061 | Agriculture,Computer Studies,General Science | 181 |
| STEM | APPLIED SCIENCES | ST2062 | Agriculture,Computer Studies,Geography | 315 |
| STEM | APPLIED SCIENCES | ST2063 | Agriculture,Computer Studies,Home Science | 439 |
| STEM | APPLIED SCIENCES | ST2064 | Agriculture,Computer Studies,Marine & Fisheries | 9 |
| STEM | APPLIED SCIENCES | ST2066 | Agriculture,Computer Studies,Metal Work | 15 |
| STEM | APPLIED SCIENCES | ST2067 | Agriculture,Computer Studies,Physics | 1,035 |
| STEM | APPLIED SCIENCES | ST2068 | Agriculture,Computer Studies,Power Mechanics | 24 |
| STEM | APPLIED SCIENCES | ST2069 | Agriculture,Computer Studies,Wood Work | 22 |
| STEM | APPLIED SCIENCES | ST2070 | Agriculture,Aviation,Geography | 36 |
| STEM | APPLIED SCIENCES | ST2071 | Agriculture,Biology,Geography | 1,025 |
| STEM | APPLIED SCIENCES | ST2073 | Agriculture,Geography,Metal Work | 19 |
| STEM | APPLIED SCIENCES | ST2074 | Agriculture,Building & Construction,Geography | 86 |
| STEM | APPLIED SCIENCES | ST2075 | Agriculture,Geography,Physics | 1,028 |
| STEM | APPLIED SCIENCES | ST2076 | Agriculture,Geography,Power Mechanics | 31 |
| STEM | APPLIED SCIENCES | ST2078 | Agriculture,Geography,Wood Work | 57 |
| STEM | APPLIED SCIENCES | ST2079 | Agriculture,Aviation,Home Science | 7 |
| STEM | APPLIED SCIENCES | ST2080 | Agriculture,Electricity,Geography | 123 |
| STEM | APPLIED SCIENCES | ST2081 | Agriculture,Biology,Home Science | 966 |
| STEM | APPLIED SCIENCES | ST2082 | Agriculture,General Science,Geography | 374 |
| STEM | APPLIED SCIENCES | ST2083 | Agriculture,Building & Construction,Home Science | 119 |
| STEM | APPLIED SCIENCES | ST2084 | Agriculture,Geography,Marine & Fisheries | 15 |
| STEM | APPLIED SCIENCES | ST2085 | Agriculture,Business Studies,Home Science | 428 |
| STEM | APPLIED SCIENCES | ST2086 | Agriculture,Chemistry,Home Science | 413 |
| STEM | APPLIED SCIENCES | ST2087 | Agriculture,Electricity,Home Science | 78 |
| STEM | APPLIED SCIENCES | ST2088 | Agriculture,General Science,Home Science | 134 |
| STEM | APPLIED SCIENCES | ST2089 | Agriculture,Geography,Home Science | 249 |
| STEM | APPLIED SCIENCES | ST2090 | Agriculture,Home Science,Marine & Fisheries | 23 |
| STEM | APPLIED SCIENCES | ST2092 | Agriculture,Home Science,Metal Work | 36 |
| STEM | APPLIED SCIENCES | ST2093 | Agriculture,Home Science,Physics | 681 |
| STEM | APPLIED SCIENCES | ST2094 | Agriculture,Home Science,Power Mechanics | 6 |
| STEM | APPLIED SCIENCES | ST2095 | Agriculture,Home Science,Wood Work | 60 |
| STEM | APPLIED SCIENCES | ST2096 | Aviation,Business Studies,Computer Studies | 20 |
| STEM | APPLIED SCIENCES | ST2097 | Biology,Business Studies,Computer Studies | 1,029 |
| STEM | APPLIED SCIENCES | ST2098 | Building & Construction,Business Studies,Computer Studies | 147 |
| STEM | APPLIED SCIENCES | ST2099 | Business Studies,Chemistry,Computer Studies | 526 |
| STEM | PURE SCIENCES | ST1042 | Agriculture,Biology,Chemistry | 1,049 |
| STEM | PURE SCIENCES | ST1043 | Aviation,Biology,Chemistry | 41 |
| STEM | PURE SCIENCES | ST1044 | Biology,Building & Construction,Chemistry | 349 |
| STEM | PURE SCIENCES | ST1045 | Biology,Business Studies,Chemistry | 1,030 |
| STEM | PURE SCIENCES | ST1046 | Biology,Chemistry,Computer Studies | 1,034 |
| STEM | PURE SCIENCES | ST1048 | Biology,Chemistry,Physics | 1,035 |
| STEM | PURE SCIENCES | ST1049 | Chemistry,Physics,Wood Work | 204 |
| STEM | TECHNICAL STUDIES | ST3006 | Computer Studies,Electricity,Geography | 423 |
| STEM | TECHNICAL STUDIES | ST3007 | Electricity,Geography,Home Science | 56 |
| STEM | TECHNICAL STUDIES | ST3008 | Electricity,General Science,Home Science | 166 |
| STEM | TECHNICAL STUDIES | ST3009 | Electricity,General Science,Marine & Fisheries | 4 |
| STEM | TECHNICAL STUDIES | ST3011 | General Science,Media Technology,Power Mechanics | 9 |
| STEM | TECHNICAL STUDIES | ST3012 | Electricity,General Science,Media Technology | 21 |
| STEM | TECHNICAL STUDIES | ST3013 | Biology,Geography,Power Mechanics | 93 |
| STEM | TECHNICAL STUDIES | ST3014 | Biology,Electricity,Geography | 259 |
| STEM | TECHNICAL STUDIES | ST3015 | Chemistry,Geography,Power Mechanics | 105 |
| STEM | TECHNICAL STUDIES | ST3016 | Computer Studies,Geography,Power Mechanics | 38 |
| STEM | TECHNICAL STUDIES | ST3017 | Chemistry,Electricity,Geography | 362 |
| STEM | TECHNICAL STUDIES | ST3018 | Geography,Home Science,Power Mechanics | 23 |
| STEM | TECHNICAL STUDIES | ST3019 | Geography,Marine & Fisheries,Power Mechanics | 0 |
| STEM | TECHNICAL STUDIES | ST3021 | Geography,Media Technology,Power Mechanics | 2 |
| STEM | TECHNICAL STUDIES | ST3022 | Electricity,Geography,Marine & Fisheries | 19 |
| STEM | TECHNICAL STUDIES | ST3023 | Geography,Physics,Power Mechanics | 68 |
| STEM | TECHNICAL STUDIES | ST3025 | Electricity,Geography,Media Technology | 17 |
| STEM | TECHNICAL STUDIES | ST3026 | Electricity,Geography,Physics | 415 |
| STEM | TECHNICAL STUDIES | ST3027 | Biology,Business Studies,Wood Work | 25 |
| STEM | TECHNICAL STUDIES | ST3028 | Biology,Business Studies,Marine & Fisheries | 30 |
| STEM | TECHNICAL STUDIES | ST3029 | Business Studies,Chemistry,Wood Work | 23 |
| STEM | TECHNICAL STUDIES | ST3030 | Business Studies,Chemistry,Marine & Fisheries | 10 |
| STEM | TECHNICAL STUDIES | ST3031 | Business Studies,General Science,Wood Work | 11 |
| STEM | TECHNICAL STUDIES | ST3032 | Business Studies,Geography,Wood Work | 32 |
| STEM | TECHNICAL STUDIES | ST3033 | Business Studies,General Science,Marine & Fisheries | 5 |
| STEM | TECHNICAL STUDIES | ST3034 | Business Studies,Home Science,Wood Work | 31 |
| STEM | TECHNICAL STUDIES | ST3035 | Business Studies,Marine & Fisheries,Wood Work | 4 |
| STEM | TECHNICAL STUDIES | ST3037 | Business Studies,Geography,Marine & Fisheries | 8 |
| STEM | TECHNICAL STUDIES | ST3038 | Business Studies,Physics,Wood Work | 99 |
| STEM | TECHNICAL STUDIES | ST3039 | Business Studies,Home Science,Marine & Fisheries | 5 |
| STEM | TECHNICAL STUDIES | ST3041 | Business Studies,Marine & Fisheries,Media Technology | 5 |
| STEM | TECHNICAL STUDIES | ST3042 | Business Studies,Marine & Fisheries,Physics | 6 |
| STEM | TECHNICAL STUDIES | ST3043 | Computer Studies,General Science,Wood Work | 14 |
| STEM | TECHNICAL STUDIES | ST3044 | Computer Studies,General Science,Marine & Fisheries | 26 |
| STEM | TECHNICAL STUDIES | ST3045 | General Science,Home Science,Marine & Fisheries | 6 |
| STEM | TECHNICAL STUDIES | ST3046 | General Science,Geography,Wood Work | 27 |
| STEM | TECHNICAL STUDIES | ST3048 | General Science,Home Science,Wood Work | 13 |
| STEM | TECHNICAL STUDIES | ST3049 | General Science,Marine & Fisheries,Wood Work | 2 |
| STEM | TECHNICAL STUDIES | ST3050 | General Science,Marine & Fisheries,Media Technology | 28 |
| STEM | TECHNICAL STUDIES | ST3052 | Biology,Geography,Marine & Fisheries | 53 |
| STEM | TECHNICAL STUDIES | ST3053 | General Science,Media Technology,Wood Work | 6 |
| STEM | TECHNICAL STUDIES | ST3054 | Chemistry,Geography,Marine & Fisheries | 58 |
| STEM | TECHNICAL STUDIES | ST3055 | Biology,Geography,Wood Work | 41 |
| STEM | TECHNICAL STUDIES | ST3056 | Chemistry,Geography,Wood Work | 29 |
| STEM | TECHNICAL STUDIES | ST3057 | Computer Studies,Geography,Wood Work | 20 |
| STEM | TECHNICAL STUDIES | ST3058 | Geography,Home Science,Marine & Fisheries | 6 |
| STEM | TECHNICAL STUDIES | ST3060 | Geography,Home Science,Wood Work | 23 |
| STEM | TECHNICAL STUDIES | ST3061 | Geography,Marine & Fisheries,Media Technology | 8 |
| STEM | TECHNICAL STUDIES | ST3062 | Geography,Marine & Fisheries,Physics | 21 |
| STEM | TECHNICAL STUDIES | ST3063 | Geography,Marine & Fisheries,Wood Work | 1 |
| STEM | TECHNICAL STUDIES | ST3065 | Biology,Business Studies,Media Technology | 79 |
| STEM | TECHNICAL STUDIES | ST3066 | Business Studies,Chemistry,Media Technology | 27 |
| STEM | TECHNICAL STUDIES | ST3067 | Business Studies,Computer Studies,Media Technology | 53 |
| STEM | TECHNICAL STUDIES | ST3068 | Business Studies,Geography,Media Technology | 92 |
| STEM | TECHNICAL STUDIES | ST3069 | Geography,Media Technology,Wood Work | 10 |
| STEM | TECHNICAL STUDIES | ST3070 | Business Studies,Home Science,Media Technology | 33 |
| STEM | TECHNICAL STUDIES | ST3071 | Geography,Physics,Wood Work | 47 |
| STEM | TECHNICAL STUDIES | ST3073 | Business Studies,Media Technology,Physics | 33 |
| STEM | TECHNICAL STUDIES | ST3074 | Computer Studies,General Science,Media Technology | 92 |
| STEM | TECHNICAL STUDIES | ST3075 | General Science,Home Science,Media Technology | 11 |
| STEM | TECHNICAL STUDIES | ST3077 | Biology,Geography,Media Technology | 57 |
| STEM | TECHNICAL STUDIES | ST3078 | Chemistry,Geography,Media Technology | 34 |
| STEM | TECHNICAL STUDIES | ST3079 | Computer Studies,Geography,Media Technology | 47 |
| STEM | TECHNICAL STUDIES | ST3080 | Geography,Home Science,Media Technology | 9 |
| STEM | TECHNICAL STUDIES | ST3082 | Geography,Media Technology,Physics | 85 |
| STEM | TECHNICAL STUDIES | ST3083 | Aviation,Business Studies,Metal Work | 1 |
| STEM | TECHNICAL STUDIES | ST3084 | Biology,Business Studies,Metal Work | 70 |
| STEM | TECHNICAL STUDIES | ST3085 | Business Studies,Chemistry,Metal Work | 25 |
| STEM | TECHNICAL STUDIES | ST3086 | Business Studies,General Science,Metal Work | 13 |
| STEM | TECHNICAL STUDIES | ST3087 | Business Studies,Geography,Metal Work | 17 |
| STEM | TECHNICAL STUDIES | ST3088 | Business Studies,Home Science,Metal Work | 12 |
| STEM | TECHNICAL STUDIES | ST3089 | Business Studies,Marine & Fisheries,Metal Work | 2 |
| STEM | TECHNICAL STUDIES | ST3091 | Business Studies,Media Technology,Metal Work | 18 |
| STEM | TECHNICAL STUDIES | ST3092 | Business Studies,Metal Work,Physics | 34 |
| STEM | TECHNICAL STUDIES | ST3093 | Computer Studies,General Science,Metal Work | 15 |
| STEM | TECHNICAL STUDIES | ST3094 | General Science,Home Science,Metal Work | 6 |
| STEM | TECHNICAL STUDIES | ST3095 | General Science,Marine & Fisheries,Metal Work | 3 |
| STEM | TECHNICAL STUDIES | ST3097 | General Science,Media Technology,Metal Work | 3 |
| STEM | TECHNICAL STUDIES | ST3098 | Biology,Geography,Metal Work | 16 |
| STEM | TECHNICAL STUDIES | ST3099 | Chemistry,Geography,Metal Work | 34 |
| STEM | TECHNICAL STUDIES | ST3100 | General Science,Geography,Metal Work | 8 |
| STEM | TECHNICAL STUDIES | ST3101 | Geography,Home Science,Metal Work | 6 |
| STEM | TECHNICAL STUDIES | ST3102 | Geography,Marine & Fisheries,Metal Work | 2 |
| STEM | TECHNICAL STUDIES | ST3104 | Geography,Media Technology,Metal Work | 1 |
| STEM | TECHNICAL STUDIES | ST3105 | Geography,Metal Work,Physics | 84 |
| STEM | TECHNICAL STUDIES | ST3106 | Biology,Business Studies,Power Mechanics | 6 |
| STEM | TECHNICAL STUDIES | ST3107 | Business Studies,Chemistry,Power Mechanics | 48 |
| STEM | TECHNICAL STUDIES | ST3108 | Business Studies,Computer Studies,Power Mechanics | 13 |
| STEM | TECHNICAL STUDIES | ST3109 | Business Studies,General Science,Power Mechanics | 9 |
| STEM | TECHNICAL STUDIES | ST3110 | Business Studies,Geography,Power Mechanics | 9 |
| STEM | TECHNICAL STUDIES | ST3111 | Business Studies,Home Science,Power Mechanics | 11 |
| STEM | TECHNICAL STUDIES | ST3112 | Business Studies,Marine & Fisheries,Power Mechanics | 1 |
| STEM | TECHNICAL STUDIES | ST3114 | Business Studies,Media Technology,Power Mechanics | 2 |
| STEM | TECHNICAL STUDIES | ST3115 | Business Studies,Physics,Power Mechanics | 44 |
| STEM | TECHNICAL STUDIES | ST3116 | Computer Studies,General Science,Power Mechanics | 12 |
| STEM | TECHNICAL STUDIES | ST3117 | General Science,Home Science,Power Mechanics | 6 |
| STEM | TECHNICAL STUDIES | ST3118 | General Science,Marine & Fisheries,Power Mechanics | 2 |
| STEM | TECHNICAL STUDIES | ST3120 | Aviation,Geography,Media Technology | 16 |
| STEM | TECHNICAL STUDIES | ST3121 | Aviation,Geography,Physics | 80 |

## Data quality and consistency

### Checks that passed

- No duplicate normalized combination codes: **0** duplicate code groups.
- No duplicate `(school_id, government_id)` offering pairs: **0** duplicate pairs.
- No dangling school or combination foreign-key references.
- Every school has at least one combination relationship.
- All 418 catalog records have non-empty government ID, pathway, track, code, and name.
- Pathway/track assignments are consistent: the audit found no track attached to multiple pathways and no code attached to multiple pathways/tracks.

### Missing fields

| Table | Field | Missing rows |
|---|---|---:|
| `schools` | `region` | 9,211 |
| `schools` | `sub_county` | 9,211 |
| `schools` | `knec_code` | 9,211 |
| `schools` | `institution_type` | 9,211 |
| `schools` | `disability_type` | 9,211 |

Every school is missing `region`, `sub_county`, `knec_code`, `institution_type`, and `disability_type` (9,211 missing values per field). The careers and career-skills tables are empty. This limits school identification and location filtering, and means career lookup tools have no records to return.

### Issues requiring review

- **28 unoffered catalog combinations:** 1 Arts & Sports Sciences, 26 Social Sciences, and 1 STEM. The STEM record is `ST3019`; the complete catalog inventory above marks every unoffered code with zero schools. Do not recommend these codes as school offerings until an official school relationship is verified.
- **County spelling aliases:** 56 schools are recorded as `HOMABAY` in addition to 271 as `HOMA BAY`; 3 are `MURANGA` in addition to 282 as `MURANG'A`. Current search normalization handles these pairs, but the stored values make raw county counts misleading.
- **Possible duplicate school records:** 21 same-name/same-county groups affect 42 rows. Each record has a different internal `school_id`; KNEC codes are blank, so they cannot be safely merged from this database alone. Examples include `ODIENYA MIXED` in Homa Bay, `GITARE MIXED` in Kiambu, and `AMANI SECONDARY SCHOOL` in Nakuru. Some pairs have different counts of linked combinations, which could mean duplicate ingestion or distinct records sharing a name.
- **Classification differences between school and offer rows:** non-empty values disagree on 118 relationship rows for cluster, 10 for category, 87 for gender, and 66 for accommodation; 24 schools are affected by at least one difference. Fifteen schools have more than one relationship-level cluster. These may be valid per-combination/offer attributes, but the rules are not documented in the schema. Do not overwrite one level with the other before confirming the intended semantics.
- **Category spelling:** `INTERGRATED` appears on 4 school records and 32 school-combination relationships alongside `INTEGRATED` (30 schools / 316 relationships). This is a likely typo; normalize at ingestion while retaining the original source value for traceability.
- **No composite unique constraint:** current data has no duplicate school/combination pairs, but the schema permits an import to create them.
- **Foreign-key enforcement is off by default:** existing references are valid, but new writes could create dangling references unless connections enable SQLite foreign-key enforcement.

## API and AI query comparison

The local HTTP backend on port 8000 was not listening during this audit, so no live HTTP request was made. The backend route functions were invoked in-process using SQLAlchemy configured with SQLite `mode=ro`, and their results were compared with direct read-only SQL:

- Kiambu STEM school search returned **249 schools**; direct SQL also found 249 schools with at least one STEM relationship.
- The API subject-combinations query returned **109 distinct codes** for Kiambu STEM. The code set exactly matched the 109 codes aggregated from the 249 school-search results and the direct SQL result.
- Alliance High STEM returned **15 distinct combinations**.
- The current AI tool has a default response limit of 25 combinations; a general STEM query reports 185 total, shows 25, and provides a narrowing prompt. This is response-size limiting, not missing database/API data.
- The earlier empty STEM answer came from treating the pathway name `STEM` as a track. The current tool resolves pathway names and queries by pathway.

## Source and freshness

Core school and combination tables contain no source URL, import batch, `created_at`, `updated_at`, or `last_verified` fields. There is no import-history table. SQLite `user_version` and `application_id` are both zero.

Repository import scripts reference Ministry/KEMIS endpoints including `selection.education.go.ke` and `selection-placement.kemis.go.ke`. This identifies the intended upstream sources, but the database does not record which endpoint or extraction run produced each row. File-system modification times observed were: database **2026-09-09**, `subject_combinations.json` and `school_combinations.json` **2026-08-30**, and `all-schools.json` **2026-07-12**. These are file timestamps only; they do not prove the underlying data's official effective date. No row can be declared current or outdated from the stored data alone.

## Recommended corrections and update strategy

1. Keep an untouched database backup and import snapshots before any future refresh. Record source endpoint, retrieval timestamp, source response version/hash, importer version, and per-record verification date in a separate import manifest or equivalent metadata.
2. Reconcile the 21 duplicate-name/same-county groups using official KNEC/KEMIS identifiers and source records. Compare attributes and combination links before merging; do not merge on name alone.
3. Normalize county aliases and `INTERGRATED` during ingestion, preserving raw source values and logging each normalization.
4. Confirm whether cluster, category, gender, and accommodation are school-wide or combination-specific. Document this and expose the correct level consistently through APIs.
5. Obtain verified school codes, region, sub-county, institution type, and disability-support fields from an authoritative source. Leave unavailable values null rather than infer them.
6. Confirm the 28 unoffered combination records against the current official source. Add school links only when verified; retain catalog-only records separately if they remain valid but are not offered.
7. For the next refresh, load into a staging database, validate row counts, uniqueness, foreign keys, county normalization, pathway/track consistency, and API parity, then promote the validated snapshot atomically with a rollback copy.
8. Enable SQLite foreign-key enforcement on every write connection and add uniqueness validation for school/combinations pairs in the import process (and schema in a planned migration).

---

Audit generated from `C:\Users\Admin\Desktop\Kenya School Finder\backend\schools.db` in read-only mode. The catalog above contains 418 rows. No database or project data was modified.
