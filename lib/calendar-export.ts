import { Obligation } from "./types";

export function generateIcsContent(obligations: Obligation[]): string {
  const events = obligations
    .filter(o => o.status !== "PAID")
    .map(o => {
      const dateParts = o.dueDate.split("-");
      if (dateParts.length !== 3) return "";
      
      const year = dateParts[0];
      const month = dateParts[1];
      const day = dateParts[2];
      const dateStr = `${year}${month}${day}`;

      return `BEGIN:VEVENT
UID:${o.id}@lifeadminautopilot.app
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z
DTSTART;VALUE=DATE:${dateStr}
DTEND;VALUE=DATE:${dateStr}
SUMMARY:⏰ Due: ${o.title} (${o.currency} ${o.amountDue.toLocaleString()})
DESCRIPTION:Life Admin Autopilot Reminder\\nProvider: ${o.provider}\\nRef: ${o.consumerNumber}\\nAmount Due: ${o.currency} ${o.amountDue.toLocaleString()}\\nNotes: ${o.notes || "None"}
STATUS:CONFIRMED
BEGIN:VALARM
TRIGGER:-P2D
ACTION:DISPLAY
DESCRIPTION:Reminder: ${o.title} is due in 2 days!
END:VALARM
END:VEVENT`;
    })
    .filter(Boolean)
    .join("\n");

  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Life Admin Autopilot//Digital Calendar 1.0//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:Life Admin Autopilot Deadlines
X-WR-TIMEZONE:UTC
${events}
END:VCALENDAR`;
}

export function downloadIcsFile(obligations: Obligation[]) {
  const ics = generateIcsContent(obligations);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "life_admin_deadlines.ics");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function generateGoogleCalendarUrl(obligation: Obligation): string {
  const dateParts = obligation.dueDate.split("-");
  if (dateParts.length !== 3) return "#";
  const dateStr = `${dateParts[0]}${dateParts[1]}${dateParts[2]}`;

  const title = encodeURIComponent(`Due: ${obligation.title} (${obligation.currency} ${obligation.amountDue.toLocaleString()})`);
  const details = encodeURIComponent(`Life Admin Reminder for ${obligation.provider} (Ref: ${obligation.consumerNumber}). Amount Due: ${obligation.currency} ${obligation.amountDue}. Notes: ${obligation.notes || ""}`);
  
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dateStr}/${dateStr}&details=${details}`;
}
