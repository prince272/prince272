"""Verify the printed CV against its source, including both degree states in memory."""
import argparse
import re
from datetime import date
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit

import pymupdf
from pypdf import PdfReader

from cv import OUTPUT, W, H, build, degree, featured_certificates, month, read_facts


def require(condition, message):
    if not condition:
        raise ValueError(message)


def normalize(text):
    return " ".join(text.split())


def check_reading_order(text, facts):
    expected = [facts["name"], facts["role"], facts["location"], facts["email"],
                urlsplit(facts["url"]).netloc, "GitHub", "LinkedIn", "Experience"]
    for job in sorted(facts["experience"], key=lambda j: j["start"], reverse=True):
        expected.extend([job["company"], job["title"], month(job["start"]),
                         month(job["end"]) if job["end"] else "Present", *job["bullets"]])
    expected.append("Selected projects")
    for project in sorted(facts["projects"], key=lambda p: p["date"], reverse=True):
        expected.extend([project["name"], month(project["date"]), project["bullet"],
                         project["label"], project["codeLabel"]])
    projects = sorted(facts["projects"], key=lambda p: p["date"])
    skills = dict.fromkeys(skill for entry in [*facts["experience"], *projects] for skill in entry["skills"])
    expected.extend(["Technical skills", ", ".join(skills), "Education", degree(facts["education"]),
                     *facts["qualifications"], *(label for label, _ in featured_certificates(facts))])
    if facts.get("award"):
        expected.extend(["Award", facts["award"]])
    remaining = normalize(text)
    for phrase in expected:
        _, found, remaining = remaining.partition(normalize(phrase))
        require(found, f"Missing or out of order in the CV: {phrase}")
    education = normalize(text).rsplit(" Education ", 1)[-1].split(" Award ")[0]
    edu = facts["education"]
    require(education.count(edu["program"]) == 1, "Degree missing or duplicated")
    if edu["status"] == "in_progress":
        require("In progress" in education and not re.search(
            r"\b(awarded|graduated|conferred|completed)\b", education, re.I),
            "In-progress degree misrepresented as awarded")
    else:
        require("Awarded " in education and "In progress" not in education,
                "Conferral missing from awarded state")


def check_links(page, facts):
    expected = {
        "mailto:" + facts["email"]: facts["email"],
        facts["url"]: urlsplit(facts["url"]).netloc,
        facts["github"]: "GitHub",
        facts["linkedin"]: "LinkedIn",
    }
    for project in facts["projects"]:
        expected[project["proof"]] = project["label"]
        expected[project["code"]] = project["codeLabel"]
    if url := facts["education"]["credentialUrl"]:
        expected[url] = "View credential"
    for label, url in featured_certificates(facts):
        expected[url] = label
    links = page.get_links()
    require(len(links) == len(expected), "Unexpected number of links")
    for link in links:
        uri = link.get("uri", "")
        require(uri in expected and uri.startswith(("mailto:", "https://")),
                "Unapproved CV link")
        label = page.get_textbox(link["from"] + (-1, -2, 1, 1)).strip()
        require(label == expected.pop(uri), "Link has incorrect or clipped label")
    return len(links)


def verify(data, facts, preview=None):
    reader = PdfReader(BytesIO(data))
    require(len(reader.pages) == 1, "CV must fit on one page")
    check_reading_order(reader.pages[0].extract_text(), facts)
    with pymupdf.open(stream=data, filetype="pdf") as doc:
        page = doc[0]
        require(abs(page.rect.width - W) < 1 and abs(page.rect.height - H) < 1, "Expected A4")
        require(doc.metadata["author"] == facts["name"] and
                doc.metadata["title"] == f"{facts['name']} | {facts['role']} CV",
                "Incorrect PDF author or title")
        require(not (doc.embfile_count() or list(page.annots()) or page.get_images()),
                "Unexpected attachment, annotation or image")
        fonts = page.get_fonts()
        require(fonts and all(doc.extract_font(font[0])[-1] for font in fonts),
                "Missing embedded font")
        for x0, y0, x1, y1, *_ in page.get_text("words"):
            require(x0 > 30 and y0 > 30 and x1 < W - 30 and y1 < H - 30,
                    "Text encroaches on print margin")
        text = normalize(page.get_text())
        check_reading_order(text, facts)
        require(not re.search(r"\b(TODO|TBD|placeholder)\b|\ufffd", text, re.I),
                "Placeholder or unreadable text")
        count = check_links(page, facts)
        if preview:
            page.get_pixmap(dpi=144).save(str(preview))
        return count


def test_degree_states(facts):
    # No fixture or alternate PDF is written to disk.
    base = dict(facts["education"], expectedOn=None, awardedOn=None, credentialUrl=None)
    current = dict(base, status="in_progress")
    complete = dict(base, status="awarded", awardedOn=date.today().isoformat(),
                    credentialUrl=facts["url"] + "/#education")
    planned = dict(current, expectedOn=date.today().isoformat())
    for edu in (current, planned, complete):
        scenario = dict(facts, education=edu)
        verify(build(scenario), scenario)
    for edu in (dict(current, awardedOn=complete["awardedOn"]), dict(complete, awardedOn=None)):
        try:
            degree(edu)
        except ValueError:
            continue
        raise ValueError("Inconsistent degree status accepted")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pdf", type=Path, default=OUTPUT)
    parser.add_argument("--preview", type=Path, help="Optional PNG path for visual review")
    args = parser.parse_args()
    facts = read_facts()
    data = args.pdf.read_bytes()
    require(facts["cv"] == "/" + OUTPUT.name, "CV URL and output filename differ")
    # Compare the decoded print instructions. Deflate output may differ across OSes.
    source = PdfReader(BytesIO(build(facts))).pages[0].get_contents().get_data()
    actual = PdfReader(BytesIO(data)).pages[0].get_contents().get_data()
    require(actual == source, "Stale or modified CV. Run python scripts/cv.py")
    links = verify(data, facts, args.preview)
    test_degree_states(facts)
    print(f"CV passed: A4, one page, embedded fonts, two extractors, {links} labelled links, "
          "source match, degree states and print margins.")


if __name__ == "__main__":
    main()
