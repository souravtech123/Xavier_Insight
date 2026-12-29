const { formatLocalDateKey } = require("../../utils/analytics");

function buildSampleUpdates() {
  const todayKey = formatLocalDateKey();
  const daysAgoKey = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    return formatLocalDateKey(d);
  };

  const sampleUpdates = [
    {
      title: "End-Semester Examination Timetable — Even Semester",
      summary:
        "Official examination schedule for all UG & PG departments at St. Xavier's College is now live. Hall tickets open from Monday.",
      content:
        "All undergraduate and postgraduate students of St. Xavier's College are hereby informed that the provisional End-Semester Examination Timetable for the upcoming session has been released by the Controller of Examinations.\n\nMorning Shift: 9:30 AM – 12:30 PM\nAfternoon Shift: 1:30 PM – 4:30 PM\n\nImportant Instructions:\n1. Students must carry their valid College ID card and printed Admit Card to every examination hall.\n2. Electronic gadgets, smartwatches, and programmable calculators are strictly prohibited.\n3. Any discrepancy in subject codes or clash of dates must be reported to the Exam Cell within 3 working days.\n4. Attendance clearance is mandatory prior to downloading hall tickets.",
      category: "Examination",
      priority: "urgent",
      department: "All Departments",
      issuedBy: "Controller of Examinations",
      noticeDate: todayKey,
      expiryDate: daysAgoKey(-20),
      attachmentUrl: "",
      attachmentLabel: "Contact Exam Cell (Room 104)",
      images: ["/uploads/seed/update-exam-1.svg"],
      pinned: true,
      featured: true,
      status: "published",
      views: 428,
    },
    {
      title: "Xavotsav Cultural Fest — Volunteer & Committee Registrations",
      summary:
        "Student organizers, stage crew, hospitality leads, and media creators can now apply to join the core Xavotsav organizing teams.",
      content:
        "The Cultural Committee is inviting enthusiastic first-year, second-year, and third-year students to join the organizing committees for our flagship annual festival, Xavotsav.\n\nOpen Domains:\n- Stage Production & Sound Management\n- Hospitality, Crowd Control & Security\n- Media, Photography, Reels & Editing\n- Sponsorship & Brand Partnerships\n- Graphic Design & Digital Publicity\n\nShortlisted candidates will receive an interview slot via college email within 48 hours of registration closing.",
      category: "Cultural",
      priority: "important",
      department: "All Departments",
      issuedBy: "Student Cultural Council",
      noticeDate: daysAgoKey(1),
      expiryDate: daysAgoKey(-14),
      images: ["/uploads/seed/update-fest-1.svg"],
      pinned: true,
      featured: true,
      status: "published",
      views: 312,
    },
    {
      title: "Winter Break & Updated Central Library Timings",
      summary:
        "Notice regarding college office closure dates during the winter recess and extended reading room hours for students preparing projects.",
      content:
        "St. Xavier's College will observe its winter recess as notified by the Academic Council. Administrative offices will operate on reduced hours during the non-holiday weekdays between 10:00 AM and 2:00 PM.\n\nCentral Library Reading Room will remain open from 8:30 AM to 6:00 PM on working days so students completing dissertations and competitive exam preparation have uninterrupted access.\n\nRegular classes resume promptly at 8:45 AM on the reopening date.",
      category: "Holiday",
      priority: "normal",
      department: "All Departments",
      issuedBy: "Principal's Office",
      noticeDate: daysAgoKey(3),
      expiryDate: daysAgoKey(-25),
      images: ["/uploads/seed/update-holiday-1.svg"],
      pinned: false,
      featured: true,
      status: "published",
      views: 245,
    },
    {
      title: "Merit-Cum-Means Scholarship Renewal Window Open",
      summary:
        "Eligible students may submit income certificates, previous semester marksheets, and renewal forms at the Scholarship Desk.",
      content:
        "Applications are invited for the renewal and fresh award of the St. Xavier's Merit-Cum-Means Scholarship and Partner Endowment Grants.\n\nRequired Documents:\n- Latest verified family income certificate\n- Copy of previous semester mark sheet (minimum 65% aggregate, no active backlogs)\n- Bonafide certificate and College ID photocopy\n- Cancelled cheque or bank passbook front page copy\n\nSubmit complete folders in the Scholarship Drop Box outside Room 12 between 10:00 AM and 3:30 PM on weekdays.",
      category: "Academic",
      priority: "important",
      department: "All Departments",
      issuedBy: "Scholarship & Financial Aid Cell",
      noticeDate: daysAgoKey(5),
      expiryDate: daysAgoKey(-30),
      images: ["/uploads/seed/update-scholarship-1.svg"],
      pinned: false,
      featured: false,
      status: "published",
      views: 189,
    },
    {
      title: "Campus Placement Pre-Placement Talk & Resume Screening",
      summary:
        "Final-year UG & PG students registered with the Training & Placement Cell must attend the orientation briefing and upload updated resumes.",
      content:
        "The Training & Placement Cell is commencing the upcoming campus recruitment cycle with visiting partner firms across Analytics, FinTech, Consulting, and Software Engineering.\n\nAll eligible final-year students are required to:\n1. Verify their CGPA and academic details on the placement register.\n2. Upload a single-page PDF resume strictly following the St. Xavier's standardized format.\n3. Attend the mandatory Pre-Placement Orientation in the Main Auditorium.\n\nDress code for the briefing and upcoming interviews is strict formal attire.",
      category: "Placement",
      priority: "normal",
      department: "Final Year UG & PG",
      issuedBy: "Training & Placement Cell",
      noticeDate: daysAgoKey(7),
      expiryDate: daysAgoKey(-18),
      images: ["/uploads/seed/update-placement-1.svg"],
      pinned: false,
      featured: false,
      status: "published",
      views: 274,
    },
  ];
  return sampleUpdates;
}

async function seedUpdates(db, updateService) {
  const res = await db.query("SELECT COUNT(*) AS count FROM updates");
  if (Number(res.rows[0].count) === 0) {
    for (const notice of buildSampleUpdates()) {
      await updateService.createUpdate(notice);
    }
  }
}

module.exports = { buildSampleUpdates, seedUpdates };
