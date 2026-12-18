export function adminNotificationMessage(action: string, name: string) {
  const safeName = name.replace(/[\r\n]/g, " ").slice(0, 100);
  return `${action} ${safeName}.`;
}

export function clientFacingLeadStatus(status: string) {
  switch (status) {
    case "NEW": return "Received";
    case "CONTACTED":
    case "QUALIFIED":
    case "PROPOSAL_SENT": return "In progress";
    case "CONVERTED": return "Completed";
    case "LOST": return "Closed";
    default: return "Received";
  }
}
