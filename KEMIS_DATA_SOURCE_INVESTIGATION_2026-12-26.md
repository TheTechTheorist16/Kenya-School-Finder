# Official KEMIS Data Source Investigation

**Investigation date:** 2026-12-26  
**Source scope:** Public pages and unauthenticated same-origin resources on `selection-placement.kemis.go.ke` only. No credentials, cookies, access-control bypass, or database writes were used.

## Executive summary

The official portal exposes useful school and subject-combination data through public JSON endpoints called by its own frontend. This is not limited to the initial HTML: `/schools` loads locations and schools through API requests, and public school profiles expose their subject combinations. The sampled endpoints returned HTTP 200 without authentication.

The portal does not provide a clearly linked bulk download or a documented public data schema/update schedule. The /subject-combinations page currently displays: This page is being prepared. The /pathways route returned page chrome but no visible pathway catalogue in the fetched public page. A public combinations-by-track endpoint exists, but its sampled records have blank pathway, null schools, and sentinel timestamps. Therefore, public records are usable, but the source needs careful reconciliation and the current effective date cannot be established from the API metadata observed.

Learner placement and personal selection pages require learner sign-in. They are out of scope for a public database import and were not accessed beyond the public sign-in page.

## Public pages inspected

| Page | Publicly visible result |
|---|---|
| [Portal home](https://selection-placement.kemis.go.ke/) | Public navigation includes Schools, Pathways, and Subject Combinations. Home page states Grade 10 Placement Results for 2027 are out and directs learners to sign in for their placement. No general source-data update timestamp was shown. |
| [Schools directory](https://selection-placement.kemis.go.ke/schools) | Public directory UI says to select a county and then a sub-county to browse senior schools. School data is loaded by client-side API calls, not embedded in the initial HTML. |
| [Pathways](https://selection-placement.kemis.go.ke/pathways) | The public route loaded, but the fetched page contained no visible pathway catalogue beyond site navigation/footer. The official [Help & Support](https://selection-placement.kemis.go.ke/help) and [About](https://selection-placement.kemis.go.ke/about) pages describe the pathway/subject-selection purpose and the three broad pathways. |
| [Subject Combinations](https://selection-placement.kemis.go.ke/subject-combinations) | The page visibly says "Subject combinations by pathway" and "This page is being prepared. Check back soon." |
| [Learner portal](https://selection-placement.kemis.go.ke/learners?next=%2Flearner%2Fplacement) | Public sign-in page; placement details and personal selections require learner sign-in. No private account was used. |

The public pages reference same-origin JavaScript bundles. Inspection of those bundles showed the following `/api/open/*` calls made by the directory/profile UI. These are endpoints observed in official portal frontend code, not guessed routes.

## Public API endpoints and observed response shapes

All endpoints below were queried with ordinary unauthenticated GET requests. Responses were JSON with HTTP 200 in the sampled requests. Typical envelopes include `success: true` and a `response` property, though the shape of `response` differs by endpoint.

| Endpoint | Public data and observed response |
|---|---|
| `GET /api/open/locations` | `response` is a list (417 rows in the response observed), with `id`, `region`, `county`, `county_code`, `sub_county`, and `sub_county_code`. This supports public county/sub-county browsing. |
| `GET /api/open/senior-schools?location_id={id}` | `response` is a list of schools for a location. Sample fields: `id`, `knec_code`, `institution_name`, `institution_code`, `institution_type`, `cluster`, `gender`, `county`, `sub_county`, `region`, `category`, `disability_type`, `accomodation_type` (spelling as returned), `phone_number`, `email`, and `pre_select`. Some sample fields were empty; that does not establish that they are empty for every record. |
| `GET /api/open/search?query={text}` | `response` is an object with `schools` and `subject_combinations` (the latter was `null` for the Alliance sample). School sample fields included `id`, `institution_name`, `institution_type`, `level`, `cluster`, `gender`, `county`, and `sub_county`. The query "Alliance" returned Alliance Girls and Alliance High records in Kiambu/Kikuyu. |
| `GET /api/open/subject-combinations-by-track?track={track}` | `response` is an object with `count` and `data`. Sample `PURE SCIENCES` result had 7 entries. Records included `id`, `pathway`, `track`, `subject_combination`, `subject_combination_code`, `is_active`, `archive_year`, `schools`, `CreatedAt`, and `UpdatedAt`. In the sample, `pathway` was blank, `schools` was null, `is_active` was false, and timestamps were `0001-01-01T00:00:00Z`. These fields should not be interpreted as reliable pathway, offer, activation, or freshness metadata without clarification from the Ministry. |
| `GET /api/open/school-profile?school_id={id}` | `response` exposes `school_data`, `subjects`, and `total_subject_combinations`. Sample `school_data` contained name, county, sub-county, region, cluster, category, gender, accommodation, and disability type. `subjects` entries contained `pathway`, `track`, `subject_combination_code`, and `subject_combination_name`. This is the clearest observed public school-to-combination relationship response. |
| `GET /api/open/schools-by-combination?subject_combination_id={id}&page={n}&limit={n}` | Returns a combination descriptor plus paginated `response`, `total`, `page`, and `limit`. Sample school entries included `senior_school_name`, `county`, `gender`, `cluster`, `category`, and `accomodation_type`. The sampled list did not include a school ID, so matching to directory records by name/county may be ambiguous. |
| `GET /api/open/resolve-school-id?county={county}&name={name}` | Referenced by the public frontend bundle. This appears to resolve a school name to an ID. It was not needed for the response-shape samples, and name resolution should be treated as potentially ambiguous. |

Examples of the observed official URLs:

- [Locations](https://selection-placement.kemis.go.ke/api/open/locations)
- [Pure Sciences combinations](https://selection-placement.kemis.go.ke/api/open/subject-combinations-by-track?track=PURE%20SCIENCES)
- Directory, profile, search, and combination endpoints use the parameter forms in the table above.

## Availability against requested fields

| Requested data | Public availability observed | Caveat |
|---|---|---|
| School names and portal IDs | Yes, in directory, search, and profile responses | IDs differ by endpoint purpose; retain the official portal school ID and source fields. |
| KNEC/institution identifiers | Fields are exposed in directory response | KNEC code may be empty; institution code was present in the sampled response. Do not substitute one for the other. |
| County and sub-county | Yes, in locations and school responses | Directory is keyed by location IDs. Normalize spelling only in a separate normalized field and preserve raw source text. |
| Category, cluster, gender, accommodation | Yes, fields appear in public school responses | Some fields may be empty. Accommodation field is spelled `accomodation_type` in sampled JSON. |
| Pathways and tracks | Track-specific combination records and school-profile subject records are public | The `/pathways` page did not render a visible catalogue in the fetched page; the sampled track response had a blank pathway. Profile subject rows did expose pathway and track. No authoritative complete pathway/track catalogue was established. |
| Combination codes and names | Yes, through combinations-by-track and school profiles | The public combinations page itself is currently a placeholder. Sample definition records contained blank pathway and no usable school list. |
| School-to-combination relationships | Yes, via school profiles and schools-by-combination | Combination search response sample omitted school IDs; profile response is preferable for exact relationships. Reconcile totals and pagination. |
| Update/source dates | No dependable record-level date observed | `CreatedAt`/`UpdatedAt` in sampled combination records were year-1 sentinel values. The portal home page references 2027 placement results, but that is not a dataset effective date. |
| Bulk downloadable dataset | None found in the inspected public pages/assets | No linked export or documented snapshot endpoint was identified. `/sitemap.xml` returned 404. |

## Authentication and access boundary

Directory, public search, combination lookup, and school-profile data were returned without authentication in the sampled requests. The learner portal is a separate, sign-in-gated workflow for personal selection and placement. This investigation did not access learner records or attempt to call private endpoints. No claim is made that every portal API is public; only the endpoints observed in public frontend code and successfully sampled without authentication are listed here.

## Repository context

The existing `Backend/import_kemis_schools.py` already points at the official public `schools-by-combination` endpoint. It requests schools by a combination identifier and uses a 0.3-second delay between requests. Its current approach is relationship-oriented and can create internal school IDs from names; that can be ambiguous where schools share a name. The public portal also exposes a directory endpoint with official school IDs and codes, which should be used as the canonical identity source in any future importer. This investigation did not run the importer or modify code/data.

## Recommended import strategy

1. Request a documented Ministry bulk export or API schema first, including stable identifiers, track/pathway definitions, update cadence, effective date, and permitted request rate. The public UI APIs have no visible versioning or snapshot metadata in the responses sampled.
2. If using the public endpoints, save unmodified response snapshots with fetch time, exact URL/parameters, response hash, and importer version. Follow the portal published terms and any rate limits; use low concurrency, caching, and backoff. No explicit rate-limit policy was found in the inspected public material.
3. Build school identity from `/api/open/locations` plus each location `/api/open/senior-schools` response. Retain portal ID, KNEC code, institution code, raw location values, and missing values exactly. Do not generate identity from name alone when an official ID is available.
4. Obtain a verified list of track values before enumerating `/subject-combinations-by-track`. The sample endpoint is track-parameterized, and no complete track list was found on the rendered public pages. Compare combination records with `subjects` in each school profile because sampled combination definitions had blank pathway and null school associations.
5. Build relationships from public school profiles where possible. Where using paginated `/schools-by-combination`, verify every page against `total`, deduplicate by official school identity plus combination identity, and resolve names through official IDs only when the mapping is unambiguous.
6. Load into a staging database, not the live database. Validate school counts by location, identifiers, duplicates, missing fields, combination/pathway/track consistency, relationship counts, complete pagination, and parity between profile-derived and combination-derived relationships. Promote only a reviewed, dated snapshot.
7. Keep portal data and inferred normalization separate. Do not infer blank pathway or timestamp values, treat `is_active:false` as authoritative deactivation, or create missing relationships from a combination catalogue alone.

## Obstacles and open questions

- No official bulk export, API documentation, schema version, or public data update timestamp was found.
- `/subject-combinations` is a placeholder and `/pathways` returned no visible catalogue content in the page request.
- The observed track endpoint requires a track value, but a complete authoritative track list was not found in the public pages inspected.
- Combination-definition records sampled had blank `pathway`, null `schools`, false `is_active`, and sentinel date values; the meaning of these fields is unclear.
- Relationship responses are split across endpoints, and the combination-to-schools response sample omitted school IDs.
- Some identifiers/contact fields may be empty, and field naming is inconsistent (`accomodation_type`).
- The portal states that 2027 placement results are available, but no effective date for the public school/combinations dataset was exposed.

## Conclusion

The official portal does make a substantial portion of the school directory and school/combination data publicly accessible through unauthenticated APIs used by its own frontend. The safest source for school identity and location is the locations plus senior-schools directory flow; the safest observed source for a school offered pathways/tracks/combinations is its public school profile. A production-quality refresh still needs a documented track catalogue, trustworthy freshness metadata, complete API semantics, and careful cross-endpoint reconciliation. No database or application files were changed during this investigation.
