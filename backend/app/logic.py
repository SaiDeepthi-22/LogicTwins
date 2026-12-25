from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict, model_validator


class Message(BaseModel):
    text: str = Field(min_length=2, max_length=4200)
    lang: Literal[
        "en-IN",
        "hi-IN",
        "te-IN",
        "ta-IN",
        "kn-IN",
        "ml-IN",
        "mr-IN",
        "bn-IN",
        "gu-IN",
        "pa-IN",
        "od-IN",
    ] = "en-IN"
    price: Decimal | None = Field(default=None, ge=0, le=1000000, decimal_places=2)
    budget: Decimal | None = Field(default=None, ge=0, le=100000000, decimal_places=2)
    live: bool = False

    @model_validator(mode="after")
    def check(self):
        if not self.text.strip():
            raise ValueError()
        return self


class Reading(BaseModel):
    action: str = Field(min_length=1, max_length=700)
    assumption: str = Field(max_length=500)
    units: int | None = Field(default=None, ge=1, le=100000, strict=True)


class Gap(BaseModel):
    field: str = Field(min_length=1, max_length=70)
    question: str = Field(min_length=1, max_length=260)
    options: list[str] = Field(default_factory=list, max_length=4)


class Analysis(BaseModel):
    model_config = ConfigDict(extra="ignore")
    category: str
    facts: list[str] = Field(min_length=1, max_length=12)
    gaps: list[Gap] = Field(max_length=8)
    a: Reading
    b: Reading
    lesson: str
    checklist: list[str] = Field(default_factory=list, max_length=15)
    evidence: list[str] = Field(default_factory=list, max_length=8)


def score(facts, gaps):
    return round(100 * len(facts) / (len(facts) + len(gaps)))


def timeline(category, today):
    if category == "Work":
        fri = today + timedelta(days=(4 - today.weekday()) % 7 or 7)
        return [
            f"{fri:%d %b %Y} · 9 AM",
            f"{fri+timedelta(days=7):%d %b %Y} · before noon",
            "7 calendar days apart",
        ]
    if category == "Meeting":
        tomorrow = today + timedelta(days=1)
        return [
            f"{tomorrow:%d %b %Y} · 5 PM",
            f"{tomorrow:%d %b %Y} · 7 PM",
            "2 hours apart",
        ]
    return None


def report(analysis, m):
    d = analysis.model_dump()
    d.update(
        score=score(d["facts"], d["gaps"]),
        source="Sarvam 105B" if m.live else "Local practice",
    )
    if m.price is not None and analysis.a.units and analysis.b.units:
        totals = [m.price * t.units for t in (analysis.a, analysis.b)]
        d["impact"] = {
            "totals": list(map(str, totals)),
            "difference": str(abs(totals[0] - totals[1])),
            "over": [
                max(0, float(v - m.budget)) if m.budget is not None else None
                for v in totals
            ],
        }
    if not m.live:
        d["timeline"] = timeline(
            analysis.category, datetime.now(ZoneInfo("Asia/Kolkata")).date()
        )
    return d


