// Taco — Design Brief: main builder
// Assembles all sections into the final Word document.

const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Header, Footer,
  AlignmentType, PageOrientation, LevelFormat, TabStopType, TabStopPosition,
  HeadingLevel, BorderStyle, PageNumber, PageBreak, AlignmentType: A
} = require('docx');

const part1 = require('./build_brief.js');
const part2 = require('./build_brief_part2.js');

const allChildren = [
  ...part1.cover,
  ...part1.section1,
  ...part1.section2,
  ...part1.section3,
  ...part1.section4,
  ...part1.section5,
  ...part1.section6,
  ...part1.section7,
  ...part2.section8,
  ...part2.section9,
  ...part2.section10,
  ...part2.section11,
  ...part2.section12,
  ...part2.section13,
  ...part2.section14,
  ...part2.section15,
  ...part2.section16,
  ...part2.section17,
  ...part2.section18,
];

const doc = new Document({
  creator: "Abhishek Kumar",
  title: "Taco — Design Brief",
  description: "Comprehensive UI/UX design brief for Taco mobile expense tracker",
  styles: {
    default: {
      document: { run: { font: "Arial", size: 22 } }, // 11pt default
    },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 36, bold: true, font: "Arial", color: "1F3A2B" },
        paragraph: { spacing: { before: 400, after: 200 }, outlineLevel: 0 }
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Arial", color: "1F3A2B" },
        paragraph: { spacing: { before: 280, after: 140 }, outlineLevel: 1 }
      },
      {
        id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Arial", color: "3D2817" },
        paragraph: { spacing: { before: 200, after: 100 }, outlineLevel: 2 }
      },
      {
        id: "Heading4", name: "Heading 4", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 22, bold: true, font: "Arial", color: "6B4A36" },
        paragraph: { spacing: { before: 160, after: 80 }, outlineLevel: 3 }
      },
    ]
  },
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [
          {
            level: 0, format: LevelFormat.BULLET, text: "•",
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 540, hanging: 270 } } }
          },
          {
            level: 1, format: LevelFormat.BULLET, text: "◦",
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 900, hanging: 270 } } }
          }
        ]
      },
      {
        reference: "numbers",
        levels: [
          {
            level: 0, format: LevelFormat.DECIMAL, text: "%1.",
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 540, hanging: 360 } } }
          }
        ]
      }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 }, // US Letter
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: 9360 }],
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "D8C5A4", space: 4 } },
          children: [
            new TextRun({ text: "Taco — Design Brief", size: 18, color: "6B7559", bold: true }),
            new TextRun({ text: "\tv1.0  ·  May 2026", size: 18, color: "6B7559" })
          ]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "Page ", size: 18, color: "8B6F5A" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "8B6F5A" }),
            new TextRun({ text: " of ", size: 18, color: "8B6F5A" }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, color: "8B6F5A" })
          ]
        })]
      })
    },
    children: allChildren
  }]
});

Packer.toBuffer(doc).then(buffer => {
  const outPath = "../Taco_Design_Brief.docx";
  fs.writeFileSync(outPath, buffer);
  console.log(`✓ Wrote ${outPath} (${(buffer.length / 1024).toFixed(1)} KB)`);
}).catch(err => {
  console.error("Error generating doc:", err);
  process.exit(1);
});
