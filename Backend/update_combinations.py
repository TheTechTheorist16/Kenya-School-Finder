import requests
import json
import urllib3

urllib3.disable_warnings(
    urllib3.exceptions.InsecureRequestWarning
)

URL = (
    "https://selection-placement.kemis.go.ke/"
    "api/open/schools-by-combination"
)

COMBINATION_ID = "7a08bb19-117a-4309-902c-a9c559815a67"


response = requests.get(
    URL,
    params={
        "subject_combination_id": COMBINATION_ID
    },
    headers={
        "User-Agent": "Mozilla/5.0"
    },
    timeout=60,
    verify=False
)


print("=" * 70)
print("STATUS")
print("=" * 70)

print(response.status_code)


print()
print("=" * 70)
print("RESPONSE HEADERS")
print("=" * 70)

for key, value in response.headers.items():

    print(
        f"{key}: {value}"
    )


print()
print("=" * 70)
print("RAW RESPONSE STRUCTURE")
print("=" * 70)

data = response.json()

print(
    json.dumps(
        data,
        indent=2,
        ensure_ascii=False
    )[:10000]
)


print()
print("=" * 70)
print("TOP-LEVEL KEYS")
print("=" * 70)

if isinstance(data, dict):

    for key in data.keys():

        print(
            f"{key}: "
            f"{type(data[key]).__name__}"
        )


print()
print("=" * 70)
print("RESPONSE INFORMATION")
print("=" * 70)

result = data.get("response")

if isinstance(result, list):

    print(
        "response is a LIST"
    )

    print(
        f"Number of records: {len(result)}"
    )

elif isinstance(result, dict):

    print(
        "response is a DICTIONARY"
    )

    print(
        "Keys inside response:"
    )

    for key in result.keys():

        print(
            f"  {key}: "
            f"{type(result[key]).__name__}"
        )

else:

    print(
        "Unexpected response format:"
    )

    print(
        type(result).__name__
    )


print()
print("=" * 70)
print("DONE")
print("=" * 70)