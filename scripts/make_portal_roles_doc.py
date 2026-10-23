"""Build the implementation-grounded portal guide as a styled DOCX.

The source markdown is intentionally small and factual. This generator uses only
the Python standard library so documentation can be rebuilt in a clean checkout.
"""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
from xml.sax.saxutils import escape
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs" / "PORTAL-ROLES-AND-RESPONSIBILITIES.md"
TARGET = ROOT / "docs" / "SCIENCE-ON-WHEEL-THREE-PORTAL-STRUCTURE.docx"

W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
NS = f'xmlns:w="{W}"'
BLUE, NAVY, TEAL, PALE, GOLD, INK, MUTED = "1F5F99", "163B70", "087F8C", "EAF4F5", "F5B841", "233044", "5C6B7A"

def run(text, bold=False, color=None, size=None, italic=False):
    props = []
    if bold: props.append("<w:b/>")
    if italic: props.append("<w:i/>")
    if color: props.append(f'<w:color w:val="{color}"/>')
    if size: props.append(f'<w:sz w:val="{size}"/>')
    return f'<w:r><w:rPr>{"".join(props)}</w:rPr><w:t xml:space="preserve">{escape(text)}</w:t></w:r>'

def paragraph(text="", style="Normal", before=0, after=100, keep=False):
    keep_xml = "<w:keepNext/>" if keep else ""
    return f'<w:p><w:pPr><w:pStyle w:val="{style}"/><w:spacing w:before="{before}" w:after="{after}"/>{keep_xml}</w:pPr>{run(text)}</w:p>'

def rich_paragraph(text, style="Normal", after=100):
    parts = re.split(r'(\*\*.*?\*\*|`.*?`)', text)
    content = []
    for part in parts:
        if not part: continue
        if part.startswith("**") and part.endswith("**"): content.append(run(part[2:-2], bold=True, color=NAVY))
        elif part.startswith("`") and part.endswith("`"): content.append(run(part[1:-1], color=TEAL))
        else: content.append(run(part))
    return f'<w:p><w:pPr><w:pStyle w:val="{style}"/><w:spacing w:after="{after}"/></w:pPr>{"".join(content)}</w:p>'

def cell(text, header=False, fill=None):
    fill = fill or (NAVY if header else "FFFFFF")
    color = "FFFFFF" if header else INK
    return f'<w:tc><w:tcPr><w:shd w:fill="{fill}"/><w:tcMar><w:top w:w="100" w:type="dxa"/><w:start w:w="130" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:end w:w="130" w:type="dxa"/></w:tcMar></w:tcPr><w:p><w:pPr><w:spacing w:after="40"/></w:pPr>{run(text, bold=header, color=color, size=19 if header else 18)}</w:p></w:tc>'

def table(rows):
    width = 9906 // len(rows[0])
    xml = ['<w:tbl><w:tblPr><w:tblW w:w="9906" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="4" w:color="D6E1EA"/><w:left w:val="single" w:sz="4" w:color="D6E1EA"/><w:bottom w:val="single" w:sz="4" w:color="D6E1EA"/><w:right w:val="single" w:sz="4" w:color="D6E1EA"/><w:insideH w:val="single" w:sz="4" w:color="D6E1EA"/><w:insideV w:val="single" w:sz="4" w:color="D6E1EA"/></w:tblBorders></w:tblPr><w:tblGrid>' + ''.join(f'<w:gridCol w:w="{width}"/>' for _ in rows[0]) + '</w:tblGrid>']
    for r, row in enumerate(rows):
        xml.append('<w:tr><w:trPr><w:cantSplit/>' + ('<w:tblHeader/>' if r == 0 else '') + '</w:trPr>')
        for i, value in enumerate(row): xml.append(cell(value.replace('`', '').replace('**', ''), header=r == 0, fill=None if r == 0 else ("F5F9FC" if r % 2 else "FFFFFF")))
        xml.append('</w:tr>')
    return ''.join(xml) + '</w:tbl>'

def callout(text):
    return f'<w:tbl><w:tblPr><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders></w:tblPr><w:tr><w:tc><w:tcPr><w:shd w:fill="{PALE}"/><w:tcMar><w:top w:w="180" w:type="dxa"/><w:start w:w="220" w:type="dxa"/><w:bottom w:w="180" w:type="dxa"/><w:end w:w="220" w:type="dxa"/></w:tcMar></w:tcPr>{rich_paragraph(text, after=0)}</w:tc></w:tr></w:tbl>'

