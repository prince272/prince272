"""Build the one-page CV. Edit config/facts.json and run python scripts/cv.py."""
import calendar
import json
from datetime import date
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit

import reportlab
from pypdf import PdfWriter
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "Prince-Owusu-Software-Engineer-CV.pdf"
FONTS = Path(reportlab.__file__).parent / "fonts"
for family, file in (("Vera", "Vera.ttf"), ("VeraBold", "VeraBd.ttf")):
    pdfmetrics.registerFont(TTFont(family, str(FONTS / file)))

W, H = A4
LEFT, RIGHT = 42, W - 42
INK, BODY, BLUE, GRAY, RULE = map(
    HexColor, ("#0a0a0a", "#242424", "#171717", "#454545", "#c4c4c4")
)


def read_facts():
    return json.loads((ROOT / "config/facts.json").read_text(encoding="utf-8"))


def month(iso):
    d = date.fromisoformat(iso + "-01" if len(iso) == 7 else iso)
    return f"{calendar.month_abbr[d.month]} {d.year}"


def degree(edu):
    """Treat missing or contradictory degree data as an error before publishing."""
    status = edu["status"]
    expected, awarded = edu["expectedOn"], edu["awardedOn"]
    if status == "in_progress" and not awarded and not edu["credentialUrl"]:
        state = "In progress" + (f" (expected {month(expected)})" if expected else "")
    elif status == "awarded" and awarded and not expected:
        if date.fromisoformat(awarded) > date.today():
            raise ValueError("An award cannot have a future date")
        state = f"Awarded {month(awarded)}"
    else:
        raise ValueError("Check education status, award date, expected date and credential")
    return f"{edu['program']}, {edu['school']} — {state}."


def featured_certificates(facts):
    for item in facts["certificates"]:
        if item.get("showOnCV"):
            yield (f"{item['title']}, {item['issuer']} ({item['year']})",
                   f"{facts['url']}/certificates#{item['slug']}")


def width(text, size, bold=False):
    return pdfmetrics.stringWidth(text, "VeraBold" if bold else "Vera", size)


