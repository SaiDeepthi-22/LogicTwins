from collections import Counter
from pydantic import BaseModel, Field
from typing import Literal


class Rule(BaseModel):
    index: int = Field(ge=0, le=4)
    choice: Literal["basic", "alternative", "precise"] = "basic"
    instruction: str = Field(default="", max_length=320)


targets = [
    ("Move zeroes to end", "retain nonzero order", "swap rightmost nonzero"),
    (
        "Remove duplicates",
        "keep first copy in encounter order",
        "remove all repeated values",
    ),
    ("Second highest", "distinct scores", "count tied positions separately"),
    ("Even before odd", "preserve order within groups", "sort each group ascending"),
    ("Sort", "ascending", "descending"),
]


def algorithm(i, values, alternate):
    a = values.copy()
    if i == 0:
        if alternate:
            r = len(a) - 1
            for j in range(len(a)):
                if a[j] == 0:
                    while r > j and a[r] == 0:
                        r -= 1
                    if r <= j:
                        break
                    a[j], a[r] = a[r], a[j]
                    r -= 1
            return a
        return [x for x in a if x] + [0] * a.count(0)
    if i == 1:
        counts = Counter(a)
        return [x for x in counts if not alternate or counts[x] == 1]
    if i == 2:
        return sorted(a if alternate else set(a), reverse=True)[1:2] or ["None"]
    if i == 3:
        return sorted(sorted(a) if alternate else a, key=lambda x: x % 2)
    return sorted(a, reverse=alternate)


def check(i, choice):
    tests = [
        ([0, 2, 0, 1, 3], [2, 1, 3, 0, 0]),
        ([2, 2, 5], [2, 5]),
        ([8, 8, 1], [1]),
        ([5, 4, 2, 1], [4, 2, 5, 1]),
        ([3, 2, 3], [2, 3, 3]),
    ]
    refs = [
        [[], [0, 0], [-1, 2, 0]],
        [[], [0], [-1, 2, 0]],
        [["None"], ["None"], [0]],
        [[], [0, 0], [2, 0, -1]],
        [[], [0, 0], [-1, 0, 2]],
    ]
    evaluated = []
    for xs, want in [tests[i], *zip([[], [0, 0], [-1, 2, 0]], refs[i])]:
        a = algorithm(i, xs, choice == "alternative")
        b = algorithm(i, xs, choice != "precise")
        evaluated.append(dict(input=xs, expected=want, a=a, b=b, passed=a == b == want))
    return dict(
        passed=choice == "precise" and all(x["passed"] for x in evaluated),
        cases=evaluated,
        choice=choice,
    )