def parse_source():
    lines = SOURCE.read_text(encoding="utf-8").splitlines()
    out, i = [], 0
    while i < len(lines):
        line = lines[i].rstrip()
        if not line: i += 1; continue
        if line.startswith('```'): i += 1; continue
        if line.startswith("> "):
            out.append(callout(line[2:])); i += 1; continue
        if line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                raw = [x.strip() for x in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-+:?", x) for x in raw): rows.append(raw)
                i += 1
            out.append(table(rows)); continue
        m = re.match(r"^(#{1,3})\s+(.*)$", line)
        if m:
            level, text = len(m.group(1)), m.group(2)
            style = {1: "Title", 2: "Heading1", 3: "Heading2"}[level]
            out.append(rich_paragraph(text, style, after=180 if level == 1 else 90)); i += 1; continue
        if line.startswith("- ") or re.match(r"^\d+\. ", line):
            text = re.sub(r"^(?:- |\d+\. )", "", line)
            prefix = "• " if line.startswith("-") else re.match(r"^\d+\. ", line).group(0)
            out.append(rich_paragraph(prefix + text, "List", after=45)); i += 1; continue
        if line.startswith("`") and line.endswith("`"):
            out.append(paragraph(line.strip("`"), "Code")); i += 1; continue
        out.append(rich_paragraph(line)); i += 1
    return out

def document_xml(body):
    return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document {NS}><w:body>
<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="2200" w:after="260"/></w:pPr>{run("SCIENCE ON WHEEL", bold=True, color=TEAL, size=30)}</w:p>
<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="180"/></w:pPr>{run("Current portal structure", bold=True, color=NAVY, size=42)}</w:p>
<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="2200"/></w:pPr>{run("Implementation reference  •  October 2026", color=MUTED, size=20)}</w:p>
<w:p><w:r><w:br w:type="page"/></w:r></w:p>{''.join(body)}
<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="1000" w:bottom="900" w:left="1000"/></w:sectPr>
</w:body></w:document>'''.replace('<w:document ', '<w:document xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ', 1)

STYLES = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles {NS}>
<w:style w:type="paragraph" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:fonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:sz w:val="20"/><w:color w:val="{INK}"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:rPr><w:fonts w:ascii="Aptos Display" w:hAnsi="Aptos Display"/><w:b/><w:sz w:val="34"/><w:color w:val="{NAVY}"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="Heading 1"/><w:pPr><w:keepNext/><w:spacing w:before="300" w:after="120"/></w:pPr><w:rPr><w:b/><w:sz w:val="27"/><w:color w:val="{BLUE}"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="Heading 2"/><w:pPr><w:keepNext/><w:spacing w:before="180" w:after="80"/></w:pPr><w:rPr><w:b/><w:sz w:val="23"/><w:color w:val="{TEAL}"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="List"><w:name w:val="List"/><w:pPr><w:ind w:left="360"/><w:spacing w:after="45"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Code"><w:name w:val="Code"/><w:pPr><w:ind w:left="360"/><w:spacing w:after="80"/></w:pPr><w:rPr><w:fonts w:ascii="Cascadia Mono" w:hAnsi="Cascadia Mono"/><w:color w:val="{TEAL}"/></w:rPr></w:style>
</w:styles>'''

CONTENT_TYPES = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>'''
RELS = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'''
DOC_RELS = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>'''
FOOTER = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr {NS}><w:p><w:pPr><w:jc w:val="center"/></w:pPr>{run("SCIENCE ON WHEEL  •  Implementation reference", color=MUTED, size=16)}</w:p></w:ftr>'''

def main():
    with ZipFile(TARGET, "w", ZIP_DEFLATED) as archive:
        archive.writestr("[Content_Types].xml", CONTENT_TYPES)
        archive.writestr("_rels/.rels", RELS)
        archive.writestr("word/document.xml", document_xml(parse_source()))
        archive.writestr("word/styles.xml", STYLES.replace('w:fonts', 'w:rFonts'))
        archive.writestr("word/footer1.xml", FOOTER)
        archive.writestr("word/_rels/document.xml.rels", DOC_RELS)
    print(TARGET)

if __name__ == "__main__": main()