class Page:
    """Track the text in print order. All coordinates are in points from the top."""

    def __init__(self, facts, size):
        self.size = size
        self.top = 45
        self.target = BytesIO()
        self.pdf = Canvas(self.target, pagesize=A4, initialFontName="Vera",
                          pageCompression=1, invariant=1, lang="en")
        self.pdf.setAuthor(facts["name"])
        self.pdf.setTitle(f"{facts['name']} | {facts['role']} CV")
        self.pdf.setCreator(facts["name"])
        self.pdf.setSubject(facts["role"])

    def text(self, x, text, size, color=BODY, bold=False, href=None):
        end = x + width(text, size, bold)
        if end > RIGHT + 0.1:
            raise ValueError(f"Line too wide: {text}")
        font = "VeraBold" if bold else "Vera"
        if any(ord(c) not in pdfmetrics.getFont(font).face.charWidths for c in text):
            raise ValueError(f"Check unsupported characters in {text}")
        y = H - self.top
        self.pdf.setFont(font, size)
        self.pdf.setFillColor(BLUE if href else color)
        self.pdf.drawString(x, y, text)
        if href:
            self.pdf.linkURL(href, (x, y - 3, end, y + size), relative=0, thickness=0)
            self.pdf.setStrokeColor(BLUE)
            self.pdf.setLineWidth(0.45)
            self.pdf.line(x, y - 1.9, end, y - 1.9)
        return end

    def section(self, name):
        self.top += self.size * 2.65
        end = self.text(LEFT, name, 13, BLUE, True)
        self.pdf.setStrokeColor(RULE)
        self.pdf.setLineWidth(0.7)
        self.pdf.line(end + 10, H - self.top + 4, RIGHT, H - self.top + 4)

    def row(self, title, period):
        self.top += self.size * 2.04
        end = self.text(LEFT, title, self.size, INK, True)
        start = RIGHT - width(period, self.size - 1)
        if start < end + 9:
            self.top += self.size * 1.35
            start = LEFT
        self.text(start, period, self.size - 1, GRAY)

    def links(self, items, x=LEFT):
        for i, (label, url) in enumerate(items):
            if i:
                x = self.text(x + 7, "·", 10.5, GRAY) + 7
            x = self.text(x, label, 10.5, href=url)

    def paragraph(self, text, bullet=False):
        start = LEFT + (13 if bullet else 0)
        lines, line = [], ""
        for word in text.split():
            attempt = f"{line} {word}".strip()
            if width(attempt, self.size) > RIGHT - start and line:
                lines.append(line)
                line = word
            else:
                line = attempt
        lines.append(line)
        # Leave short paragraphs a useful final line instead of a lone word.
        if len(lines) == 2:
            while width(lines[1], self.size) < (RIGHT - start) * 0.39:
                head, _, tail = lines[0].rpartition(" ")
                if not head or width(tail + " " + lines[1], self.size) > RIGHT - start:
                    break
                lines = [head, tail + " " + lines[1]]
        for i, line in enumerate(lines):
            self.top += self.size * 1.40
            if bullet and not i:
                self.text(LEFT, "•", self.size, BLUE)
            self.text(start, line, self.size)

    def compose(self, facts):
        self.top += 25
        self.text(LEFT, facts["name"], 29, INK, True)
        self.top += 29
        x = self.text(LEFT, facts["role"], 14, BLUE, True)
        self.text(x + 12, facts["location"], 11, GRAY)
        self.top += 22
        self.links([(facts["email"], "mailto:" + facts["email"]),
                    (urlsplit(facts["url"]).netloc, facts["url"]),
                    ("GitHub", facts["github"]), ("LinkedIn", facts["linkedin"])])

        self.section("Experience")
        for job in sorted(facts["experience"], key=lambda j: j["start"], reverse=True):
            end = month(job["end"]) if job["end"] else "Present"
            self.row(f"{job['company']}   |   {job['title']}", f"{month(job['start'])} - {end}")
            for bullet in job["bullets"]:
                self.top += 5
                self.paragraph(bullet, bullet=True)

        self.section("Selected projects")
        projects = sorted(facts["projects"], key=lambda p: p["date"], reverse=True)
        for i, project in enumerate(projects):
            if i:
                self.top += 9
            self.row(project["name"], month(project["date"]))
            self.top += 3
            self.paragraph(project["bullet"])
            self.top += self.size * 1.6
            self.links([(project["label"], project["proof"]), (project["codeLabel"], project["code"])])

        self.section("Technical skills")
        skills = list(dict.fromkeys(
            skill for entry in [*facts["experience"], *reversed(projects)]
            for skill in entry["skills"]
        ))
        self.top += 5
        self.paragraph(", ".join(skills))

        self.section("Education")
        self.top += 5
        self.paragraph(degree(facts["education"]))
        if link := facts["education"]["credentialUrl"]:
            self.top += self.size * 1.6
            self.links([("View credential", link)])
        for qualification in facts["qualifications"]:
            self.top += 5
            self.paragraph(qualification)
        for label, href in featured_certificates(facts):
            self.top += self.size * 1.8
            self.text(LEFT, label, self.size, href=href)

        if facts.get("award"):
            self.section("Award")
            self.top += 5
            self.paragraph(facts["award"])

    def finish(self):
        self.pdf.showPage()
        self.pdf.save()
        # ReportLab's reproducible mode otherwise dates the document to 2000.
        writer = PdfWriter(clone_from=self.target)
        writer.metadata = {k: v for k, v in writer.metadata.items()
                           if k in ("/Author", "/Title", "/Subject", "/Creator")}
        clean = BytesIO()
        writer.write(clean)
        return clean.getvalue()


def build(facts):
    for size in (11.5, 11.25, 11, 10.75, 10.5, 10.25):
        page = Page(facts, size)
        page.compose(facts)
        if page.top <= H - 40:
            return page.finish()
    raise ValueError("Shorten CV content before publishing. It no longer fits one page.")


if __name__ == "__main__":
    content = build(read_facts())
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_bytes(content)
    print(f"Generated {OUTPUT.name} ({len(content)} bytes)")