cases = [
    (
        "Shopping",
        "Buy two notebooks for Ravi and Priya.",
        ["Buy notebooks", "Ravi and Priya"],
        [
            (
                "Quantity",
                "How many notebooks should we buy?",
                ["Two total, one per person", "Two each, four in total"],
            )
        ],
        ("Buy 2 notebooks", "One for each person", 2),
        ("Buy 4 notebooks", "Two for each person", 4),
        "Use “each” or “in total” to make the quantity clear.",
    ),
    (
        "Work",
        "Send the report next Friday morning.",
        ["Send a report"],
        [
            ("Report", "Which report?", []),
            ("Recipient", "Who should receive it?", []),
            ("Deadline", "What exact date and time in India?", []),
            ("Delivery", "Where should it go?", ["Email a PDF", "Share a link"]),
        ],
        ("Send it this coming Friday", "The nearest Friday at 9 am", None),
        ("Send it the following Friday", "The week after, before noon", None),
        "Replace relative dates with a calendar date and a time.",
    ),
    (
        "College",
        "Everyone finish the project before the presentation.",
        ["Complete the project"],
        [
            ("Owners", "Who owns each module?", []),
            ("Deadline", "When is the work due in India?", []),
            (
                "Format",
                "What must the team submit?",
                ["Source code and slides", "Report and live demo"],
            ),
        ],
        ("Finish individual modules", "Each person delivers one part", None),
        ("Prepare a complete demo", "The group integrates and tests everything", None),
        "Pair each deliverable with one owner and a deadline.",
    ),
    (
        "Family",
        "Bring some groceries on your way home.",
        ["Bring groceries", "On the way home"],
        [
            ("Items", "Which items and quantities?", []),
            ("Budget", "What is the spending limit?", []),
            ("Preferences", "Any preferences or substitutions?", []),
        ],
        ("Pick up daily essentials", "Milk and bread may be enough", None),
        ("Shop for the week", "A full restock could be expected", None),
        "List quantities and acceptable substitutions before shopping.",
    ),
    (
        "Meeting",
        "Let's meet tomorrow evening near the college.",
        ["Meet in person"],
        [
            ("When", "Which date and time in India?", []),
            (
                "Place",
                "Where exactly?",
                ["College main gate", "Bus stop opposite college"],
            ),
            ("People", "Who is attending?", []),
            ("Purpose", "What is the agenda?", []),
        ],
        ("Meet at the gate at 5 pm", "Early evening on campus", None),
        ("Meet by the bus stop at 7 pm", "Later in the neighbourhood", None),
        "Specify a landmark, an absolute time and a purpose.",
    ),
    (
        "Business",
        "Deliver five boxes to both stores.",
        ["Deliver boxes", "Both stores"],
        [
            (
                "Quantity",
                "How should the boxes be split?",
                [
                    "Five total, three to store A and two to B",
                    "Five per store, ten in total",
                ],
            )
        ],
        ("Deliver 5 boxes", "Split the stock across stores", 5),
        ("Deliver 10 boxes", "Five for each store", 10),
        "Specify the allocation per location.",
    ),
    (
        "Clear",
        "Buy one notebook for Ravi and one for Priya, two in total.",
        ["Buy notebooks", "Ravi and Priya", "One each, two total"],
        [],
        ("Buy 2 notebooks", "One each is explicit", 2),
        ("Buy 2 notebooks", "The total is confirmed", 2),
        "Naming both the total and the split prevents confusion.",
    ),
]


def practice(m):
    if m.lang in regional:
        msg, f, q, o, r, tip = regional[m.lang]
        if m.text == msg:
            return Analysis(
                category="Shopping",
                facts=f,
                gaps=[Gap(field="Quantity", question=q, options=o)],
                a=Reading(action=r[0], assumption=o[0], units=2),
                b=Reading(action=r[1], assumption=o[1], units=4),
                lesson=tip,
            )
    for name, msg, facts, gaps, a, b, lesson in cases:
        if msg.lower().strip(".") == m.text.strip().lower().strip("."):
            read = lambda v: dict(action=v[0], assumption=v[1], units=v[2])
            return Analysis(
                category=name,
                facts=facts,
                gaps=[Gap(field=f, question=q, options=o) for f, q, o in gaps],
                a=read(a),
                b=read(b),
                lesson=lesson,
            )
    raise ValueError("Choose a practice message or enable live analysis.")


regional = {
    "te-IN": (
        "రవి, ప్రియ కోసం రెండు నోట్‌బుక్స్ కొనండి.",
        ["నోట్‌బుక్స్ కొనాలి", "రవి, ప్రియ కోసం"],
        "ఎన్ని నోట్‌బుక్స్ కొనాలి?",
        ["మొత్తం రెండు", "ఒక్కొక్కరికి రెండు"],
        [
            "రవి, ప్రియకు చెరొక నోట్‌బుక్ కొనండి. మొత్తం రెండు.",
            "రవి, ప్రియకు చెరో రెండు నోట్‌బుక్స్ కొనండి. మొత్తం నాలుగు.",
        ],
        "మొత్తం ఎన్ని, ఒక్కొక్కరికి ఎన్ని అని స్పష్టంగా చెప్పండి.",
    ),
    "hi-IN": (
        "रवि और प्रिया के लिए दो नोटबुक खरीदो।",
        ["नोटबुक खरीदना", "रवि और प्रिया के लिए"],
        "कुल कितनी नोटबुक खरीदनी हैं?",
        ["कुल दो", "दो-दो, कुल चार"],
        [
            "रवि और प्रिया के लिए एक-एक नोटबुक खरीदो। कुल दो।",
            "रवि और प्रिया के लिए दो-दो नोटबुक खरीदो। कुल चार।",
        ],
        "कुल संख्या और हर व्यक्ति का हिस्सा साफ़ बताएं।",
    ),
}
